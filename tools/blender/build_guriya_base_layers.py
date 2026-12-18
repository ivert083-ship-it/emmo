#!/usr/bin/env python3
"""Create conservative skinned base-layer shell prototypes from a verified Blender body.

This is NOT a couture garment generator. It duplicates selected body-surface faces,
preserves the source vertex groups, binds the result to the chosen armature, adds a
small shell thickness, and exports separate GLBs. Run only after visually reviewing
the source mesh and choosing body/armature names from the inspection report.

Example:
  blender -b reviewed-source.blend --python tools/blender/build_guriya_base_layers.py -- \
    --body "Body" --armature "Armature" --output-dir reports/base-layers

The source scene is not saved or modified.
"""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import bmesh
import bpy

PROFILES = {
    "camisole": {"z_min": 0.48, "z_max": 0.84, "x_half_width": 0.34, "color": (0.20, 0.08, 0.14, 1.0)},
    "leggings": {"z_min": 0.08, "z_max": 0.59, "x_half_width": 0.37, "color": (0.12, 0.10, 0.18, 1.0)},
}

def make_material(name, color):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = color
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = 0.78
    return mat

def build_shell(body, armature, name, profile, output_dir):
    mesh = body.data.copy()
    shell = body.copy()
    shell.data = mesh
    for collection in body.users_collection:
        collection.objects.link(shell)
    shell.name = "Guriya_BaseLayer_" + name
    shell.data.name = shell.name + "_Mesh"

    # Keep faces in the intended vertical band and near the body centreline.
    coords = [v.co for v in body.data.vertices]
    z_values = [v.z for v in coords]
    x_values = [v.x for v in coords]
    z_min, z_max = min(z_values), max(z_values)
    x_min, x_max = min(x_values), max(x_values)
    z_span = max(z_max - z_min, 1e-6)
    x_center = (x_min + x_max) * 0.5
    x_half = (x_max - x_min) * profile["x_half_width"]

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.faces.ensure_lookup_table()
    remove = []
    for face in bm.faces:
        center = face.calc_center_median()
        zn = (center.z - z_min) / z_span
        if not (profile["z_min"] <= zn <= profile["z_max"]) or abs(center.x - x_center) > x_half:
            remove.append(face)
    if not remove:
        bm.free()
        bpy.data.objects.remove(shell, do_unlink=True)
        raise RuntimeError("No faces selected for " + name + "; inspect source orientation and adjust profile.")
    bmesh.ops.delete(bm, geom=remove, context="FACES")
    loose = [v for v in bm.verts if not v.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    if not mesh.polygons:
        bpy.data.objects.remove(shell, do_unlink=True)
        raise RuntimeError("Empty shell generated for " + name)

    # Keep only the chosen armature modifier; preserve all source deform groups.
    for modifier in list(shell.modifiers):
        shell.modifiers.remove(modifier)
    arm_mod = shell.modifiers.new("Guriya_Armature", "ARMATURE")
    arm_mod.object = armature
    arm_mod.use_vertex_groups = True
    shell.parent = armature
    shell.matrix_parent_inverse = armature.matrix_world.inverted()

    mat = make_material("Guriya_" + name + "_Fabric", profile["color"])
    mesh.materials.clear()
    mesh.materials.append(mat)
    for polygon in mesh.polygons:
        polygon.material_index = 0
    solidify = shell.modifiers.new("Fabric_Thickness", "SOLIDIFY")
    solidify.thickness = 0.0025
    solidify.offset = 0.35
    solidify.use_rim = True

    bpy.ops.object.select_all(action="DESELECT")
    armature.select_set(True)
    shell.select_set(True)
    bpy.context.view_layer.objects.active = shell
    out = output_dir / (name + ".glb")
    bpy.ops.export_scene.gltf(
        filepath=str(out), export_format="GLB", use_selection=True,
        export_skins=True, export_animations=False, export_apply=False,
        export_materials="EXPORT", export_yup=True
    )
    return {
        "name": name, "file": str(out), "bytes": out.stat().st_size,
        "vertices": len(mesh.vertices), "faces": len(mesh.polygons),
        "vertexGroups": len(shell.vertex_groups),
        "armature": armature.name, "armatureModifier": arm_mod.name,
        "status": "prototype-body-surface-shell-not-couture"
    }

def main():
    argv = __import__("sys").argv
    argv = argv[argv.index("--") + 1:] if "--" in argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--body", required=True, help="Exact skinned body mesh object name")
    parser.add_argument("--armature", required=True, help="Exact reviewed armature object name")
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args(argv)

    body = bpy.data.objects.get(args.body)
    armature = bpy.data.objects.get(args.armature)
    if not body or body.type != "MESH":
        raise SystemExit("Selected body mesh does not exist or is not a MESH.")
    if not armature or armature.type != "ARMATURE":
        raise SystemExit("Selected armature does not exist or is not an ARMATURE.")
    if not body.vertex_groups:
        raise SystemExit("Body has no vertex groups; refusing to export an unskinned wearable.")
    bone_names = {bone.name for bone in armature.data.bones}
    mapped = {group.name for group in body.vertex_groups} & bone_names
    if not mapped:
        raise SystemExit("Body vertex groups do not match the selected armature bone names.")
    if not any(mod.type == "ARMATURE" and mod.object == armature for mod in body.modifiers) and body.parent != armature:
        raise SystemExit("Body is not bound to the selected armature; refusing to guess weights.")
    args.output_dir.mkdir(parents=True, exist_ok=True)
    results = [build_shell(body, armature, name, profile, args.output_dir) for name, profile in PROFILES.items()]
    report = {"sourceBody": body.name, "sourceArmature": armature.name,
              "matchedDeformGroups": sorted(mapped), "prototypes": results,
              "warning": "These are fitted body-surface base-layer shells, not finished underwear, kameez, trousers, dupatta or couture garments. Review silhouette, orientation, clipping and animation before use."}
    (args.output_dir / "base-layer-report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))

if __name__ == "__main__":
    main()

"""Fit a clothing mesh to the canonical Guriya armature and export a skinned GLB.

Run with Blender in background mode:
blender --background --python tools/blender/fit_guriya_garment.py -- \
  --base /path/to/guriya-base.glb \
  --garment /path/to/garment.glb \
  --out public/assets/guriya/wardrobe/tops/straight-kameez.glb \
  --body-name GuriyaBody

This is a weight-transfer starting point, not an automatic guarantee of fit.
Inspect and correct the garment in Blender, especially loose sleeves, hems,
dupatta edges, armpits, hips and knees, before approving it for the app.
"""
import argparse
import os
import sys
import bpy


def args_after_separator():
    raw = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", required=True)
    parser.add_argument("--garment", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--body-name", default="GuriyaBody")
    parser.add_argument("--max-influences", type=int, default=4)
    parser.add_argument("--coverage-name", default="NXR_CLOTHING_COVERAGE")
    return parser.parse_args(raw)


def import_glb(path):
    if not os.path.isfile(path):
        raise FileNotFoundError(path)
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(path))


def mesh_objects():
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def find_body(name):
    exact = bpy.data.objects.get(name)
    if exact and exact.type == "MESH":
        return exact
    matches = [o for o in mesh_objects() if name.lower() in o.name.lower()]
    if len(matches) != 1:
        raise RuntimeError(
            "Could not identify one body mesh. Pass --body-name matching the "
            "avatar body object. Candidates: " + ", ".join(o.name for o in mesh_objects())
        )
    return matches[0]


def find_armature(body):
    for modifier in body.modifiers:
        if modifier.type == "ARMATURE" and modifier.object:
            return modifier.object
    candidates = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    if len(candidates) != 1:
        raise RuntimeError("Expected one canonical avatar armature; found: " +
                           ", ".join(o.name for o in candidates))
    return candidates[0]


def transfer_weights(source, garment, armature):
    # Keep garment geometry in its authored position. Object transforms must
    # already match the base avatar's scale, axis and neutral/rest pose.
    bpy.context.view_layer.objects.active = garment
    garment.select_set(True)
    source.select_set(False)

    old_groups = {g.name for g in garment.vertex_groups}
    transfer = garment.modifiers.new("NXR_WeightTransfer_TEMP", "DATA_TRANSFER")
    transfer.object = source
    transfer.use_vert_data = True
    transfer.data_types_verts = {"VGROUP_WEIGHTS"}
    transfer.vert_mapping = "POLYINTERP_NEAREST"
    transfer.layers_vgroup_select_src = "ALL"
    transfer.layers_vgroup_select_dst = "NAME"
    transfer.mix_mode = "REPLACE"
    transfer.mix_factor = 1.0
    bpy.ops.object.modifier_apply(modifier=transfer.name)

    # Remove empty groups and normalize the transferred influences.
    for group in list(garment.vertex_groups):
        used = False
        for vertex in garment.data.vertices:
            if any(item.group == group.index and item.weight > 1e-6
                   for item in vertex.groups):
                used = True
                break
        if not used:
            garment.vertex_groups.remove(group)

    if not garment.vertex_groups:
        raise RuntimeError("Weight transfer produced no vertex groups.")

    arm_mods = [m for m in garment.modifiers if m.type == "ARMATURE"]
    for modifier in arm_mods:
        garment.modifiers.remove(modifier)
    arm_mod = garment.modifiers.new("NXR_Guriya_Armature", "ARMATURE")
    arm_mod.object = armature
    arm_mod.use_vertex_groups = True
    arm_mod.use_deform_preserve_volume = True

    # Blender's normalize operator acts on selected vertices in active mesh.
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    garment.select_set(True)
    bpy.context.view_layer.objects.active = garment
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Hard validation: every vertex must have at least one non-zero influence.
    unweighted = []
    for vertex in garment.data.vertices:
        if not any(item.weight > 1e-5 for item in vertex.groups):
            unweighted.append(vertex.index)
            if len(unweighted) >= 10:
                break
    if unweighted:
        raise RuntimeError("Unweighted garment vertices (first 10): " +
                           ", ".join(map(str, unweighted)))

    garment["nxr_skinned"] = True
    garment["nxr_skeleton"] = armature.name
    garment["nxr_weight_source"] = source.name
    garment["nxr_review_required"] = True
    return armature


def main():
    args = args_after_separator()
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    import_glb(args.base)
    source = find_body(args.body_name)
    armature = find_armature(source)
    source_name = source.name

    # Import the garment into the same scene; choose newly imported mesh parts.
    before = {o.name for o in bpy.context.scene.objects}
    import_glb(args.garment)
    imported = [o for o in mesh_objects() if o.name not in before]
    if not imported:
        raise RuntimeError("Garment GLB contains no mesh objects.")

    # Join garment parts to preserve one selectable clothing item and reduce
    # draw calls. Materials remain separate slots.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in imported:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = imported[0]
    if len(imported) > 1:
        bpy.ops.object.join()
    garment = bpy.context.view_layer.objects.active
    garment.name = os.path.splitext(os.path.basename(args.out))[0]

    # Ensure the base body is the source mesh and the canonical armature is used.
    source = bpy.data.objects[source_name]
    armature = bpy.data.objects[armature.name]
    transfer_weights(source, garment, armature)

    # Export only the garment and canonical armature. The application keeps its
    # own avatar body; duplicating it in each outfit would cause z-fighting.
    bpy.ops.object.select_all(action="DESELECT")
    garment.select_set(True)
    armature.select_set(True)
    bpy.context.view_layer.objects.active = garment
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(args.out),
        export_format="GLB",
        use_selection=True,
        export_apply=False,
        export_animations=False,
        export_skins=True,
        export_morph=False,
        export_image_format="AUTO",
    )
    print("EXPORTED:", os.path.abspath(args.out))
    print("GARMENT:", garment.name, "VERTICES:", len(garment.data.vertices))
    print("ARMATURE:", armature.name, "BONES:", len(armature.data.bones))
    print("REVIEW REQUIRED: inspect fit, weights, clipping and all target animations.")


if __name__ == "__main__":
    main()

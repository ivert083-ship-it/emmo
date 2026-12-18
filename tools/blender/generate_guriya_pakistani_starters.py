"""Generate four separate, skinned Pakistani starter garments from Guriya's own body surface.

This is a procedural BLOCKOUT generator, not a finished cloth simulator or
artist-approved outfit. It creates independent mesh objects and copies the
source body's vertex-group weights, then exports one GLB per item. The output
must be inspected, tailored and animation-tested before release.

Usage:
blender --background --python tools/blender/generate_guriya_pakistani_starters.py -- \
  --base /path/to/canonical-guriya.glb --body-name GuriyaBody \
  --out-dir public/assets/guriya/wardrobe/pakistani-starters

The source avatar must be in its neutral rest pose, at applied scale, and its
body mesh must be the actual canonical Guriya body. Blender's GLB importer
converts glTF Y-up into Blender Z-up; this script detects the longest local
bounding-box axis as vertical and logs the detected axis.
"""
import argparse
import json
import os
import sys
import bpy
from mathutils import Vector


def cli():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--base", required=True)
    p.add_argument("--body-name", default="GuriyaBody")
    p.add_argument("--out-dir", required=True)
    p.add_argument("--radial-axis", choices=("auto", "x", "y"), default="auto",
                   help="Horizontal axis used to split left/right legs.")
    p.add_argument("--shell-offset", type=float, default=0.012,
                   help="Surface offset in avatar-local Blender units.")
    return p.parse_args(argv)


def find_body(name):
    obj = bpy.data.objects.get(name)
    if obj and obj.type == "MESH":
        return obj
    matches = [o for o in bpy.context.scene.objects
               if o.type == "MESH" and name.lower() in o.name.lower()]
    if len(matches) != 1:
        raise RuntimeError("Body mesh not uniquely identified. Meshes: " +
                           ", ".join(o.name for o in bpy.context.scene.objects
                                     if o.type == "MESH"))
    return matches[0]


def armature_for(body):
    for m in body.modifiers:
        if m.type == "ARMATURE" and m.object:
            return m.object
    found = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    if len(found) != 1:
        raise RuntimeError("Expected one armature; found " + str(len(found)))
    return found[0]


def axis_data(mesh):
    coords = [v.co for v in mesh.vertices]
    mins = [min(c[i] for c in coords) for i in range(3)]
    maxs = [max(c[i] for c in coords) for i in range(3)]
    spans = [maxs[i] - mins[i] for i in range(3)]
    vertical = max(range(3), key=lambda i: spans[i])
    horizontal = [i for i in range(3) if i != vertical]
    center = [(mins[i] + maxs[i]) * 0.5 for i in range(3)]
    return vertical, horizontal, mins, maxs, spans, center


def normalized_height(v, vertical, mins, spans):
    return (v.co[vertical] - mins[vertical]) / max(spans[vertical], 1e-8)


def build_shell(body, armature, name, face_filter, radial_fn, offset):
    src = body.data
    vertical, horizontal, mins, maxs, spans, center = axis_data(src)
    selected_faces = []
    used = set()
    for poly in src.polygons:
        if face_filter(poly, vertical, horizontal, mins, spans, center):
            selected_faces.append(poly)
            used.update(poly.vertices)
    if not selected_faces or len(used) < 20:
        raise RuntimeError(name + ": selection too small; inspect body and height bands.")

    old_to_new = {old: new for new, old in enumerate(sorted(used))}
    verts = []
    for old in sorted(used):
        v = src.vertices[old]
        co = v.co.copy()
        h = normalized_height(v, vertical, mins, spans)
        # Expand horizontally around the body's vertical axis, never scale height.
        for ax in horizontal:
            co[ax] = center[ax] + (co[ax] - center[ax]) * radial_fn(h)
        normal = v.normal.copy()
        if normal.length > 1e-8:
            co += normal.normalized() * offset
        verts.append(tuple(co))

    faces = []
    for poly in selected_faces:
        faces.append(tuple(old_to_new[i] for i in poly.vertices))

    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.matrix_world = body.matrix_world.copy()

    # Copy the exact source skin weights for every extracted source vertex.
    for group in body.vertex_groups:
        obj.vertex_groups.new(name=group.name)
    for old, new in old_to_new.items():
        for assignment in src.vertices[old].groups:
            if assignment.weight > 1e-6:
                obj.vertex_groups[assignment.group].add(
                    [new], assignment.weight, "REPLACE")

    mod = obj.modifiers.new("Guriya_Armature", "ARMATURE")
    mod.object = armature
    mod.use_vertex_groups = True
    mod.use_deform_preserve_volume = True
    obj["wardrobe_item"] = name
    obj["skeleton_source"] = armature.name
    obj["generated_from_body_surface"] = True
    obj["status"] = "procedural-blockout-review-required"
    obj["source_vertex_count"] = len(used)
    obj["source_face_count"] = len(selected_faces)
    obj["vertical_axis_index"] = vertical
    return obj


def main():
    args = cli()
    if not os.path.isfile(args.base):
        raise FileNotFoundError(args.base)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(args.base))
    body = find_body(args.body_name)
    arm = armature_for(body)
    vertical, horizontal, mins, maxs, spans, center = axis_data(body.data)
    # For the split plane choose the horizontal axis with the larger left/right
    # separation potential; the center of the body is the split reference.
    split_axis = horizontal[0] if args.radial_axis == "auto" else {"x": 0, "y": 1}[args.radial_axis]
    if split_axis == vertical:
        split_axis = horizontal[0]
    split_mid = center[split_axis]

    def h(v): return normalized_height(v, vertical, mins, spans)
    def torso(poly, va, ha, mi, sp, ce):
        z = sum(h(body.data.vertices[i]) for i in poly.vertices) / len(poly.vertices)
        return 0.43 <= z <= 0.91

    def legs(poly, va, ha, mi, sp, ce, side=None):
        vs = [body.data.vertices[i] for i in poly.vertices]
        z = sum(h(v) for v in vs) / len(vs)
        if not (0.035 <= z <= 0.59):
            return False
        # Exclude torso/pelvis faces near the centerline; keep left/right leg surfaces.
        lateral = sum(abs(v.co[split_axis] - split_mid) for v in vs) / len(vs)
        if lateral < spans[split_axis] * 0.055:
            return False
        if side == "left" and sum(v.co[split_axis] for v in vs) / len(vs) >= split_mid:
            return False
        if side == "right" and sum(v.co[split_axis] for v in vs) / len(vs) <= split_mid:
            return False
        return True

    # Separate items: each gets its own mesh, material slot and GLB.
    specs = [
        ("straight-kameez", lambda p, *a: torso(p, *a),
         lambda z: 1.075 + 0.035 * max(0.0, (0.68-z)/0.25)),
        ("shalwar", lambda p, *a: legs(p, *a),
         lambda z: 1.10),
        ("gharara", lambda p, *a: legs(p, *a),
         lambda z: 1.12 + 0.62 * max(0.0, min(1.0, (0.40-z)/0.34))**1.7),
        ("sharara", lambda p, *a: legs(p, *a),
         lambda z: 1.10 + 0.40 * max(0.0, min(1.0, (0.43-z)/0.38))**1.25),
    ]

    os.makedirs(args.out_dir, exist_ok=True)
    report = {"source": os.path.abspath(args.base), "body": body.name,
              "armature": arm.name, "verticalAxis": vertical,
              "splitAxis": split_axis, "items": []}
    for item, selector, flare in specs:
        obj = build_shell(body, arm, item, selector, flare, args.shell_offset)
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        arm.select_set(True)
        bpy.context.view_layer.objects.active = obj
        out = os.path.join(args.out_dir, item + ".glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB",
            use_selection=True, export_apply=False, export_animations=False,
            export_skins=True, export_morph=False, export_image_format="AUTO")
        report["items"].append({"id": item, "file": out,
            "vertices": len(obj.data.vertices), "triangles": sum(len(p.vertices)-2 for p in obj.data.polygons),
            "bytes": os.path.getsize(out), "status": "procedural-blockout-review-required"})
        bpy.data.objects.remove(obj, do_unlink=True)
    with open(os.path.join(args.out_dir, "generation-report.json"), "w") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))
    print("IMPORTANT: these are independent skinned surface blockouts, not final tailored cloth.")
    print("Review body coverage, hem closure, normals, weights, collisions and animations in Blender/browser.")


if __name__ == "__main__":
    main()

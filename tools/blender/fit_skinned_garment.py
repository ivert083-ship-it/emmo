#!/usr/bin/env python3
"""Fit one independent garment mesh to a verified avatar armature.

Run with Blender:
  blender --background avatar.blend --python tools/blender/fit_skinned_garment.py -- \
    --garment source-garment.glb --armature CharacterArmature --body Body \
    --output build/garment-fitted.glb

This transfers weights from the selected avatar body to the garment using
nearest-polygon interpolation, then binds the garment to the same armature.
It deliberately fails closed when the named rig/body is missing or weights
cannot be normalized. Visual clipping and motion QA are still mandatory.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy


def args_after_separator():
    values = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--garment", type=Path, required=True)
    parser.add_argument("--armature", required=True)
    parser.add_argument("--body", required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--name", default="Fitted Pakistani garment")
    parser.add_argument("--max-influences", type=int, default=4)
    return parser.parse_args(values)


def fail(message):
    raise RuntimeError(message)


def main():
    options = args_after_separator()
    rig = bpy.data.objects.get(options.armature)
    body = bpy.data.objects.get(options.body)
    if rig is None or rig.type != "ARMATURE":
        fail(f"Armature '{options.armature}' not found. Refusing to guess a skeleton.")
    if body is None or body.type != "MESH":
        fail(f"Body mesh '{options.body}' not found.")
    if not any(mod.type == "ARMATURE" and mod.object == rig for mod in body.modifiers):
        fail("Selected body is not bound to the selected armature.")
    if not options.garment.is_file():
        fail(f"Garment source not found: {options.garment}")

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(options.garment))
    imported = [obj for obj in set(bpy.data.objects) - before if obj.type == "MESH"]
    if len(imported) != 1:
        fail(f"Expected exactly one garment mesh; imported {len(imported)}. Separate garment parts first.")
    garment = imported[0]
    garment.name = options.name
    if len(garment.data.vertices) == 0:
        fail("Garment mesh has no vertices.")

    # Transfer the existing body's skin weights to the garment surface.
    transfer = garment.modifiers.new("NXR nearest-surface skin weight transfer", "DATA_TRANSFER")
    transfer.object = body
    transfer.use_vert_data = True
    transfer.data_types_verts = {"VGROUP_WEIGHTS"}
    transfer.vert_mapping = "POLYINTERP_NEAREST"
    transfer.layers_vgroup_select_src = "ALL"
    transfer.layers_vgroup_select_dst = "NAME"
    transfer.mix_mode = "REPLACE"
    bpy.context.view_layer.objects.active = garment
    garment.select_set(True)
    bpy.ops.object.modifier_apply(modifier=transfer.name)

    bone_names = {bone.name for bone in rig.data.bones}
    valid_groups = [group for group in garment.vertex_groups if group.name in bone_names]
    if not valid_groups:
        fail("No transferred vertex groups match the target armature bone names.")

    # Remove invalid/empty groups and normalize each vertex's influences.
    valid_names = {group.name for group in valid_groups}
    for group in list(garment.vertex_groups):
        if group.name not in valid_names:
            garment.vertex_groups.remove(group)
    valid_groups = [group for group in garment.vertex_groups if group.name in bone_names]
    valid_ids = {group.index for group in valid_groups}

    weighted_vertices = 0
    max_seen = 0
    for vertex in garment.data.vertices:
        influences = []
        for assignment in vertex.groups:
            if assignment.group in valid_ids and assignment.weight > 0:
                influences.append((assignment.group, assignment.weight))
        if not influences:
            continue
        influences.sort(key=lambda item: item[1], reverse=True)
        influences = influences[:max(1, options.max_influences)]
        total = sum(weight for _, weight in influences)
        if not math.isfinite(total) or total <= 1e-8:
            continue
        for group_index, weight in influences:
            group = garment.vertex_groups[group_index]
            group.add([vertex.index], weight / total, "REPLACE")
        weighted_vertices += 1
        max_seen = max(max_seen, len(influences))

    if weighted_vertices != len(garment.data.vertices):
        fail(f"Only {weighted_vertices}/{len(garment.data.vertices)} vertices received weights.")
    if max_seen > options.max_influences:
        fail("Influence limit validation failed.")

    armature_mod = next((mod for mod in garment.modifiers if mod.type == "ARMATURE"), None)
    if armature_mod is None:
        armature_mod = garment.modifiers.new("Guriya verified armature", "ARMATURE")
    armature_mod.object = rig
    armature_mod.use_vertex_groups = True
    garment.parent = rig

    # Export only the garment and its exact target armature.
    bpy.ops.object.select_all(action="DESELECT")
    garment.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = garment
    options.output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(options.output),
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_skins=True,
        export_apply=False,
    )

    report = {
        "status": "weights-transferred-structural-check-passed",
        "garment": garment.name,
        "output": str(options.output),
        "armature": rig.name,
        "boneCount": len(rig.data.bones),
        "vertexCount": len(garment.data.vertices),
        "weightedVertices": weighted_vertices,
        "vertexGroups": [group.name for group in valid_groups],
        "maxInfluences": max_seen,
        "visualMotionQA": "required-not-performed-by-this-script",
    }
    report_path = options.output.with_suffix(".fit-report.json")
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()

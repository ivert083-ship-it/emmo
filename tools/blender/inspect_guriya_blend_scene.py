#!/usr/bin/env python3
"""Inspect a .blend scene with Blender's bpy and write an evidence report.

Run:
  blender -b source-assets/guriya/woman-base-character/woman-base-character.blend --python tools/blender/inspect_guriya_blend_scene.py -- --output reports/guriya-blend-inspection.json

The source .blend is never edited or saved.
"""
from __future__ import annotations
import argparse
import json
import sys
from pathlib import Path
import bpy

def inspect_scene():
    objects, armatures, meshes = [], [], []
    for obj in bpy.data.objects:
        row = {"name": obj.name, "type": obj.type,
               "parent": obj.parent.name if obj.parent else None,
               "collections": sorted(c.name for c in obj.users_collection)}
        if obj.type == "MESH":
            mesh = obj.data
            row.update({
                "vertices": len(mesh.vertices), "edges": len(mesh.edges),
                "polygons": len(mesh.polygons),
                "materials": [m.name if m else None for m in mesh.materials],
                "vertexGroups": [g.name for g in obj.vertex_groups],
                "armatureModifiers": [m.object.name for m in obj.modifiers
                    if m.type == "ARMATURE" and m.object],
                "weightedVertexCount": sum(1 for v in mesh.vertices if v.groups)
            })
            meshes.append(row)
        elif obj.type == "ARMATURE":
            bones = [{"name": bone.name,
                      "parent": bone.parent.name if bone.parent else None,
                      "deform": bool(bone.use_deform),
                      "connected": bool(bone.use_connect)}
                     for bone in obj.data.bones]
            armatures.append({"name": obj.name, "boneCount": len(bones), "bones": bones})
        objects.append(row)
    actions = [{"name": action.name,
                "frameRange": [float(action.frame_range[0]), float(action.frame_range[1])]}
               for action in bpy.data.actions]
    scene = bpy.context.scene
    return {"blendFile": bpy.data.filepath, "blenderVersion": bpy.app.version_string,
            "scene": scene.name if scene else None,
            "frameRange": [scene.frame_start, scene.frame_end] if scene else None,
            "objectCount": len(objects), "objects": objects,
            "meshCount": len(meshes), "meshes": meshes,
            "armatureCount": len(armatures), "armatures": armatures,
            "actionCount": len(actions), "actions": actions}

def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args(argv)
    report = inspect_scene()
    rendered = json.dumps(report, indent=2)
    print(rendered)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(rendered + "\\n", encoding="utf-8")

if __name__ == "__main__":
    main()

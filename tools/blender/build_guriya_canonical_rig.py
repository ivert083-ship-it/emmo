#!/usr/bin/env python3
"""Build a project-owned canonical rig for the existing Guriya body mesh.

The source asset contains one unweighted mesh and no armature. This script
preserves that mesh and adds a Blender Rigify Human metarig as a NEW project
skeleton. It does not pretend to recover an absent historical/original rig.
Automatic weights must pass structural checks before export.
"""
from __future__ import annotations
import argparse, json, os, sys, traceback
from pathlib import Path
import bpy
from mathutils import Vector

def cli():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    p=argparse.ArgumentParser()
    p.add_argument("--out-glb", required=True)
    p.add_argument("--out-blend", required=True)
    p.add_argument("--report", required=True)
    p.add_argument("--mesh-name", default="woman-base-character")
    return p.parse_args(argv)

def world_bounds(obj):
    pts=[obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return (min(v.x for v in pts), max(v.x for v in pts),
            min(v.y for v in pts), max(v.y for v in pts),
            min(v.z for v in pts), max(v.z for v in pts))

def main():
    a=cli()
    meshes=[o for o in bpy.context.scene.objects if o.type=="MESH"]
    exact=bpy.data.objects.get(a.mesh_name)
    body=exact if exact and exact.type=="MESH" else (meshes[0] if len(meshes)==1 else None)
    if body is None or len(meshes)!=1:
        raise RuntimeError("Expected exactly one source body mesh; found: "+", ".join(o.name for o in meshes))
    if any(o.type=="ARMATURE" for o in bpy.context.scene.objects):
        raise RuntimeError("Source unexpectedly contains an armature; refusing to replace it.")
    bounds=world_bounds(body)
    minx,maxx,miny,maxy,minz,maxz=bounds
    height=maxz-minz
    if not 1.0 <= height <= 2.5:
        raise RuntimeError(f"Unexpected body height {height:.3f}m; inspect scale before rigging.")
    body_name=body.name
    body["nxr_source_body"]="woman-base-character"
    body["nxr_rig_status"]="unrigged-source"
    body["nxr_mesh_preserved"]=True

    # Enable Blender's bundled Rigify addon and add its human metarig.
    try:
        bpy.ops.preferences.addon_enable(module="rigify")
        bpy.ops.object.armature_human_metarig_add()
    except Exception as exc:
        raise RuntimeError("Could not create Rigify Human metarig: "+str(exc))
    arm=bpy.context.object
    if not arm or arm.type!="ARMATURE":
        raise RuntimeError("Rigify did not create an armature object.")
    arm.name="Guriya_Canonical_Armature_v1"
    arm.data.name="Guriya_Canonical_Skeleton_v1"

    # Fit the stock human metarig to the source mesh's height and center.
    allz=[p for bone in arm.data.bones for p in (bone.head_local.z,bone.tail_local.z)]
    rig_min,rig_max=min(allz),max(allz)
    rig_height=rig_max-rig_min
    if rig_height<=0: raise RuntimeError("Metarig has invalid height.")
    scale=height/rig_height
    cx=(minx+maxx)/2; cy=(miny+maxy)/2
    arm.scale=(scale,scale,scale)
    arm.location=(cx,cy,minz-rig_min*scale)
    bpy.context.view_layer.objects.active=arm
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    arm.show_in_front=True
    arm.data.display_type="STICK"
    arm["nxr_rig_id"]="guriya-project-canonical-rigify-human-v1"
    arm["nxr_rig_origin"]="Generated for existing body; original armature was absent."
    arm["nxr_requires_visual_review"]=True
    for bone in arm.data.bones: bone.use_deform=True

    # Preserve the body mesh; add automatic skinning against the new skeleton.
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); arm.select_set(True)
    bpy.context.view_layer.objects.active=arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    body=bpy.data.objects.get(body_name)
    if body is None: raise RuntimeError("Source body disappeared during parenting.")
    arm_mods=[m for m in body.modifiers if m.type=="ARMATURE" and m.object==arm]
    if not arm_mods: raise RuntimeError("Automatic weights did not create an Armature modifier.")
    if not body.vertex_groups: raise RuntimeError("Automatic weights created no vertex groups.")
    bpy.context.view_layer.objects.active=body
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT"); body.select_set(True)
    bpy.ops.object.vertex_group_limit_total(limit=4)
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    weighted=0; unweighted=[]; max_inf=0
    for v in body.data.vertices:
        influences=[g for g in v.groups if g.weight>1e-6]
        if influences: weighted+=1
        elif len(unweighted)<20: unweighted.append(v.index)
        max_inf=max(max_inf,len(influences))
    if unweighted:
        raise RuntimeError("Automatic skinning left unweighted vertices: "+str(unweighted))
    if weighted!=len(body.data.vertices):
        raise RuntimeError(f"Weighted {weighted}/{len(body.data.vertices)} vertices.")
    body["nxr_rig_status"]="project-canonical-rigged-candidate"
    body["nxr_skeleton_id"]=arm["nxr_rig_id"]
    body["nxr_weighted_vertices"]=weighted

    # Keep the source scene editable; export only the same body plus its rig.
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); arm.select_set(True)
    bpy.context.view_layer.objects.active=arm
    Path(a.out_blend).parent.mkdir(parents=True,exist_ok=True)
    Path(a.out_glb).parent.mkdir(parents=True,exist_ok=True)
    Path(a.report).parent.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.out_blend))
    result=bpy.ops.export_scene.gltf(filepath=os.path.abspath(a.out_glb),
        export_format="GLB", use_selection=True, export_skins=True,
        export_animations=False, export_apply=True)
    if "FINISHED" not in result: raise RuntimeError("glTF export did not finish.")
    report={
      "status":"project-canonical-rigged-candidate",
      "originalRigRecovered":False,
      "newRigCreated":True,
      "rigId":arm["nxr_rig_id"],
      "armatureObject":arm.name,
      "boneCount":len(arm.data.bones),
      "bodyMesh":body.name,
      "vertexCount":len(body.data.vertices),
      "weightedVertexCount":weighted,
      "maxInfluencesBeforeGltfExport":max_inf,
      "bodyBoundsMeters":{"minX":minx,"maxX":maxx,"minY":miny,"maxY":maxy,"minZ":minz,"maxZ":maxz},
      "sourceMeshPreserved":True,
      "visualAnimationReview":"REQUIRED",
      "note":"New project-owned Rigify skeleton, not recovered historical rig. Human metarig alignment and auto weights require Blender visual review."
    }
    Path(a.report).write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,indent=2))

if __name__=="__main__":
    try: main()
    except Exception:
        traceback.print_exc()
        raise

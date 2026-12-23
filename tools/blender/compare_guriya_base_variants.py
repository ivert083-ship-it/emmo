#!/usr/bin/env python3
"""Compare the uploaded static Guriya base with its same-listing rigged GLB variant.

This is an evidence-only comparison. It does not alter the source mesh or promote
the candidate to the canonical avatar. A separate reviewed step is required before
any weights are transferred or runtime assets are replaced.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--candidate", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--sample-count", type=int, default=10000)
    return parser.parse_args(argv)


def world_bounds(obj):
    points = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    minimum = Vector(tuple(min(p[i] for p in points) for i in range(3)))
    maximum = Vector(tuple(max(p[i] for p in points) for i in range(3)))
    return {
        "min": list(minimum),
        "max": list(maximum),
        "center": list((minimum + maximum) * 0.5),
        "dimensions": list(maximum - minimum),
    }


def percentile(values, fraction):
    ordered = sorted(values)
    if not ordered:
        return None
    index = min(len(ordered) - 1, max(0, math.ceil(fraction * len(ordered)) - 1))
    return ordered[index]



def render_side_by_side(target, source, armature, output_path, view_name):
    scene = bpy.context.scene
    original_target_matrix = target.matrix_world.copy()
    original_source_matrix = source.matrix_world.copy()
    original_armature_matrix = armature.matrix_world.copy()
    target.color = (0.16, 0.48, 0.82, 1.0)
    source.color = (0.86, 0.38, 0.16, 1.0)
    armature.hide_render = True

    target.matrix_world = Matrix.Translation(Vector((-1.0, 0.0, 0.0))) @ original_target_matrix
    armature.matrix_world = Matrix.Translation(Vector((1.0, 0.0, 0.0))) @ original_armature_matrix
    source.matrix_world = Matrix.Translation(Vector((1.0, 0.0, 0.0))) @ original_source_matrix

    camera_data = bpy.data.cameras.new("GuriyaVariantCompareCamera")
    camera = bpy.data.objects.new("GuriyaVariantCompareCamera", camera_data)
    scene.collection.objects.link(camera)
    if view_name == "front":
        camera.location = (0.0, -6.0, 0.88)
    else:
        camera.location = (6.0, 0.0, 0.88)
    target_point = Vector((0.0, 0.0, 0.84))
    camera.rotation_euler = (target_point - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 3.35
    scene.camera = camera

    previous_engine = scene.render.engine
    previous_path = scene.render.filepath
    previous_x = scene.render.resolution_x
    previous_y = scene.render.resolution_y
    previous_percentage = scene.render.resolution_percentage
    previous_color = scene.display.shading.color_type
    previous_light = scene.display.shading.light
    try:
        scene.render.engine = "BLENDER_WORKBENCH"
        scene.display.shading.color_type = "OBJECT"
        scene.display.shading.light = "STUDIO"
        scene.display.shading.show_shadows = True
        scene.display.shading.show_cavity = True
        scene.render.resolution_x = 1400
        scene.render.resolution_y = 900
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = str(output_path)
        bpy.ops.render.render(write_still=True)
    finally:
        scene.render.engine = previous_engine
        scene.render.filepath = previous_path
        scene.render.resolution_x = previous_x
        scene.render.resolution_y = previous_y
        scene.render.resolution_percentage = previous_percentage
        scene.display.shading.color_type = previous_color
        scene.display.shading.light = previous_light
        scene.camera = None
        bpy.data.objects.remove(camera, do_unlink=True)
        target.matrix_world = original_target_matrix
        armature.matrix_world = original_armature_matrix
        source.matrix_world = original_source_matrix
        armature.hide_render = False

def main():
    args = parse_args()
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)

    original_meshes = [obj for obj in bpy.data.objects if obj.type == "MESH"]
    if len(original_meshes) != 1:
        raise SystemExit(f"Expected exactly one original mesh, found {len(original_meshes)}")
    target = original_meshes[0]
    if target.name != "woman-base-character":
        raise SystemExit(f"Unexpected original mesh name: {target.name}")

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=args.candidate)
    imported = [obj for obj in bpy.data.objects if obj not in before]
    candidate_meshes = [obj for obj in imported if obj.type == "MESH"]
    candidate_armatures = [obj for obj in imported if obj.type == "ARMATURE"]
    if not candidate_meshes or len(candidate_armatures) != 1:
        raise SystemExit(
            f"Expected imported mesh parts and one armature; found {len(candidate_meshes)} mesh(es), "
            f"{len(candidate_armatures)} armature(s)"
        )

    # Blender may split a single glTF mesh with multiple primitives/material
    # assignments into multiple objects. Join those imported parts before the
    # surface comparison; the glTF source itself has one mesh node.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in candidate_meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = candidate_meshes[0]
    if len(candidate_meshes) > 1:
        bpy.ops.object.join()
    source = bpy.context.view_layer.objects.active
    armature = candidate_armatures[0]
    # The GLB importer may leave the Run action active at frame 1. Compare the
    # neutral bind/rest pose, not an animated frame, against the static source.
    armature.data.pose_position = "REST"
    bpy.context.scene.frame_set(0)
    target_bounds = world_bounds(target)
    source_bounds = world_bounds(source)
    target_dims = Vector(target_bounds["dimensions"])
    source_dims = Vector(source_bounds["dimensions"])
    if target_dims.z <= 0 or source_dims.z <= 0:
        raise SystemExit("Invalid mesh height; cannot normalize candidate geometry")

    scale = target_dims.z / source_dims.z
    target_center = Vector(target_bounds["center"])
    source_center = Vector(source_bounds["center"])
    alignment = Matrix.Translation(target_center - source_center * scale) @ Matrix.Scale(scale, 4)
    aligned_source_matrix = alignment @ source.matrix_world
    aligned_source_dims = source_dims * scale
    dimension_ratios = [
        aligned_source_dims[i] / target_dims[i] if target_dims[i] else None
        for i in range(3)
    ]

    tree = KDTree(len(source.data.vertices))
    for index, vertex in enumerate(source.data.vertices):
        tree.insert(aligned_source_matrix @ vertex.co, index)
    tree.balance()

    target_vertices = target.data.vertices
    stride = max(1, len(target_vertices) // max(1, args.sample_count))
    distances = []
    for vertex_index in range(0, len(target_vertices), stride):
        vertex = target_vertices[vertex_index]
        point = target.matrix_world @ vertex.co
        _nearest, _index, distance = tree.find(point)
        distances.append(float(distance))

    p50 = percentile(distances, 0.50)
    p95 = percentile(distances, 0.95)
    p99 = percentile(distances, 0.99)
    max_distance = max(distances) if distances else None
    ratio_values = [value for value in dimension_ratios if value is not None]
    proportion_spread = max(ratio_values) - min(ratio_values) if ratio_values else None
    height = target_dims.z
    p95_normalized = p95 / height if p95 is not None else None
    p99_normalized = p99 / height if p99 is not None else None

    geometry_equivalent = bool(
        p95_normalized is not None
        and p99_normalized is not None
        and proportion_spread is not None
        and p95_normalized <= 0.01
        and p99_normalized <= 0.03
        and proportion_spread <= 0.05
    )

    report = {
        "status": "GEOMETRY_EQUIVALENT_CANDIDATE" if geometry_equivalent else "GEOMETRY_NOT_YET_EQUIVALENT",
        "canonicalPromotion": False,
        "note": "Evidence-only comparison in armature REST pose. No weights were transferred and no runtime asset was changed.",
        "comparisonPose": "armature.data.pose_position=REST; scene frame 0",
        "original": {
            "name": target.name,
            "vertices": len(target.data.vertices),
            "polygons": len(target.data.polygons),
            "vertexGroups": len(target.vertex_groups),
            "bounds": target_bounds,
        },
        "riggedVariant": {
            "meshName": source.name,
            "importedMeshObjectCount": len(candidate_meshes),
            "vertices": len(source.data.vertices),
            "polygons": len(source.data.polygons),
            "vertexGroups": len(source.vertex_groups),
            "armatureName": armature.name,
            "jointCount": len(armature.data.bones),
            "animationActions": sorted(action.name for action in bpy.data.actions),
            "bounds": source_bounds,
        },
        "alignment": {
            "uniformScale": scale,
            "dimensionRatiosAfterHeightAlignment": dimension_ratios,
            "proportionSpread": proportion_spread,
        },
        "nearestSurfaceSample": {
            "sampledVertices": len(distances),
            "p50Meters": p50,
            "p95Meters": p95,
            "p99Meters": p99,
            "maxMeters": max_distance,
            "p95NormalizedToHeight": p95_normalized,
            "p99NormalizedToHeight": p99_normalized,
        },
        "thresholds": {
            "p95NormalizedMax": 0.01,
            "p99NormalizedMax": 0.03,
            "dimensionRatioSpreadMax": 0.05,
        },
    }
    output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    render_side_by_side(target, source, armature, output.parent / "guriya-base-variants-front.png", "front")
    render_side_by_side(target, source, armature, output.parent / "guriya-base-variants-side.png", "side")
    print(json.dumps(report, indent=2))
    print("GEOMETRY_COMPARISON_STATUS:", report["status"])


if __name__ == "__main__":
    main()

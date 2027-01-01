#!/usr/bin/env python3
"""Render a downloaded, licensed GLB reference in Blender; does not edit garments.

The script only imports the supplied source model, sets up a studio camera,
floor and lights, and renders a PNG for human visual review.
"""
from __future__ import annotations

import argparse
import math
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def parse_args():
    values = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    return parser.parse_args(values)


def set_principled(obj, color, roughness=0.75):
    material = bpy.data.materials.new(obj.name + "_studio")
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    if shader:
        shader.inputs["Base Color"].default_value = (*color, 1.0)
        shader.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(material)


def bounds_of(objects):
    points = []
    for obj in objects:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            points.append(obj.matrix_world @ Vector(corner))
    if not points:
        raise RuntimeError("The GLB did not contain any mesh geometry.")
    return Vector((min(p.x for p in points), min(p.y for p in points), min(p.z for p in points))), Vector(
        (max(p.x for p in points), max(p.y for p in points), max(p.z for p in points))
    )


def aim_camera(camera, target):
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()


def add_area_light(name, location, target, power, size, color):
    data = bpy.data.lights.new(name, type="AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    aim_camera(obj, target)
    return obj


def main():
    args = parse_args()
    if not args.input.is_file():
        raise FileNotFoundError(args.input)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(args.input.resolve()))

    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not meshes:
        raise RuntimeError("No mesh was imported from the reference GLB.")
    low, high = bounds_of(meshes)
    size = high - low
    if size.z <= 0.05:
        raise RuntimeError(f"Expected a standing character/object with Z-up height; bounds were {tuple(size)}.")
    center = (low + high) * 0.5
    height = size.z
    # Keep the source GLB's original PBR materials intact; only the stage is new.
    floor_z = low.z - max(0.012, height * 0.008)
    bpy.ops.mesh.primitive_plane_add(size=max(5.0, height * 3.2), location=(center.x, center.y, floor_z))
    floor = bpy.context.object
    floor.name = "Neutral_Studio_Floor"
    set_principled(floor, (0.78, 0.70, 0.76), 0.92)

    camera_data = bpy.data.cameras.new("Reference_Camera")
    camera = bpy.data.objects.new("Reference_Camera", camera_data)
    bpy.context.collection.objects.link(camera)
    target = Vector((center.x, center.y, low.z + height * 0.52))
    distance = max(height * 2.7, size.x * 2.3, size.y * 5.0, 3.2)
    camera.location = target + Vector((0.0, -distance, height * 0.035))
    camera_data.lens = 58
    aim_camera(camera, target)
    scene = bpy.context.scene
    scene.camera = camera

    add_area_light("Key_Light", target + Vector((-2.6, -3.0, height * 1.6)), target, 900, height * 1.1, (1.0, 0.88, 0.80))
    add_area_light("Fill_Light", target + Vector((2.7, -2.0, height * 0.8)), target, 520, height * 1.3, (0.78, 0.86, 1.0))
    add_area_light("Rim_Light", target + Vector((0.5, 2.4, height * 1.25)), target, 780, height * 0.9, (1.0, 0.92, 0.98))

    world = bpy.data.worlds.new("Soft_Studio_World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.88, 0.82, 0.88, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.65
    scene.world = world

    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 64
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 1024
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "AgX"
    scene.render.filepath = str(args.output.resolve())
    scene.camera.data.dof.use_dof = False
    bpy.ops.render.render(write_still=True)
    if not args.output.is_file() or args.output.stat().st_size < 20_000:
        raise RuntimeError("Blender did not produce a usable PNG render.")
    print(f"RENDER_OK path={args.output} bytes={args.output.stat().st_size}")
    print(f"SOURCE_BOUNDS width={size.x:.4f} depth={size.y:.4f} height={size.z:.4f}")
    print(f"TRIANGLES={sum(len(p.vertices) - 2 for obj in meshes for p in obj.data.polygons)}")


if __name__ == "__main__":
    main()

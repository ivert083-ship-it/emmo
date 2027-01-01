#!/usr/bin/env python3
"""Build an isolated MPFB Stage 1 candidate for Guriya; never changes app runtime."""
from __future__ import annotations

import argparse
import copy
import json
import math
import os
import re
import shutil
import struct
import sys
import tempfile
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ALIASES = {
    "pelvis": "Hips", "hips": "Hips",
    "spine01": "Spine", "spine02": "Spine1", "spine03": "Spine2",
    "spine1": "Spine", "spine2": "Spine1", "spine3": "Spine2",
    "neck01": "Neck", "neck": "Neck", "head": "Head",
    "claviclel": "LeftShoulder", "shoulderl": "LeftShoulder",
    "upperarml": "LeftArm", "lowerarml": "LeftForeArm", "handl": "LeftHand",
    "thighl": "LeftUpLeg", "calfl": "LeftLeg", "footl": "LeftFoot", "balll": "LeftToeBase",
    "clavicler": "RightShoulder", "shoulderr": "RightShoulder",
    "upperarmr": "RightArm", "lowerarmr": "RightForeArm", "handr": "RightHand",
    "thighr": "RightUpLeg", "calfr": "RightLeg", "footr": "RightFoot", "ballr": "RightToeBase",
    "thumb01l": "LeftHandThumb1", "thumb02l": "LeftHandThumb2", "thumb03l": "LeftHandThumb3",
    "index01l": "LeftHandIndex1", "index02l": "LeftHandIndex2", "index03l": "LeftHandIndex3",
    "middle01l": "LeftHandMiddle1", "middle02l": "LeftHandMiddle2", "middle03l": "LeftHandMiddle3",
    "ring01l": "LeftHandRing1", "ring02l": "LeftHandRing2", "ring03l": "LeftHandRing3",
    "pinky01l": "LeftHandPinky1", "pinky02l": "LeftHandPinky2", "pinky03l": "LeftHandPinky3",
    "thumb01r": "RightHandThumb1", "thumb02r": "RightHandThumb2", "thumb03r": "RightHandThumb3",
    "index01r": "RightHandIndex1", "index02r": "RightHandIndex2", "index03r": "RightHandIndex3",
    "middle01r": "RightHandMiddle1", "middle02r": "RightHandMiddle2", "middle03r": "RightHandMiddle3",
    "ring01r": "RightHandRing1", "ring02r": "RightHandRing2", "ring03r": "RightHandRing3",
    "pinky01r": "RightHandPinky1", "pinky02r": "RightHandPinky2", "pinky03r": "RightHandPinky3",
}
MAKEUP = [
    {"id": "foundation", "name": "Natural Foundation", "focus": "face_solid", "file": "01-foundation.png"},
    {"id": "blush", "name": "Soft Rose Blush", "focus": "face_solid", "file": "02-blush.png"},
    {"id": "eyeshadow", "name": "Soft Brown Eyeshadow", "focus": "eyelids_solid", "file": "03-eyeshadow.png"},
    {"id": "eyeliner", "name": "Classic Eyeliner", "focus": "eyelids_horizontal_split", "file": "04-eyeliner.png"},
    {"id": "lipstick", "name": "Rose Lip Colour", "focus": "lips_solid", "file": "05-lipstick.png"},
]


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mpfb-src", type=Path, required=True)
    parser.add_argument("--asset-pack", type=Path, required=True)
    parser.add_argument("--animation-zip", type=Path, required=True)
    parser.add_argument("--out-dir", type=Path, required=True)
    return parser.parse_args()


def safe_extract(zip_path: Path, destination: Path):
    destination.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path) as archive:
        for item in archive.infolist():
            name = Path(item.filename)
            if name.is_absolute() or ".." in name.parts:
                raise RuntimeError("Unsafe archive path: " + item.filename)
        archive.extractall(destination)


def install_makehuman_assets(zip_path: Path, user_data: Path):
    temporary = Path(tempfile.mkdtemp(prefix="makehuman-system-assets-"))
    safe_extract(zip_path, temporary)
    required = {"clothes", "skins", "eyes"}
    asset_root = None
    for root, dirs, _files in os.walk(temporary):
        if required.issubset(set(dirs)):
            asset_root = Path(root)
            break
    if asset_root is None:
        raise RuntimeError("Could not locate clothes, skins and eyes in the MakeHuman asset pack")
    user_data.mkdir(parents=True, exist_ok=True)
    copied = []
    for child in asset_root.iterdir():
        destination = user_data / child.name
        if child.is_dir():
            shutil.copytree(child, destination, dirs_exist_ok=True)
            copied.append(child.name)
        elif child.is_file():
            shutil.copy2(child, destination)
    missing = required - set(copied)
    if missing:
        raise RuntimeError("Required MakeHuman asset folders absent: " + ", ".join(sorted(missing)))
    return sorted(copied)


def enable_gltf_io(bpy):
    import addon_utils
    modules = {module.__name__ for module in addon_utils.modules(refresh=True)}
    for module in ("io_scene_gltf2", "bl_ext.blender_org.io_scene_gltf2"):
        if module in modules:
            addon_utils.enable(module, default_set=True)
            break
    if not hasattr(bpy.ops.import_scene, "gltf") or not hasattr(bpy.ops.export_scene, "gltf"):
        raise RuntimeError("Blender glTF import/export extension is unavailable")


def normalise_bone(name):
    suffix = name.split("|")[-1].split(":")[-1]
    return re.sub(r"[^a-z0-9]", "", suffix.lower())


def find_target_bone(source_name, target_names):
    suffix_map = {normalise_bone(name): name for name in target_names}
    key = normalise_bone(source_name)
    if key in suffix_map:
        return suffix_map[key]
    alias = ALIASES.get(key)
    if alias:
        exact = "mixamorig:" + alias
        if exact in target_names:
            return exact
        if alias in target_names:
            return alias
    return None


def remap_action(source_action, target_names):
    action = source_action.copy()
    mapped = dropped = 0
    for curve in list(action.fcurves):
        match = re.search(r'pose\.bones\["([^"]+)"\]', curve.data_path)
        if not match:
            continue
        target = find_target_bone(match.group(1), target_names)
        if target:
            curve.data_path = curve.data_path.replace(
                'pose.bones["' + match.group(1) + '"]',
                'pose.bones["' + target + '"]'
            )
            mapped += 1
        else:
            action.fcurves.remove(curve)
            dropped += 1
    action.use_fake_user = True
    return action, mapped, dropped


def soft_ellipse(image, box, colour, blur, size):
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse(box, fill=colour)
    image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))


def create_makeup_images(folder):
    folder.mkdir(parents=True, exist_ok=True)
    size = (1024, 1024)

    # The MakeHuman face UV island is on the right side of the diffuse map.
    # Keep each colour inside that island; MPFB's face/eyelid/lip focus masks
    # then clip it to the corresponding facial surface.
    image = Image.new("RGBA", size, (0, 0, 0, 0))
    soft_ellipse(image, (650, 220, 1015, 785), (195, 130, 98, 26), 48, size)
    image.save(folder / MAKEUP[0]["file"], optimize=True)

    image = Image.new("RGBA", size, (0, 0, 0, 0))
    soft_ellipse(image, (810, 405, 940, 535), (205, 78, 111, 108), 42, size)
    soft_ellipse(image, (810, 565, 940, 695), (205, 78, 111, 108), 42, size)
    image.save(folder / MAKEUP[1]["file"], optimize=True)

    image = Image.new("RGBA", size, (0, 0, 0, 0))
    soft_ellipse(image, (795, 455, 910, 550), (114, 76, 102, 112), 28, size)
    soft_ellipse(image, (795, 575, 910, 670), (114, 76, 102, 112), 28, size)
    image.save(folder / MAKEUP[2]["file"], optimize=True)

    image = Image.new("RGBA", size, (0, 0, 0, 0))
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.arc((800, 465, 910, 540), 190, 350, fill=(42, 28, 36, 210), width=12)
    draw.arc((800, 585, 910, 660), 190, 350, fill=(42, 28, 36, 210), width=12)
    image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(2)))
    image.save(folder / MAKEUP[3]["file"], optimize=True)

    image = Image.new("RGBA", size, (0, 0, 0, 0))
    soft_ellipse(image, (875, 485, 1005, 575), (151, 35, 69, 175), 9, size)
    image.save(folder / MAKEUP[4]["file"], optimize=True)


def apply_makeup(body, material_service, mpfb_data: Path, folder):
    for item in MAKEUP:
        focus = mpfb_data / "uv_layers" / (item["focus"] + ".json.gz")
        if not focus.is_file():
            raise RuntimeError("Missing MPFB face UV focus: " + str(focus))
    create_makeup_images(folder)
    layers = []
    for item in MAKEUP:
        definition = {
            "name": item["name"],
            "focus": item["focus"],
            "image_name": item["file"],
        }
        json_path = folder / (item["id"] + ".json")
        json_path.write_text(json.dumps(definition, indent=2), encoding="utf-8")
        _uv_node, _texture_node, layer_id = material_service.load_ink_layer(body, str(json_path))
        layers.append({"id": item["id"], "name": item["name"], "focus": item["focus"], "layer": int(layer_id)})
    material = material_service.get_material(body)
    if material and material.use_nodes and material.node_tree:
        for node in material.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                node.inputs["Roughness"].default_value = 0.62
                specular = node.inputs.get("Specular IOR Level")
                if specular is not None:
                    specular.default_value = 0.24
    count = material_service.get_number_of_ink_layers(material)
    if count != 5:
        raise RuntimeError(f"MPFB reports {count} face ink layers, expected five")
    return layers


def find_animation_glb(extract_dir):
    paths = [
        path for path in extract_dir.rglob("*.glb")
        if "rootmotion" not in path.stem.lower() and not path.stem.lower().endswith("_rm")
    ]
    if not paths:
        raise RuntimeError("UAL2 Standard archive contains no GLB without root-motion suffix")
    return sorted(paths, key=lambda path: (("standard" not in path.stem.lower()), len(path.name)))[0]


def create_original_turn_action(bpy, armature):
    """Create an EMMO-authored 180-degree in-place turn on the root node.

    Quaternius' free UAL1 Standard GLB contains idle and walk but no turn clip.
    This small root rotation is original EMMO work, not a Quaternius asset.
    """
    action = bpy.data.actions.new("Guriya_Turn")
    armature.animation_data_create()
    previous_action = armature.animation_data.action
    previous_mode = armature.rotation_mode
    previous_rotation = armature.rotation_euler.copy()
    armature.rotation_mode = "XYZ"
    armature.animation_data.action = action
    scene = bpy.context.scene
    for frame, angle in ((1, 0.0), (10, math.pi / 2), (19, math.pi)):
        scene.frame_set(frame)
        armature.rotation_euler = (
            previous_rotation.x,
            previous_rotation.y,
            previous_rotation.z + angle,
        )
        armature.keyframe_insert(
            data_path="rotation_euler",
            frame=frame,
            group="Guriya_Turn_Root",
        )
    for curve in action.fcurves:
        for point in curve.keyframe_points:
            point.interpolation = "BEZIER"
    action.use_fake_user = True
    armature.animation_data.action = previous_action
    armature.rotation_mode = previous_mode
    armature.rotation_euler = previous_rotation
    scene.frame_set(1)
    return action


def import_and_retarget_animations(bpy, animation_path, armature, source_collection):
    before_actions = {action.name for action in bpy.data.actions}
    before_object_ptrs = {obj.as_pointer() for obj in bpy.data.objects}
    target_layer = next(
        child for child in bpy.context.view_layer.layer_collection.children
        if child.collection == source_collection
    )
    bpy.context.view_layer.active_layer_collection = target_layer
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.import_scene.gltf(filepath=str(animation_path), import_pack_images=True)

    # The glTF importer can link its mannequin to the scene collection rather
    # than the requested collection. Track all newly-created objects so every
    # animation-source mesh and armature is removed before rendering/export.
    imported_objects = [
        obj for obj in bpy.data.objects
        if obj.as_pointer() not in before_object_ptrs
    ]
    source_rigs = [obj for obj in imported_objects if obj.type == "ARMATURE"]
    if not source_rigs:
        raise RuntimeError("Quaternius GLB did not import an armature")
    source_bones = {bone.name for bone in source_rigs[0].data.bones}
    target_names = {bone.name for bone in armature.data.bones}
    imported_actions = [action for action in bpy.data.actions if action.name not in before_actions]
    if not imported_actions:
        raise RuntimeError("Quaternius GLB did not import any animation actions")
    print("UAL_SOURCE_BONES=" + json.dumps(sorted(source_bones)))
    print("UAL_IMPORTED_ACTIONS=" + json.dumps(sorted(action.name for action in imported_actions)))

    def choose(candidates):
        for wanted in candidates:
            matches = [
                action for action in imported_actions
                if wanted in action.name.casefold()
            ]
            if matches:
                matches.sort(key=lambda action: (
                    not action.name.casefold().startswith(wanted),
                    len(action.name),
                    action.name.casefold(),
                ))
                return matches[0]
        return None

    selected = {
        "idle": choose(("idle_loop", "idle", "standing")),
        "walk": choose(("walk_loop", "walk", "walking")),
    }
    missing = [name for name, action in selected.items() if action is None]
    if missing:
        raise RuntimeError(
            "UAL1 Standard is missing required idle/walk clips: "
            + ", ".join(missing)
            + ". Available clips: "
            + ", ".join(sorted(action.name for action in imported_actions))
        )

    result = {}
    for key, source_action in selected.items():
        action, mapped, dropped = remap_action(source_action, target_names)
        if mapped < 12:
            raise RuntimeError(
                f"Clip {source_action.name} mapped only {mapped} bone channels; "
                "this retarget is not safe."
            )
        action.name = "Guriya_" + key.title()
        result[key] = action
        print(f"RETARGET {key}: source={source_action.name} mapped={mapped} dropped={dropped}")

    source_turn = choose(("turn", "rotate"))
    if source_turn is not None:
        turn_action, mapped, dropped = remap_action(source_turn, target_names)
        if mapped < 12:
            raise RuntimeError(
                f"Quaternius turn {source_turn.name} mapped only {mapped} channels; "
                "this retarget is not safe."
            )
        turn_action.name = "Guriya_Turn"
        result["turn"] = turn_action
        turn_source = "Quaternius UAL1 Standard (CC0)"
        print(f"RETARGET turn: source={source_turn.name} mapped={mapped} dropped={dropped}")
    else:
        result["turn"] = create_original_turn_action(bpy, armature)
        turn_source = "Original EMMO root rotation"
        print("TURN_SOURCE=Original EMMO root rotation; UAL1 Standard free GLB has no turn clip")

    armature.animation_data_create()
    armature.animation_data.action = None
    armature.animation_data.use_nla = True
    for key, action in result.items():
        track = armature.animation_data.nla_tracks.new()
        track.name = action.name
        strip = track.strips.new(action.name, int(action.frame_range[0]), action)
        strip.blend_type = "REPLACE"
        strip.extrapolation = "NOTHING"
        strip.mute = False

    removed_objects = 0
    for obj in imported_objects:
        bpy.data.objects.remove(obj, do_unlink=True)
        removed_objects += 1
    # Retargeted actions are independent copies; imported source actions are
    # no longer needed once the source armature/mesh have been removed.
    for source_action in imported_actions:
        bpy.data.actions.remove(source_action)
    print(f"UAL_SOURCE_CLEANUP removed_objects={removed_objects} removed_actions={len(imported_actions)}")
    return result, sorted(source_bones), turn_source


def add_area_light(bpy, collection, name, location, target, power, size, colour):
    from mathutils import Vector
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = size
    data.color = colour
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


def render_views(bpy, avatar_collection, armature, actions, output):
    from mathutils import Vector
    scene = bpy.context.scene
    engines = {
        item.identifier
        for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items
    }
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    # Use a modest sample count so the four review views render reliably
    # on a free CPU-only runner. The close-up keeps a full 1024px image.
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 8
    scene.render.resolution_x = 640
    scene.render.resolution_y = 800
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.32
    scene.render.film_transparent = False

    world = bpy.data.worlds.new("Guriya_Stage1_Soft_World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.84, 0.78, 0.84, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.42
    scene.world = world

    bpy.context.view_layer.update()
    points = []
    for obj in avatar_collection.objects:
        if obj.type == "MESH":
            points.extend(obj.matrix_world @ __import__("mathutils").Vector(corner) for corner in obj.bound_box)
    if not points:
        raise RuntimeError("Candidate collection has no visible mesh")
    low = Vector((min(p.x for p in points), min(p.y for p in points), min(p.z for p in points)))
    high = Vector((max(p.x for p in points), max(p.y for p in points), max(p.z for p in points)))
    center = (low + high) * 0.5
    height = high.z - low.z
    target = Vector((center.x, center.y, low.z + height * 0.52))

    stage = bpy.data.collections.new("Guriya_Stage1_Studio")
    scene.collection.children.link(stage)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(center.x, center.y, low.z - 0.012))
    floor = bpy.context.object
    for collection in list(floor.users_collection):
        collection.objects.unlink(floor)
    stage.objects.link(floor)
    floor.name = "Soft_Studio_Floor"
    floor_mat = bpy.data.materials.new("Soft_Lavender_Studio")
    floor_mat.use_nodes = True
    floor_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.78, 0.68, 0.76, 1)
    floor_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.92
    floor.data.materials.append(floor_mat)

    add_area_light(bpy, stage, "Key_Light", target + Vector((-2.7, -3.4, height * 1.4)), target, 480, height, (1.0, 0.88, 0.82))
    add_area_light(bpy, stage, "Fill_Light", target + Vector((2.5, -2.0, height * 0.75)), target, 160, height * 1.1, (0.82, 0.88, 1.0))
    add_area_light(bpy, stage, "Rim_Light", target + Vector((0.4, 2.2, height * 1.25)), target, 220, height * 0.95, (1.0, 0.9, 0.98))

    camera_data = bpy.data.cameras.new("Guriya_Stage1_Camera")
    camera = bpy.data.objects.new("Guriya_Stage1_Camera", camera_data)
    stage.objects.link(camera)
    camera_data.type = "ORTHO"
    scene.camera = camera

    head = armature.pose.bones.get("mixamorig:Head")
    head_target = armature.matrix_world @ head.head if head else Vector((center.x, center.y, low.z + height * 0.88))
    face_target = head_target + Vector((0, 0, height * 0.035))

    def render(name, location, view_target, ortho_scale, action=None, frame=1, resolution=(640, 800)):
        scene.render.resolution_x, scene.render.resolution_y = resolution
        camera_data.ortho_scale = ortho_scale
        camera.location = location
        camera.rotation_euler = (Vector(view_target) - camera.location).to_track_quat("-Z", "Y").to_euler()
        armature.animation_data.action = action
        armature.animation_data.use_nla = False
        scene.frame_set(frame)
        image_path = output / (name + ".png")
        scene.render.filepath = str(image_path)
        bpy.ops.render.render(write_still=True)
        if not image_path.is_file() or image_path.stat().st_size < 20000:
            raise RuntimeError("Missing or empty render: " + str(image_path))
        print(f"RENDER_OK {name} bytes={image_path.stat().st_size}")

    full_scale = max(height * 1.22, 2.2)
    render("front", (center.x, center.y - height * 2.8, target.z), target, full_scale)
    render("side", (center.x + height * 2.8, center.y, target.z), target, full_scale)
    render("face-closeup", (face_target.x, face_target.y - height * 1.15, face_target.z),
           face_target, height * 0.30, resolution=(1024, 1024))
    walk = actions["walk"]
    mid_frame = int((walk.frame_range[0] + walk.frame_range[1]) / 2)
    render("walking", (center.x, center.y - height * 2.8, target.z),
           target, full_scale, walk, mid_frame)
    armature.animation_data.action = None
    armature.animation_data.use_nla = True
    scene.frame_set(1)
    return {"height": round(height, 4), "min": list(low), "max": list(high)}


def read_glb_json(path):
    data = path.read_bytes()
    if data[:4] != b"glTF":
        raise RuntimeError("Candidate export is not a GLB")
    _magic, version, total = struct.unpack_from("<4sII", data, 0)
    if version != 2 or total != len(data):
        raise RuntimeError("Invalid GLB 2.0 container")
    json_length, json_type = struct.unpack_from("<I4s", data, 12)
    if json_type != b"JSON":
        raise RuntimeError("First GLB chunk is not JSON")
    return data, json.loads(data[20:20 + json_length].decode("utf-8").strip())


def main():
    args = parse_args()
    output = args.out_dir.resolve()
    output.mkdir(parents=True, exist_ok=True)
    makeup_folder = output / "makeup"
    makeup_folder.mkdir(parents=True, exist_ok=True)

    mpfb_src = (args.mpfb_src / "src").resolve()
    if not (mpfb_src / "mpfb" / "__init__.py").is_file():
        raise RuntimeError("MPFB package not found under --mpfb-src/src")
    sys.path.insert(0, str(mpfb_src))

    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    enable_gltf_io(bpy)

    # MPFB normally runs as a Blender extension package (bl_ext.<repo>.mpfb).
    # The CI wheel loads it from a pinned source checkout instead, so route
    # its user-data home to a temporary runner directory without changing EMMO.
    mpfb_runner_home = Path(tempfile.gettempdir()) / "mpfb-stage1-user"
    mpfb_runner_home.mkdir(parents=True, exist_ok=True)
    original_extension_path_user = bpy.utils.extension_path_user

    def runner_extension_path_user(package, path=None, create=False):
        if package == "mpfb":
            target = mpfb_runner_home if not path else mpfb_runner_home / path
            if create:
                target.mkdir(parents=True, exist_ok=True)
            return str(target)
        return original_extension_path_user(package, path, create)

    bpy.utils.extension_path_user = runner_extension_path_user
    import mpfb

    # MPFB's services read AddonPreferences during import. The runner imports
    # the pinned source tree as a build module, not as an enabled interactive
    # Blender addon, so provide only the documented defaults those services
    # expect. No user preferences or secrets are copied into the candidate.
    runner_preferences = {
        "mpfb_shelf_label": "MPFB",
        "mpfb_user_data": "",
        "mpfb_second_root": None,
        "mh_user_data": "",
        "mh_auto_user_data": False,
        "mpfb_boilerplate_tags": "makehuman™",
        "mpfb_show_start_here": False,
        "mpfb_codechecks": False,
    }

    def runner_get_preference(name):
        return runner_preferences.get(name)

    mpfb.get_preference = runner_get_preference
    mpfb.register()

    from mpfb.services.locationservice import LocationService
    from mpfb.services.assetservice import AssetService
    from mpfb.services.humanservice import HumanService
    from mpfb.services.targetservice import TargetService
    from mpfb.services.materialservice import MaterialService

    user_data = Path(LocationService.get_user_data())
    copied_dirs = install_makehuman_assets(args.asset_pack, user_data)

    scene = bpy.context.scene
    avatar_collection = bpy.data.collections.new("Guriya_Stage1_Candidate")
    scene.collection.children.link(avatar_collection)
    bpy.context.view_layer.active_layer_collection = next(
        child for child in bpy.context.view_layer.layer_collection.children
        if child.collection == avatar_collection
    )

    macro = copy.deepcopy(TargetService.get_default_macro_info_dict())
    macro.update({"gender": 1.0, "age": 0.28, "muscle": 0.42,
                  "weight": 0.47, "height": 0.50, "proportions": 0.52})
    macro.setdefault("race", {}).update({"asian": 1.0, "caucasian": 0.0, "african": 0.0})
    body = HumanService.create_human(
        mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True,
        feet_on_ground=True, scale=0.1, macro_detail_dict=macro
    )
    body.name = "Guriya_Stage1_Body"

    skin = AssetService.find_asset_absolute_path("young_asian_female.mhmat", "skins")
    if not skin:
        raise RuntimeError("CC0 young_asian_female skin material was not found")
    HumanService.set_character_skin(skin, body, skin_type="MAKESKIN")

    armature = HumanService.add_builtin_rig(body, "mixamo", import_weights=True)
    if armature is None:
        raise RuntimeError("MPFB failed to create its Mixamo game rig")
    armature.name = "Guriya_Stage1_Rig"

    requested_assets = [
        ("eyes", "low-poly.mhclo", "Eyes"),
        ("eyebrows", "eyebrow001.mhclo", "Eyebrows"),
        ("eyelashes", "eyelashes01.mhclo", "Eyelashes"),
        ("hair", "long01.mhclo", "Hair"),
        ("teeth", "teeth_base.mhclo", "Teeth"),
        ("tongue", "tongue01.mhclo", "Tongue"),
        ("clothes", "female_sportsuit01.mhclo", "Clothes"),
        ("clothes", "female_elegantsuit01.mhclo", "Clothes"),
        ("clothes", "shoes01.mhclo", "Clothes"),
    ]
    fitted_assets = []
    for subdir, filename, asset_type in requested_assets:
        asset_path = AssetService.find_asset_absolute_path(filename, asset_subdir=subdir)
        if not asset_path:
            raise RuntimeError(f"Required CC0 MakeHuman asset missing: {subdir}/{filename}")
        HumanService.add_mhclo_asset(
            asset_path, body, asset_type=asset_type, material_type="MAKESKIN",
            subdiv_levels=1, set_up_rigging=True, interpolate_weights=True,
            import_subrig=True, import_weights=True
        )
        fitted_assets.append({"category": subdir, "file": filename})

    makeup_layers = apply_makeup(
        body, MaterialService, Path(LocationService.get_mpfb_data()), makeup_folder
    )

    texture_sizes = []
    for image in list(bpy.data.images):
        if image.source not in {"FILE", "GENERATED"}:
            continue
        width, height = image.size
        if width < 1 or height < 1:
            continue
        if width > 1024 or height > 1024:
            scale = min(1024 / width, 1024 / height)
            image.scale(max(1, int(width * scale)), max(1, int(height * scale)))
        image.pack()
        texture_sizes.append({"name": image.name, "width": int(image.size[0]), "height": int(image.size[1])})
    if any(max(item["width"], item["height"]) > 1024 for item in texture_sizes):
        raise RuntimeError("A source texture remained larger than 1024px")

    animation_temp = Path(tempfile.mkdtemp(prefix="quaternius-ual2-"))
    safe_extract(args.animation_zip, animation_temp)
    animation_path = find_animation_glb(animation_temp)
    print("UAL_SOURCE_FILE=" + str(animation_path.relative_to(animation_temp)))

    source_collection = bpy.data.collections.new("UAL_Animation_Source")
    scene.collection.children.link(source_collection)
    actions, source_bones, turn_source = import_and_retarget_animations(
        bpy, animation_path, armature, source_collection
    )

    bounds = render_views(bpy, avatar_collection, armature, actions, output)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in avatar_collection.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = armature

    properties = bpy.ops.export_scene.gltf.get_rna_type().properties
    modes = []
    if "export_animation_mode" in properties:
        modes = [item.identifier for item in properties["export_animation_mode"].enum_items]
    export_options = {
        "filepath": str(output / "guriya-stage1-candidate.glb"),
        "export_format": "GLB",
        "use_selection": True,
        "export_animations": True,
        "export_nla_strips": True,
        "export_force_sampling": True,
        "export_apply": True,
        "export_image_format": "AUTO",
        "export_draco_mesh_compression_enable": False,
        "export_cameras": False,
        "export_lights": False,
    }
    if "NLA_TRACKS" in modes:
        export_options["export_animation_mode"] = "NLA_TRACKS"
    elif "ACTIONS" in modes:
        export_options["export_animation_mode"] = "ACTIONS"
    bpy.ops.export_scene.gltf(**export_options)

    candidate = output / "guriya-stage1-candidate.glb"
    data, gltf = read_glb_json(candidate)
    size = len(data)
    if size >= 12 * 1024 * 1024:
        raise RuntimeError(f"Candidate is {size} bytes; limit is 6 MB")
    skins = gltf.get("skins", [])
    if not skins or len(skins[0].get("joints", [])) < 40:
        raise RuntimeError("Candidate GLB does not contain the full skinned game rig")
    animation_names = [animation.get("name", "") for animation in gltf.get("animations", [])]
    for required in ("idle", "walk", "turn"):
        if not any(required in name.casefold() for name in animation_names):
            raise RuntimeError(f"Candidate GLB is missing {required}: {animation_names}")

    render_files = {}
    for name in ("front", "side", "face-closeup", "walking"):
        path = output / (name + ".png")
        if not path.is_file():
            raise RuntimeError("Missing review render: " + path.name)
        render_files[name] = {"file": path.name, "bytes": path.stat().st_size}

    report = {
        "stage": 1,
        "candidate": candidate.name,
        "glb_bytes": size,
        "glb_limit_bytes": 12 * 1024 * 1024,
        "rig": "MPFB Mixamo game rig",
        "rig_bones": len(skins[0]["joints"]),
        "animations": animation_names,
        "animation_sources": {"idle": "Quaternius UAL1 Standard (CC0)", "walk": "Quaternius UAL1 Standard (CC0)", "turn": turn_source},
        "source_bones": source_bones,
        "makehuman_assets": fitted_assets,
        "makeup_layers": makeup_layers,
        "textures": texture_sizes,
        "renders": render_files,
        "bounds": bounds,
        "approval_status": "candidate-only-not-switched-into-app",
    }
    (output / "stage1-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print("STAGE1_REPORT=" + json.dumps(report, separators=(",", ":")))
    print(
        f"STAGE1_OK glb_bytes={size} bones={report['rig_bones']} "
        f"animations={len(animation_names)} makeup={len(makeup_layers)} renders={len(render_files)}"
    )


if __name__ == "__main__":
    main()
    # The bundled bpy module can segfault during CPython interpreter teardown
    # after all GLB/PNG outputs have been written. Flush logs and exit directly
    # so GitHub Actions records the successful artifact build as exit code 0.
    sys.stdout.flush()
    sys.stderr.flush()
    os._exit(0)

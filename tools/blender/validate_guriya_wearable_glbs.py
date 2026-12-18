#!/usr/bin/env python3
"""Validate Guriya wearable GLBs against the canonical avatar skeleton.

This is a structural release gate, not a substitute for Blender visual review.
It deliberately fails closed when the canonical avatar or required skin data
is absent. Supports binary GLB 2.0 with embedded BIN chunks.
"""
from __future__ import annotations

import argparse
import json
import math
import struct
import sys
from pathlib import Path

COMPONENTS = {
    5121: ("B", 1), 5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)
}


def load_glb(path: Path):
    data = path.read_bytes()
    if len(data) < 20:
        raise ValueError(f"{path}: file too small to be GLB")
    magic, version, total = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2 or total != len(data):
        raise ValueError(f"{path}: invalid GLB 2.0 header/length")
    offset, doc, binary = 12, None, None
    while offset < total:
        length, kind = struct.unpack_from("<I4s", data, offset)
        offset += 8
        chunk = data[offset:offset + length]
        if len(chunk) != length:
            raise ValueError(f"{path}: truncated GLB chunk")
        if kind == b"JSON":
            doc = json.loads(chunk.decode("utf-8"))
        elif kind == b"BIN\\x00":
            binary = chunk
        offset += length
    if doc is None:
        raise ValueError(f"{path}: missing JSON chunk")
    return doc, binary or b""


def node_names_and_parents(doc):
    nodes = doc.get("nodes", [])
    parents = {}
    for parent, node in enumerate(nodes):
        for child in node.get("children", []):
            if child in parents:
                raise ValueError("node has multiple parents")
            parents[child] = parent
    names = []
    for i, node in enumerate(nodes):
        if "name" in node:
            names.append((i, node["name"], nodes[parents[i]].get("name") if i in parents else None))
    return nodes, names


def skeleton_signature(doc):
    nodes, _ = node_names_and_parents(doc)
    skins = doc.get("skins", [])
    if len(skins) != 1:
        raise ValueError(f"expected exactly one skin, found {len(skins)}")
    skin = skins[0]
    joints = skin.get("joints", [])
    if not joints:
        raise ValueError("skin has no joints")
    signature = []
    for index in joints:
        if index >= len(nodes):
            raise ValueError("skin joint index out of range")
        node = nodes[index]
        signature.append((node.get("name", f"#{index}"),
                          nodes[next((p for p, n in enumerate(nodes)
                                      if index in n.get("children", [])), -1)].get("name")
                          if any(index in n.get("children", []) for n in nodes) else None))
    if len({x[0] for x in signature}) != len(signature):
        raise ValueError("duplicate joint names")
    return signature, skin


def accessor_values(doc, binary, accessor_index):
    accessors = doc.get("accessors", [])
    views = doc.get("bufferViews", [])
    if accessor_index >= len(accessors):
        raise ValueError("accessor index out of range")
    acc = accessors[accessor_index]
    if "sparse" in acc:
        raise ValueError("sparse accessors are not supported by this release gate")
    if acc.get("bufferView") is None:
        raise ValueError("accessor has no bufferView")
    view = views[acc["bufferView"]]
    if view.get("buffer", 0) != 0:
        raise ValueError("wearable GLB must use embedded buffer 0")
    ctype = acc["componentType"]
    if ctype not in COMPONENTS:
        raise ValueError(f"unsupported accessor component type {ctype}")
    fmt, size = COMPONENTS[ctype]
    typ = acc["type"]
    width = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}.get(typ)
    if width is None:
        raise ValueError(f"unsupported accessor type {typ}")
    stride = view.get("byteStride", size * width)
    start = view.get("byteOffset", 0) + acc.get("byteOffset", 0)
    values = []
    for row in range(acc["count"]):
        pos = start + row * stride
        chunk = binary[pos:pos + size * width]
        if len(chunk) != size * width:
            raise ValueError("accessor exceeds embedded BIN chunk")
        values.append(struct.unpack("<" + fmt * width, chunk))
    if acc.get("normalized") and ctype != 5126:
        if ctype == 5121:
            scale = 255.0
        elif ctype == 5123:
            scale = 65535.0
        else:
            scale = 4294967295.0
        values = [tuple(v / scale for v in row) for row in values]
    return values


def validate(path: Path, canonical_signature, max_bytes, max_influences, tolerance):
    doc, binary = load_glb(path)
    signature, skin = skeleton_signature(doc)
    if signature != canonical_signature:
        expected = dict(canonical_signature)
        actual = dict(signature)
        missing = sorted(set(expected) - set(actual))
        extra = sorted(set(actual) - set(expected))
        changed = sorted(name for name in set(expected) & set(actual)
                         if expected[name] != actual[name])
        raise ValueError(f"skeleton mismatch; missing={missing}, extra={extra}, parentChanged={changed}")
    if path.stat().st_size > max_bytes:
        raise ValueError(f"file is {path.stat().st_size} bytes; budget is {max_bytes}")
    primitives = [p for m in doc.get("meshes", []) for p in m.get("primitives", [])]
    if not primitives:
        raise ValueError("no mesh primitives")
    vertex_count = 0
    checked = 0
    for primitive in primitives:
        attrs = primitive.get("attributes", {})
        if "JOINTS_0" not in attrs or "WEIGHTS_0" not in attrs:
            raise ValueError("every primitive must contain JOINTS_0 and WEIGHTS_0")
        joints = accessor_values(doc, binary, attrs["JOINTS_0"])
        weights = accessor_values(doc, binary, attrs["WEIGHTS_0"])
        if len(joints) != len(weights):
            raise ValueError("JOINTS_0 / WEIGHTS_0 vertex counts differ")
        vertex_count += len(weights)
        joint_count = len(skin["joints"])
        for jrow, wrow in zip(joints, weights):
            if any(int(j) >= joint_count for j in jrow):
                raise ValueError("vertex references a joint outside the skin")
            if any(not math.isfinite(w) or w < -tolerance for w in wrow):
                raise ValueError("invalid negative/non-finite skin weight")
            active = sum(w > tolerance for w in wrow)
            if active > max_influences:
                raise ValueError(f"vertex has {active} influences; max is {max_influences}")
            total = sum(wrow)
            if abs(total - 1.0) > tolerance:
                raise ValueError(f"vertex weights do not sum to 1 (found {total:.6f})")
            checked += 1
    return {"file": str(path), "bytes": path.stat().st_size,
            "jointCount": len(signature), "meshPrimitives": len(primitives),
            "weightedVerticesChecked": checked, "status": "structural-pass-visual-review-required"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--canonical", required=True, type=Path,
                        help="original Guriya body-only GLB")
    parser.add_argument("--garments", nargs="+", required=True, type=Path)
    parser.add_argument("--max-bytes", type=int, default=4_000_000)
    parser.add_argument("--max-influences", type=int, default=4)
    parser.add_argument("--tolerance", type=float, default=0.02)
    args = parser.parse_args()
    try:
        canonical, _ = load_glb(args.canonical)
        signature, _ = skeleton_signature(canonical)
        reports = [validate(p, signature, args.max_bytes,
                            args.max_influences, args.tolerance)
                   for p in args.garments]
        print(json.dumps({"canonical": str(args.canonical),
                          "canonicalJointCount": len(signature),
                          "garments": reports}, indent=2))
    except Exception as exc:
        print(f"WARDROBE VALIDATION FAILED: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

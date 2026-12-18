#!/usr/bin/env python3
"""Inventory GLB rigs so the canonical Guriya source can be identified safely.

This reports evidence only; it never chooses a canonical avatar automatically.
"""
from __future__ import annotations

import argparse
import json
import struct
from pathlib import Path


def read_glb(path: Path):
    raw = path.read_bytes()
    if len(raw) < 20:
        raise ValueError("too small for GLB")
    magic, version, total = struct.unpack_from("<4sII", raw, 0)
    if magic != b"glTF" or version != 2 or total != len(raw):
        raise ValueError("invalid GLB 2.0 header or total length")
    offset, doc = 12, None
    while offset < total:
        if offset + 8 > total:
            raise ValueError("truncated chunk header")
        length, kind = struct.unpack_from("<I4s", raw, offset)
        offset += 8
        end = offset + length
        if end > total:
            raise ValueError("truncated chunk")
        if kind == b"JSON":
            doc = json.loads(raw[offset:end].decode("utf-8"))
        offset = end
    if doc is None:
        raise ValueError("missing JSON chunk")
    return doc


def inspect(path: Path):
    doc = read_glb(path)
    nodes = doc.get("nodes", [])
    parent = {}
    for p, node in enumerate(nodes):
        for child in node.get("children", []):
            if child in parent:
                raise ValueError(f"node {child} has multiple parents")
            parent[child] = p

    skins = []
    for skin in doc.get("skins", []):
        joints = []
        for index in skin.get("joints", []):
            if not 0 <= index < len(nodes):
                raise ValueError(f"skin joint index {index} out of range")
            node = nodes[index]
            p = parent.get(index)
            joints.append({
                "name": node.get("name", f"node-{index}"),
                "parent": nodes[p].get("name") if p is not None else None
            })
        skins.append({
            "name": skin.get("name"),
            "jointCount": len(joints),
            "skeletonRoot": nodes[skin["skeleton"]].get("name")
                if isinstance(skin.get("skeleton"), int)
                and skin["skeleton"] < len(nodes) else None,
            "joints": joints
        })

    mesh_nodes = [
        {"name": n.get("name"), "mesh": n.get("mesh")}
        for n in nodes if isinstance(n.get("mesh"), int)
    ]
    return {
        "file": str(path),
        "bytes": path.stat().st_size,
        "sceneNodeCount": len(nodes),
        "meshCount": len(doc.get("meshes", [])),
        "meshNodes": mesh_nodes,
        "skinCount": len(skins),
        "skins": skins,
        "animationCount": len(doc.get("animations", [])),
        "animationNames": [a.get("name", f"animation-{i}")
                           for i, a in enumerate(doc.get("animations", []))],
        "extensionsUsed": doc.get("extensionsUsed", []),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", nargs="+", type=Path,
                        help="GLB files or directories to scan recursively")
    parser.add_argument("--output", type=Path,
                        help="optional JSON report path")
    args = parser.parse_args()
    files = []
    for item in args.paths:
        if item.is_dir():
            files.extend(item.rglob("*.glb"))
        elif item.is_file() and item.suffix.lower() == ".glb":
            files.append(item)
    files = sorted(set(p.resolve() for p in files))
    report = {"candidateCount": len(files), "candidates": [], "errors": []}
    for path in files:
        try:
            report["candidates"].append(inspect(path))
        except Exception as exc:
            report["errors"].append({"file": str(path), "error": str(exc)})
    rendered = json.dumps(report, indent=2)
    print(rendered)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(rendered + "\n", encoding="utf-8")
    # A scan with zero candidates is not evidence that a source exists.
    return 0 if files and not report["errors"] else 1


if __name__ == "__main__":
    raise SystemExit(main())

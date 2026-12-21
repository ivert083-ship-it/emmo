#!/usr/bin/env python3
"""Validate a downloaded GLB before it can enter the repository."""
import argparse, hashlib, json, struct
from pathlib import Path

def inspect(path: Path):
    raw = path.read_bytes()
    if len(raw) < 20: raise SystemExit("GLB is too small")
    magic, version, total = struct.unpack_from("<4sII", raw, 0)
    if magic != b"glTF" or version != 2 or total != len(raw): raise SystemExit("Invalid GLB 2.0 header/length")
    offset, doc = 12, None
    while offset < total:
        if offset + 8 > total: raise SystemExit("Truncated GLB chunk header")
        size, kind = struct.unpack_from("<I4s", raw, offset); offset += 8; end = offset + size
        if end > total: raise SystemExit("Truncated GLB chunk")
        if kind == b"JSON": doc = json.loads(raw[offset:end].decode("utf-8").rstrip(" \\0"))
        offset = end
    if not doc: raise SystemExit("Missing GLB JSON chunk")
    nodes, skins = doc.get("nodes", []), doc.get("skins", [])
    animations, meshes = doc.get("animations", []), doc.get("meshes", [])
    joint_counts = [len(s.get("joints", [])) for s in skins]
    if not meshes or not skins or max(joint_counts, default=0) < 60 or not animations:
        raise SystemExit(f"Not an animated rigged GLB: meshes={len(meshes)} skins={len(skins)} joints={joint_counts} animations={len(animations)}")
    return {"file": path.name, "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(), "nodes": len(nodes), "meshes": len(meshes), "skins": len(skins), "jointCounts": joint_counts, "animationCount": len(animations), "animationNames": [a.get("name", f"animation-{i}") for i,a in enumerate(animations)], "materials": len(doc.get("materials", [])), "textures": len(doc.get("textures", [])), "license": "MIT (publisher-declared; retain source/license notice)"}

if __name__ == "__main__":
    p=argparse.ArgumentParser(); p.add_argument("glb",type=Path); p.add_argument("--output",type=Path); a=p.parse_args()
    result=inspect(a.glb); rendered=json.dumps(result,indent=2); print(rendered)
    if a.output: a.output.parent.mkdir(parents=True,exist_ok=True); a.output.write_text(rendered+"\\n",encoding="utf-8")

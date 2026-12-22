#!/usr/bin/env python3
"""Inspect a .glb without any dependencies: skeleton joints (with hierarchy), animations, meshes, materials, bounds.
Usage:  python3 tools/inspect_glb.py path/to/model.glb [--json]
Use this on the real rigged Grab3D file before claiming anything about its bones."""
import json, struct, sys

def load(path):
    data = open(path, "rb").read()
    magic, version, length = struct.unpack("<III", data[:12])
    if magic != 0x46546C67:
        sys.exit("Not a GLB file")
    chunk_len, chunk_type = struct.unpack("<II", data[12:20])
    return json.loads(data[20:20 + chunk_len]), len(data)

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    j, size = load(sys.argv[1])
    nodes, accessors = j["nodes"], j["accessors"]
    parent = {c: i for i, n in enumerate(nodes) for c in n.get("children", [])}
    report = {"file": sys.argv[1], "bytes": size, "generator": j.get("asset", {}).get("generator"), "skins": []}
    for s in j.get("skins", []):
        joints = s["joints"]
        report["skins"].append({
            "jointCount": len(joints),
            "joints": [{"name": nodes[i].get("name"), "parent": nodes[parent[i]].get("name") if i in parent else None,
                        "translation": nodes[i].get("translation"), "rotation": nodes[i].get("rotation"), "scale": nodes[i].get("scale")} for i in joints],
            "hasInverseBindMatrices": "inverseBindMatrices" in s})
    report["animations"] = [{"name": a.get("name"), "channels": len(a["channels"])} for a in j.get("animations", [])]
    tris, bounds = 0, None
    meshes = []
    for m in j.get("meshes", []):
        for p in m["primitives"]:
            if "indices" in p:
                tris += accessors[p["indices"]]["count"] // 3
            pos = accessors[p["attributes"]["POSITION"]]
            if "min" in pos:
                lo, hi = pos["min"], pos["max"]
                bounds = [lo, hi] if bounds is None else [[min(a, b) for a, b in zip(bounds[0], lo)], [max(a, b) for a, b in zip(bounds[1], hi)]]
            meshes.append({"mesh": m.get("name"), "skinned": "JOINTS_0" in p["attributes"], "weights": "WEIGHTS_0" in p["attributes"]})
    report.update(triangles=tris, boundsLocal=bounds, primitives=meshes,
                  materials=[m.get("name") for m in j.get("materials", [])], textures=len(j.get("textures", [])),
                  nodeScales=[{"node": n.get("name"), "scale": n["scale"]} for n in nodes if "scale" in n][:5])
    if "--json" in sys.argv:
        print(json.dumps(report, indent=1)); return
    print(f"{report['file']}  {size/1e6:.2f} MB  tris={tris}  generator={report['generator']}")
    for s in report["skins"]:
        print(f"skin: {s['jointCount']} joints, inverseBindMatrices={s['hasInverseBindMatrices']}")
        for jt in s["joints"]:
            print(f"   {jt['name']:<22} parent={jt['parent']}")
    print("animations:", [a["name"] for a in report["animations"]])
    print("primitives:", meshes)
    print("materials:", report["materials"], "textures:", report["textures"])
    print("local bounds:", bounds)

main()

#!/usr/bin/env python3
"""Fail-closed validation for the Guriya wardrobe manifest and local assets."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REQUIRED_GARMENTS = {"top-straight-kameez", "bottom-shalwar",
                     "bottom-gharara", "bottom-sharara"}
FORBIDDEN_REFERENCE_READY = {"production-ready", "verified", "skinned"}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path,
                        default=Path("public/assets/guriya/wardrobe/manifest.json"))
    parser.add_argument("--repo-root", type=Path, default=Path("."))
    args = parser.parse_args()

    errors: list[str] = []
    try:
        manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"MANIFEST INVALID: {exc}", file=sys.stderr)
        return 1

    pipeline = manifest.get("wardrobePipeline")
    if not isinstance(pipeline, dict):
        errors.append("wardrobePipeline object is missing")
        pipeline = {}

    avatar = pipeline.get("canonicalAvatar", {})
    if avatar.get("status") != "verified" and avatar.get("path") is not None:
        errors.append("canonicalAvatar path must not be populated before verification")

    slots = pipeline.get("wearableSlots", [])
    slot_ids = [item.get("id") for item in slots]
    if len(slot_ids) != len(set(slot_ids)):
        errors.append("duplicate wearable slot IDs")
    missing = REQUIRED_GARMENTS - set(slot_ids)
    if missing:
        errors.append("required garment slots missing: " + ", ".join(sorted(missing)))

    for item in slots:
        if item.get("status") in {"production-ready", "verified"}:
            if not item.get("file") or not item.get("skinned"):
                errors.append(f"{item.get('id')}: ready status requires file and skinned=true")
            if not item.get("skeletonId") or item.get("skeletonId") == "unverified-canonical-guriya-rig":
                errors.append(f"{item.get('id')}: ready status requires verified skeletonId")
            if not item.get("verifiedAnimations"):
                errors.append(f"{item.get('id')}: ready status requires verified animation evidence")

    for item in pipeline.get("referenceAssets", []):
        if item.get("status") in FORBIDDEN_REFERENCE_READY or item.get("rigged") is True:
            errors.append(f"{item.get('id')}: reference-only asset cannot be marked as a rigged wearable")
        if not item.get("source") or not item.get("license"):
            errors.append(f"{item.get('id')}: source and license metadata are required")

    status = pipeline.get("projectStatus", {})
    if status.get("overall") == "blocked-awaiting-original-guriya-source":
        if status.get("finalTarget", {}).get("productionReady") is True:
            errors.append("productionReady cannot be true while canonical source is blocked")

    checked_files = 0
    for item in manifest.get("models", []):
        rel = item.get("file")
        if rel:
            local = args.repo_root / rel.lstrip("/")
            if not local.is_file():
                errors.append(f"catalog file missing: {rel}")
            else:
                checked_files += 1
                actual = local.stat().st_size
                if item.get("sizeBytes") is not None and actual != item["sizeBytes"]:
                    errors.append(f"{rel}: manifest size {item['sizeBytes']} != actual {actual}")

    if errors:
        print("WARDROBE MANIFEST FAILED")
        for error in errors:
            print(" - " + error)
        return 1

    print(json.dumps({
        "status": "manifest-structural-pass",
        "wearableSlots": len(slots),
        "referenceAssets": len(pipeline.get("referenceAssets", [])),
        "existingCatalogFilesChecked": checked_files,
        "canonicalRigStatus": avatar.get("status"),
        "projectStatus": status.get("overall"),
        "note": "This validates metadata and local file presence only, not garment appearance, skin deformation or animation quality."
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

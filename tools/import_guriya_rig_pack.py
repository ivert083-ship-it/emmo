#!/usr/bin/env python3
"""Safely import the reviewed Guriya rig-pack archive into source-only paths."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import stat
import zipfile
from pathlib import Path, PurePosixPath

EXPECTED_FILES = {
    "README_FOR_CHATGPT.md": "docs/archive/GURIYA_RIG_PACK_README.md",
    "reference/guriya-3d-wardrobe.reference.js": "tools/reference/guriya-3d-wardrobe.reference.js",
    "tools/inspect_glb.py": "tools/inspect_glb.py",
    "tools/qa/headless-wardrobe-qa.mjs": "tools/qa/headless-wardrobe-qa.mjs",
    "docs/GURIYA_CANONICAL_RIG.md": "docs/GURIYA_CANONICAL_RIG.md",
}
MAX_FILE_BYTES = 1_000_000
MAX_ARCHIVE_BYTES = 5_000_000


def safe_member_name(name: str) -> str:
    path = PurePosixPath(name)
    if path.is_absolute() or any(part in ("", ".", "..") for part in path.parts):
        raise ValueError(f"Unsafe archive path: {name!r}")
    return path.as_posix()


def extract_archive(archive_path: Path, repo_root: Path, archive_destination: Path | None = None) -> dict:
    archive_path = archive_path.resolve()
    repo_root = repo_root.resolve()
    if not archive_path.is_file():
        raise FileNotFoundError(f"Rig pack archive not found: {archive_path}")
    if archive_path.stat().st_size > MAX_ARCHIVE_BYTES:
        raise ValueError("Rig pack archive exceeds the size limit.")

    extracted = []
    with zipfile.ZipFile(archive_path) as archive:
        files = {}
        for info in archive.infolist():
            name = safe_member_name(info.filename.rstrip("/")) if not info.is_dir() else None
            if info.is_dir():
                continue
            if name not in EXPECTED_FILES:
                raise ValueError(f"Unexpected rig-pack entry: {info.filename!r}")
            if name in files:
                raise ValueError(f"Duplicate rig-pack entry: {name!r}")
            unix_mode = info.external_attr >> 16
            if stat.S_ISLNK(unix_mode):
                raise ValueError(f"Symbolic links are not allowed: {name!r}")
            if info.file_size > MAX_FILE_BYTES:
                raise ValueError(f"Rig-pack entry is too large: {name!r}")
            if info.flag_bits & 0x1:
                raise ValueError(f"Encrypted entries are not allowed: {name!r}")
            files[name] = info
        missing = sorted(set(EXPECTED_FILES) - set(files))
        if missing:
            raise ValueError("Rig pack is missing required entries: " + ", ".join(missing))

        for member, relative_target in EXPECTED_FILES.items():
            target = (repo_root / relative_target).resolve()
            if repo_root not in target.parents:
                raise ValueError(f"Target escaped repository root: {relative_target}")
            if target.exists():
                raise FileExistsError(f"Refusing to overwrite existing file: {relative_target}")
            data = archive.read(files[member])
            if len(data) != files[member].file_size:
                raise ValueError(f"Unexpected extracted size for {member}")
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            extracted.append({
                "archivePath": member,
                "repositoryPath": relative_target,
                "bytes": len(data),
                "sha256": hashlib.sha256(data).hexdigest(),
            })

    destination_text = None
    if archive_destination is not None:
        destination = archive_destination.resolve()
        if repo_root not in destination.parents:
            raise ValueError("Archive destination must remain inside the repository.")
        if destination.exists():
            raise FileExistsError(f"Archive destination already exists: {destination}")
        destination.parent.mkdir(parents=True, exist_ok=True)
        os.replace(archive_path, destination)
        destination_text = destination.relative_to(repo_root).as_posix()

    return {
        "status": "EXTRACTED",
        "archive": archive_path.name,
        "archiveDestination": destination_text,
        "files": extracted,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, default=Path("emmo-rig-pack.zip"))
    parser.add_argument("--repo-root", type=Path, default=Path.cwd())
    parser.add_argument("--archive-destination", type=Path)
    args = parser.parse_args()
    result = extract_archive(args.archive, args.repo_root, args.archive_destination)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

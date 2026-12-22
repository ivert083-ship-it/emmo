#!/usr/bin/env python3
"""Inventory a legacy project ZIP without extracting it or revealing secret values."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import stat
import zipfile
from pathlib import Path, PurePosixPath

MAX_ARCHIVE_BYTES = 20_000_000
MAX_TOTAL_UNCOMPRESSED_BYTES = 150_000_000
MAX_ENTRY_BYTES = 10_000_000
MAX_TEXT_SCAN_BYTES = 2_000_000
TEXT_SUFFIXES = {
    ".cjs", ".css", ".html", ".ini", ".js", ".json", ".md", ".mjs",
    ".py", ".sh", ".toml", ".txt", ".yaml", ".yml",
}
SECRET_PATTERNS = {
    "Google API key": re.compile(rb"AIza[0-9A-Za-z_-]{35}"),
    "Private key header": re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "OpenAI-style key": re.compile(rb"\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b"),
}
ASSIGNMENT_PATTERN = re.compile(rb"(?i)\bGEMINI_API_KEY\s*[:=]\s*['\x22]?([A-Za-z0-9_-]{12,})")
GENERAL_SECRET_REDACTORS = (
    re.compile(rb"AIza[0-9A-Za-z_-]{20,}"),
    re.compile(rb"\bsk-(?:proj-)?[A-Za-z0-9_-]{12,}\b"),
)
PLACEHOLDER_MARKERS = (
    b"example", b"your_", b"your-", b"test", b"dummy", b"placeholder",
    b"replace", b"changeme", b"fake", b"not-a-key", b"sample",
)
SECRET_NAME_PARTS = {
    ".env", ".npmrc", "credentials.json", "secrets.json", "id_rsa", "id_ed25519",
}


def safe_name(raw: str) -> str:
    path = PurePosixPath(raw)
    if path.is_absolute() or any(part in ("", ".", "..") for part in path.parts):
        raise ValueError(f"Unsafe ZIP member path: {raw!r}")
    return path.as_posix()


def redact_line(raw: bytes) -> str:
    value = ASSIGNMENT_PATTERN.sub(lambda m: m.group(0)[:m.start(1) - m.start()] + b"[REDACTED]", raw)
    for pattern in GENERAL_SECRET_REDACTORS:
        value = pattern.sub(b"[REDACTED]", value)
    return value.decode("utf-8", errors="replace")[:280]


def assignment_context(content: bytes, match: re.Match[bytes], name: str) -> dict:
    line_start = content.rfind(b"\n", 0, match.start()) + 1
    line_end = content.find(b"\n", match.end())
    if line_end < 0:
        line_end = len(content)
    line_number = content.count(b"\n", 0, match.start()) + 1
    # Include one neighbouring line on each side, with every recognised key redacted.
    lines = content.splitlines()
    low = max(0, line_number - 2)
    high = min(len(lines), line_number + 1)
    return {
        "path": name,
        "lineNumber": line_number,
        "redactedContext": "\n".join(redact_line(line) for line in lines[low:high])[:700],
    }


def inspect_archive(archive_path: Path, repo_root: Path) -> dict:
    archive_path = archive_path.resolve()
    repo_root = repo_root.resolve()
    if not archive_path.is_file():
        raise FileNotFoundError(archive_path)
    if archive_path.stat().st_size > MAX_ARCHIVE_BYTES:
        raise ValueError("Archive exceeds the configured compressed-size limit.")

    entries = []
    secret_findings = []
    placeholder_assignments = []
    variable_assignments = []
    unsafe_entries = []
    duplicate_names = []
    seen = set()
    total_uncompressed = 0
    source_differences = []

    with zipfile.ZipFile(archive_path) as archive:
        infos = archive.infolist()
        if len(infos) > 20_000:
            raise ValueError("Archive contains too many entries.")

        file_names = []
        for info in infos:
            if info.is_dir():
                continue
            try:
                file_names.append(safe_name(info.filename))
            except ValueError:
                continue

        first_parts = {
            PurePosixPath(name).parts[0]
            for name in file_names
            if PurePosixPath(name).parts
        }
        archive_root = (
            next(iter(first_parts))
            if len(first_parts) == 1
            and all(len(PurePosixPath(name).parts) > 1 for name in file_names)
            else None
        )

        for info in infos:
            if info.is_dir():
                continue
            try:
                name = safe_name(info.filename)
            except ValueError as exc:
                unsafe_entries.append({"entry": info.filename, "reason": str(exc)})
                continue

            if name in seen:
                duplicate_names.append(name)
            seen.add(name)

            mode = info.external_attr >> 16
            if stat.S_ISLNK(mode):
                unsafe_entries.append({"entry": name, "reason": "Symbolic link entry"})
                continue

            total_uncompressed += info.file_size
            if total_uncompressed > MAX_TOTAL_UNCOMPRESSED_BYTES:
                raise ValueError("Archive exceeds the configured total uncompressed-size limit.")

            secret_name = any(
                part.lower() in SECRET_NAME_PARTS
                for part in PurePosixPath(name).parts
            )
            if secret_name and not name.endswith(".env.example"):
                secret_findings.append({"path": name, "match": "Secret-like file name"})

            digest = None
            content = None
            if (
                info.file_size <= MAX_ENTRY_BYTES
                and Path(name).suffix.lower() in TEXT_SUFFIXES
            ):
                content = archive.read(info)
                digest = hashlib.sha256(content).hexdigest()
                if len(content) <= MAX_TEXT_SCAN_BYTES:
                    for label, pattern in SECRET_PATTERNS.items():
                        if pattern.search(content):
                            secret_findings.append({"path": name, "match": label})

                    for match in ASSIGNMENT_PATTERN.finditer(content):
                        raw_value = match.group(1)
                        value = raw_value.lower()
                        context = assignment_context(content, match, name)
                        if any(marker in value for marker in PLACEHOLDER_MARKERS):
                            placeholder_assignments.append({
                                **context,
                                "valueLength": len(value),
                                "classification": "placeholder-like; value withheld",
                            })
                        elif re.fullmatch(rb"[A-Za-z_$][A-Za-z0-9_$]*", raw_value):
                            variable_assignments.append({
                                **context,
                                "valueLength": len(raw_value),
                                "classification": "variable-reference; no inline secret value",
                            })
                        else:
                            secret_findings.append({
                                **context,
                                "match": "Gemini key assignment (redacted)",
                                "valueLength": len(value),
                                "valueFormat": "Google-style" if value.startswith(b"AIza") else "unclassified",
                            })

            logical_name = (
                name[len(archive_root) + 1:]
                if archive_root and name.startswith(archive_root + "/")
                else name
            )
            current = repo_root / logical_name
            comparison = "not in working tree"
            if current.is_file() and info.file_size <= MAX_ENTRY_BYTES:
                archived = content if content is not None else archive.read(info)
                current_bytes = current.read_bytes()
                comparison = (
                    "same"
                    if hashlib.sha256(archived).digest() == hashlib.sha256(current_bytes).digest()
                    else "different"
                )
            elif info.file_size > MAX_ENTRY_BYTES:
                comparison = "skipped: entry exceeds comparison limit"

            entry = {
                "path": name,
                "logicalPath": logical_name,
                "compressedBytes": info.compress_size,
                "uncompressedBytes": info.file_size,
                "crc32": f"{info.CRC:08x}",
                "workingTreeComparison": comparison,
            }
            if digest:
                entry["sha256"] = digest
            entries.append(entry)
            if comparison != "same":
                source_differences.append({"path": logical_name, "status": comparison})

    return {
        "archive": archive_path.name,
        "archiveBytes": archive_path.stat().st_size,
        "entryCount": len(entries),
        "totalUncompressedBytes": total_uncompressed,
        "archiveRoot": archive_root,
        "comparisonSummary": {
            "same": sum(1 for item in entries if item["workingTreeComparison"] == "same"),
            "different": sum(1 for item in entries if item["workingTreeComparison"] == "different"),
            "notInWorkingTree": sum(1 for item in entries if item["workingTreeComparison"] == "not in working tree"),
            "skipped": sum(1 for item in entries if item["workingTreeComparison"].startswith("skipped:")),
        },
        "secretFindings": secret_findings,
        "placeholderAssignments": placeholder_assignments,
        "variableAssignments": variable_assignments,
        "assetCandidates": [
            item["logicalPath"]
            for item in entries
            if Path(item["logicalPath"]).suffix.lower() in {".glb", ".gltf", ".blend", ".fbx", ".obj", ".zip", ".bin"}
        ],
        "unsafeEntries": unsafe_entries,
        "duplicateNames": sorted(set(duplicate_names)),
        "workingTreeDifferences": source_differences,
        "entries": entries,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--repo-root", type=Path, default=Path.cwd())
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    result = inspect_archive(args.archive, args.repo_root)
    payload = json.dumps(result, indent=2) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(payload, encoding="utf-8")
    print(payload, end="")
    return 1 if result["secretFindings"] or result["unsafeEntries"] or result["duplicateNames"] else 0


if __name__ == "__main__":
    raise SystemExit(main())

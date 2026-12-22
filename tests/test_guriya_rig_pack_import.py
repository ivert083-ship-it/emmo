import json
import tempfile
import unittest
import zipfile
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tools.import_guriya_rig_pack import EXPECTED_FILES, extract_archive


class RigPackImportTests(unittest.TestCase):
    def make_archive(self, root: Path, entries=None) -> Path:
        archive_path = root / "emmo-rig-pack.zip"
        entries = entries or {name: ("fixture:" + name).encode() for name in EXPECTED_FILES}
        with zipfile.ZipFile(archive_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for name, data in entries.items():
                archive.writestr(name, data)
        return archive_path

    def test_import_extracts_only_expected_files_to_source_paths(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            archive_path = self.make_archive(root)
            destination = root / "source-assets/guriya/rig-pack/emmo-rig-pack.zip"
            result = extract_archive(archive_path, root, destination)
            self.assertEqual(result["status"], "EXTRACTED")
            self.assertEqual(len(result["files"]), len(EXPECTED_FILES))
            self.assertTrue(destination.is_file())
            self.assertFalse(archive_path.exists())
            for source, target in EXPECTED_FILES.items():
                self.assertEqual((root / target).read_bytes(), ("fixture:" + source).encode())

    def test_import_rejects_unexpected_files(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            entries = {name: b"allowed" for name in EXPECTED_FILES}
            entries[".env"] = b"must-not-be-imported"
            archive_path = self.make_archive(root, entries)
            with self.assertRaisesRegex(ValueError, "Unexpected rig-pack entry"):
                extract_archive(archive_path, root)

    def test_import_rejects_path_traversal(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            entries = {name: b"allowed" for name in EXPECTED_FILES}
            entries["../outside.txt"] = b"outside"
            archive_path = self.make_archive(root, entries)
            with self.assertRaisesRegex(ValueError, "Unsafe archive path"):
                extract_archive(archive_path, root)

    def test_import_never_overwrites_existing_files(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            archive_path = self.make_archive(root)
            target = root / "docs/GURIYA_CANONICAL_RIG.md"
            target.parent.mkdir(parents=True)
            target.write_text("existing", encoding="utf-8")
            with self.assertRaisesRegex(FileExistsError, "Refusing to overwrite"):
                extract_archive(archive_path, root)


if __name__ == "__main__":
    unittest.main()

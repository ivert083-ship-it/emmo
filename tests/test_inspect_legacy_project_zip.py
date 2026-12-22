import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tools.inspect_legacy_project_zip import inspect_archive


class LegacyProjectZipInspectionTests(unittest.TestCase):
    def write_zip(self, root: Path, entries: dict[str, bytes]) -> Path:
        path = root / "legacy.zip"
        with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for name, data in entries.items():
                archive.writestr(name, data)
        return path

    def test_reports_inventory_and_compares_to_working_tree(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "README.md").write_text("same", encoding="utf-8")
            archive = self.write_zip(root, {"README.md": b"same", "public/app.js": b"old"})
            result = inspect_archive(archive, root)
            self.assertEqual(result["entryCount"], 2)
            self.assertEqual(result["secretFindings"], [])
            self.assertEqual(result["workingTreeDifferences"], [
                {"path": "public/app.js", "status": "not in working tree"}
            ])
            self.assertEqual(
                next(x for x in result["entries"] if x["path"] == "README.md")["workingTreeComparison"],
                "same",
            )

    def test_detects_secret_values_without_returning_them(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            secret = b"GEMINI_API_KEY=AIza" + b"A" * 35
            archive = self.write_zip(root, {"config.js": secret})
            result = inspect_archive(archive, root)
            self.assertTrue(result["secretFindings"])
            self.assertNotIn("AIza", json_dumps(result))

    def test_detects_secret_file_names(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            archive = self.write_zip(root, {".env": b"GEMINI_API_KEY=placeholder"})
            result = inspect_archive(archive, root)
            self.assertEqual(result["secretFindings"][0]["match"], "Secret-like file name")

    def test_rejects_path_traversal(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            archive = self.write_zip(root, {"../outside.txt": b"no"})
            result = inspect_archive(archive, root)
            self.assertEqual(len(result["unsafeEntries"]), 1)


def json_dumps(value):
    import json
    return json.dumps(value)


if __name__ == "__main__":
    unittest.main()

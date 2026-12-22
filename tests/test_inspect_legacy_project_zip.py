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
            archive = self.write_zip(root, {"README.md": b"same", "public/app.js": b"old", "public/models/avatar.glb": b"model"})
            result = inspect_archive(archive, root)
            self.assertEqual(result["entryCount"], 3)
            self.assertEqual(result["assetCandidates"], ["public/models/avatar.glb"])
            self.assertEqual(result["secretFindings"], [])
            self.assertEqual(result["workingTreeDifferences"], [
                {"path": "public/app.js", "status": "not in working tree"},
                {"path": "public/models/avatar.glb", "status": "not in working tree"},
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
            finding = next(x for x in result["secretFindings"] if x["match"] == "Google API key")
            self.assertEqual(finding["path"], "config.js")
            self.assertNotIn("AIza", json_dumps(result))

    def test_detects_secret_file_names(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            archive = self.write_zip(root, {".env": b"GEMINI_API_KEY=placeholder"})
            result = inspect_archive(archive, root)
            self.assertEqual(result["secretFindings"][0]["match"], "Secret-like file name")

    def test_classifies_placeholder_gemini_assignment_without_leaking_value(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            value = b"GEMINI_API_KEY=YOUR_DEVELOPMENT_KEY_CHANGE_ME"
            archive = self.write_zip(root, {"tests/functions.test.mjs": value})
            result = inspect_archive(archive, root)
            self.assertEqual(result["secretFindings"], [])
            self.assertEqual(len(result["placeholderAssignments"]), 1)
            self.assertEqual(
                result["placeholderAssignments"][0]["classification"],
                "placeholder-like; value withheld",
            )
            self.assertNotIn("YOUR_DEVELOPMENT_KEY", json_dumps(result))

    def test_flags_unclassified_gemini_assignment_without_returning_value(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            value = b"GEMINI_API_KEY=unclassified-value-123456789"
            archive = self.write_zip(root, {"config.js": value})
            result = inspect_archive(archive, root)
            self.assertEqual(len(result["secretFindings"]), 1)
            self.assertEqual(result["secretFindings"][0]["match"], "Gemini key assignment (redacted)")
            self.assertNotIn("unclassifiedvalue", json_dumps(result))
            self.assertIn("[REDACTED]", result["secretFindings"][0]["redactedContext"])


    def test_strips_single_project_root_for_working_tree_comparison(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "README.md").write_text("same", encoding="utf-8")
            archive = self.write_zip(root, {"emmo/README.md": b"same"})
            result = inspect_archive(archive, root)
            self.assertEqual(result["archiveRoot"], "emmo")
            self.assertEqual(result["comparisonSummary"]["same"], 1)
            self.assertEqual(result["entries"][0]["logicalPath"], "README.md")
            self.assertEqual(result["entries"][0]["workingTreeComparison"], "same")


    def test_classifies_variable_reference_as_non_secret(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            archive = self.write_zip(root, {
                "tests/functions.test.mjs": b"process.env.GEMINI_API_KEY = originalPrimary;"
            })
            result = inspect_archive(archive, root)
            self.assertEqual(result["secretFindings"], [])
            self.assertEqual(len(result["variableAssignments"]), 1)
            self.assertEqual(
                result["variableAssignments"][0]["classification"],
                "variable-reference; no inline secret value",
            )
            self.assertIn("[REDACTED]", result["variableAssignments"][0]["redactedContext"])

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

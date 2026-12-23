import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest
import zipfile
from jsonschema import ValidationError

SPEC = importlib.util.spec_from_file_location("package", Path(__file__).resolve().parents[1] / "scripts/package.py")
package = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(package)


class PackageTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.plugin = Path(self.temp.name) / "prompt-advisor"
        shutil.copytree(package.PLUGIN, self.plugin)

    def test_archive_matches_source_and_is_reproducible(self):
        archive = package.build(self.plugin, Path(self.temp.name) / "dist")
        original = archive.read_bytes()
        self.assertEqual(package.inspect_archive(archive, self.plugin), 6)
        self.assertEqual(package.build(self.plugin, archive.parent).read_bytes(), original)

    def test_unexpected_secret_file_is_rejected(self):
        (self.plugin / ".env").write_text("FAKE_TEST_VALUE=example\n")
        with self.assertRaisesRegex(ValueError, "package files"):
            package.build(self.plugin, Path(self.temp.name) / "dist")

    def test_symlink_is_rejected(self):
        reference = self.plugin / "skills/prompt-advisor/references/rubric.md"
        reference.unlink()
        reference.symlink_to("/etc/hosts")
        with self.assertRaisesRegex(ValueError, "Symlinks"):
            package.validate(self.plugin)

    def test_reference_cannot_escape_package(self):
        path = self.plugin / package.SKILL
        path.write_text(path.read_text() + "\n[bad](../../../../README.md)\n")
        with self.assertRaisesRegex(ValueError, "escaping reference"):
            package.validate(self.plugin)

    def test_manifest_rejects_legacy_top_level_fields(self):
        path = self.plugin / "plugin.json"
        manifest = json.loads(path.read_text())
        manifest["skills"] = "./skills/"
        path.write_text(json.dumps(manifest))
        with self.assertRaises(ValidationError):
            package.validate(self.plugin)

    def test_policy_rejects_string_false(self):
        path = self.plugin / package.AGENT
        path.write_text(path.read_text().replace(": false", ': "false"'))
        with self.assertRaisesRegex(ValueError, "YAML false"):
            package.validate(self.plugin)

    def test_archive_with_extra_file_is_rejected(self):
        archive = package.build(self.plugin, Path(self.temp.name) / "dist")
        with zipfile.ZipFile(archive, "a") as bundle:
            bundle.writestr("prompt-advisor/../../unexpected.txt", "example")
        with self.assertRaisesRegex(ValueError, "ZIP inventory"):
            package.inspect_archive(archive, self.plugin)


if __name__ == "__main__":
    unittest.main()

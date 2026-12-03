import json
import tempfile
import unittest
from pathlib import Path

from ui_release import get_ui_entry, publish_ui_release, select_ui_release, write_ui_manifests


class UiReleaseTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.site = Path(self.tmp.name) / "cit"
        self.artifact = Path(self.tmp.name) / "artifact"
        self.source = self.artifact / "lib-ui-remote"
        self.ui = self.site / "remotes" / "lib-ui"
        self.v1 = "a" * 40 + "-101-1"
        self.v2 = "b" * 40 + "-102-1"
        for name in ("mfe1", "mfe2"):
            remote = self.site / "remotes" / name
            remote.mkdir(parents=True)
            (remote / "main.js").write_text(name)
        self.ui.mkdir(parents=True)
        (self.ui / "remoteEntry.json").write_text("{}")
        (self.ui / "Button-LEGACY.js").write_text("legacy")

    def build(self, filename):
        self.source.mkdir(parents=True, exist_ok=True)
        for path in self.source.iterdir():
            path.unlink()
        (self.source / "remoteEntry.json").write_text(json.dumps({"file": filename}))
        (self.source / filename).write_text(filename)

    def test_upgrade_and_rollback_preserve_previous_assets(self):
        self.build("Button-OLD.js")
        entry1 = publish_ui_release(self.site, self.artifact, self.v1)
        write_ui_manifests(self.site, entry1)
        self.build("Button-NEW.js")
        entry2 = publish_ui_release(self.site, self.artifact, self.v2)
        write_ui_manifests(self.site, entry2)
        self.assertEqual(get_ui_entry(self.site), entry2)
        self.assertTrue((self.ui / "Button-LEGACY.js").is_file())
        self.assertTrue((self.ui / "releases" / self.v1 / "Button-OLD.js").is_file())
        self.assertTrue((self.ui / "releases" / self.v2 / "Button-NEW.js").is_file())
        write_ui_manifests(self.site, select_ui_release(self.site, self.v1))
        self.assertEqual(get_ui_entry(self.site), entry1)
        self.assertTrue((self.ui / "releases" / self.v2 / "Button-NEW.js").is_file())
        self.assertEqual(json.loads((self.site / "ui-federation.manifest.json").read_text())["lib-ui"],
                         "./remotes/lib-ui/" + entry1)
        for name in ("mfe1", "mfe2"):
            remote = self.site / "remotes" / name
            self.assertEqual((remote / "main.js").read_text(), name)
            self.assertEqual(json.loads((remote / "ui-federation.manifest.json").read_text())["lib-ui"],
                             "../lib-ui/" + entry1)

    def test_non_ui_deployment_preserves_active_release(self):
        self.assertEqual(publish_ui_release(self.site, self.artifact, self.v1), "remoteEntry.json")
        self.build("Button-OLD.js")
        entry = publish_ui_release(self.site, self.artifact, self.v1)
        self.assertEqual(publish_ui_release(self.site, self.artifact / "absent", self.v2), entry)

    def test_first_deploy_without_legacy_files(self):
        import shutil
        shutil.rmtree(self.ui)
        self.build("Button-FIRST.js")
        entry = publish_ui_release(self.site, self.artifact, self.v1)
        self.assertEqual(get_ui_entry(self.site), entry)

    def test_reject_invalid_missing_or_overwritten_release(self):
        self.build("Button-OLD.js")
        entry = publish_ui_release(self.site, self.artifact, self.v1)
        with self.assertRaises(ValueError):
            select_ui_release(self.site, "../remoteEntry.json")
        with self.assertRaises(RuntimeError):
            select_ui_release(self.site, self.v2)
        with self.assertRaises(RuntimeError):
            publish_ui_release(self.site, self.artifact, self.v1)
        self.assertEqual(get_ui_entry(self.site), entry)


if __name__ == "__main__":
    unittest.main()

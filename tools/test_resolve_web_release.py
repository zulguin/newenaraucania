import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from resolve_web_release import merge, select_asset

class Patches(unittest.TestCase):
    def test_selection(self):
        tag="v317.18.72"
        self.assertEqual(select_asset(tag,["Newen_1872_parche.zip"]),"Newen_1872_parche.zip")
        self.assertEqual(select_asset(tag,["Newen_1872_parche.zip","Newen_Survival_1872.zip"]),"Newen_Survival_1872.zip")
        self.assertIsNone(select_asset(tag,["Newen_1871_parche.zip"]))
    def test_merge(self):
        with tempfile.TemporaryDirectory() as d:
            b,p,o=(Path(d)/n for n in ("b.zip","p.zip","o.zip"))
            with zipfile.ZipFile(b,"w") as z:
                z.writestr("index.html","old")
                z.writestr("assets/keep.js","keep")
                z.writestr("assets/change.js","old")
            with zipfile.ZipFile(p,"w") as z:
                z.writestr("index.html","new")
                z.writestr("assets/change.js","new")
                z.writestr("version.json",'{"version":"v317.18.72"}')
            with self.assertRaises(ValueError):
                merge(b,p,o,"v317.18.73")
            merge(b,p,o,"v317.18.72")
            with zipfile.ZipFile(o) as z:
                self.assertEqual(z.read("assets/keep.js"),b"keep")
                self.assertEqual(z.read("assets/change.js"),b"new")
                self.assertEqual(z.read("index.html"),b"new")
                self.assertEqual(len(z.namelist()),4)
                self.assertIsNone(z.testzip())

class NativeCanvas(unittest.TestCase):
    def test_full_canvas_replaces_old_tree_without_changing_the_entry_point(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            version = "317.18.374"
            tag = "v" + version
            with zipfile.ZipFile(root / "base.zip", "w") as z:
                for name, data in {
                    "package.json": json.dumps({"main": "main.cjs", "build": {"files": ["web/**/*"]}}),
                    "main.cjs": "/* web/index.html */",
                    "capacitor.config.json": json.dumps({"appId": "cl.zulguin.newenaraucania", "webDir": "web"}),
                    "web/index.html": "classic",
                    "web/game/index.html": "classic nested",
                    "web/game/assets/old.webp": "obsolete",
                }.items():
                    z.writestr(name, data)
            payload = {
                "index.html": f'<script src="nuevo-aviso-android.js" data-version="{version}"></script>',
                "version.json": json.dumps({"version": tag}),
                "motor-host.js": "",
                "falso3d-render.js": "",
                "terreno-falso3d.js": "",
                "nuevo-aviso-android.js": "",
                "newen-media/keep.webp": "new",
            }
            with zipfile.ZipFile(root / "new.zip", "w") as z:
                for name, data in payload.items():
                    z.writestr(name, data)
            subprocess.run(
                [sys.executable, str(Path(__file__).with_name("prepare_v317.py").resolve()), "base.zip", "new.zip", tag],
                cwd=root, check=True, capture_output=True, text=True,
            )
            project = root / "project"
            self.assertFalse((project / "web/game").exists())
            self.assertEqual({p.relative_to(project / "web").as_posix() for p in (project / "web").rglob("*") if p.is_file()}, set(payload))
            self.assertEqual(json.loads((project / "capacitor.config.json").read_text())["webDir"], "web")
            self.assertEqual((project / "main.cjs").read_text(), "/* web/index.html */")


if __name__ == "__main__":
    unittest.main()

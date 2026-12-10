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

if __name__ == "__main__":
    unittest.main()

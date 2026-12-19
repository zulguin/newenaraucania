"""Prepare the official static website and the published browser game."""
import argparse
import json
import re
import shutil
import stat
import zipfile
from pathlib import Path, PurePosixPath

p = argparse.ArgumentParser()
p.add_argument("archive")
p.add_argument("tag")
p.add_argument("output")
a = p.parse_args()
if not re.fullmatch(r"v\d+\.\d+\.\d+", a.tag):
    raise SystemExit("Invalid release version")
out = Path(a.output)
if out.exists():
    raise SystemExit("Output must not exist")
# Publish only resources used by the current site. Keep source archives in Git
# for historical deployments; do not remove files from the game archive.
modern = tuple(map(int, a.tag[1:].split("."))) >= (317, 18, 288)
unused = {"gallery", "gallery-v3174", "gallery-v31718", "gallery-hd",
          "media", "newen-galeria-hd.js"} if modern else set()
def ignore_legacy(folder, names):
    if Path(folder).resolve() == Path("docs").resolve():
        return unused.intersection(names)
    return set()
if modern:
    omitted = []
    for name in unused:
        path = Path("docs") / name
        if path.is_file():
            omitted.append(path)
        elif path.is_dir():
            omitted.extend(x for x in path.rglob("*") if x.is_file())
    print("Omitted legacy promotional files:", len(omitted), "files,", sum(x.stat().st_size for x in omitted), "bytes")
shutil.copytree("docs", out, ignore=ignore_legacy)
# Never publish archived Chalo previews, even if an old import restores them.
for folder in out.glob("gallery*"):
    if not folder.is_dir():
        continue
    for old in folder.glob("bosses-chalo-*.webp"):
        old.unlink()
    mf=folder/"manifest.json"
    if mf.is_file():
        m=json.loads(mf.read_text(encoding="utf-8"))
        m.get("bosses",{}).pop("chalo",None)
        mf.write_text(json.dumps(m,ensure_ascii=False),encoding="utf-8")
game = out / "juego"
game.mkdir()
with zipfile.ZipFile(a.archive) as z:
    files = {}
    total = 0
    for i in z.infolist():
        if i.is_dir():
            continue
        name = PurePosixPath(i.filename)
        if name.is_absolute() or ".." in name.parts or "\\" in i.filename or stat.S_ISLNK(i.external_attr >> 16):
            raise SystemExit("Unsafe path: " + i.filename)
        if str(name) in files:
            raise SystemExit("Duplicate path: " + i.filename)
        files[str(name)] = i
        total += i.file_size
    if total > 850_000_000:
        raise SystemExit("Game too large for GitHub Pages")
    if "index.html" not in files or not any(n.startswith("assets/") for n in files):
        raise SystemExit("Expected a complete web game with index.html and assets/ at the ZIP root")
    if z.testzip() is not None:
        raise SystemExit("Corrupt game ZIP")
    for name, i in files.items():
        target = game / name
        target.parent.mkdir(parents=True, exist_ok=True)
        with z.open(i) as src, target.open("wb") as dest:
            shutil.copyfileobj(src, dest)
# Keep the original runtime and relative asset paths intact. No service worker:
# loading a newer release should not be blocked by old offline assets.
html = game / "index.html"
page = html.read_text(encoding="utf-8")
# For complete reconstructed releases, keep the packaged runtime intact.
# Older releases still receive the legacy compatibility overlays.
keep_runtime = tuple(map(int, a.tag[1:].split("."))) >= (317, 18, 288)
if keep_runtime:
    from html.parser import HTMLParser
    from urllib.parse import urlsplit, unquote
    class ScriptReferences(HTMLParser):
        def __init__(self):
            super().__init__()
            self.paths = []
        def handle_starttag(self, tag, attrs):
            if tag != "script":
                return
            src = dict(attrs).get("src")
            if not src:
                return
            u = urlsplit(src)
            if not u.scheme and not u.netloc:
                self.paths.append(unquote(u.path))
    refs = ScriptReferences()
    refs.feed(page)
    if not refs.paths:
        raise SystemExit("No local runtime scripts found")
    for name in refs.paths:
        target = (game / name).resolve()
        if not target.is_relative_to(game.resolve()) or not target.is_file():
            raise SystemExit("Missing or unsafe runtime script: " + name)
    required = ("newen1865_mounts.js", "newen1867_kyma.js", "newen1868_interface.js")
    for name in required:
        if not (game / "assets" / name).is_file() or not any(Path(src).name == name for src in refs.paths):
            raise SystemExit("Missing integrated runtime: " + name)
    for name in ("newen1867_kyma_human.png", "newen1867_kyma_serpent.png", "newen1867_serpent_shrine.png", "newen1868_interface.css"):
        if not (game / "assets" / name).is_file():
            raise SystemExit("Missing integrated asset: " + name)
    interface_1868 = True
    print("Keeping verified packaged runtime:", len(refs.paths), "local script references")
else:
    mount_fix = Path(__file__).resolve().parent / "newen1865_mounts.js"
    shutil.copy2(mount_fix, game / "assets" / mount_fix.name)
    if mount_fix.name not in page:
        if "</body>" not in page:
            raise SystemExit("Cannot insert mount combat fix: missing body")
        page = page.replace("</body>", '<script src="assets/newen1865_mounts.js?v=1865"></script>\n</body>', 1)
    interface_assets = game / "assets"
    new_interface = ("newen1868_interface.css", "newen1868_interface.js")
    interface_1868 = any((interface_assets / name).is_file() for name in new_interface) or any(name in page for name in new_interface)
    if interface_1868:
        if not all((interface_assets / name).is_file() and name in page for name in new_interface):
            raise SystemExit("Incomplete 18.68 interface: missing CSS, JS or HTML hook")
        if any(name in page for name in ("newen1866_interface.css", "newen1866_interface.js")):
            raise SystemExit("Conflicting 18.66 and 18.68 interface hooks")
        if not (interface_assets / "ui1868").is_dir():
            raise SystemExit("Missing 18.68 illustrated icons")
        for filename in ("newen1866_interface.css", "newen1866_interface.js"):
            (interface_assets / filename).unlink(missing_ok=True)
        print("Keeping the new 18.68 interface; skipping the old 18.66 overlay")
    else:
        for filename in ("newen1866_interface.css", "newen1866_interface.js"):
            shutil.copy2(mount_fix.parent / filename, game / "assets" / filename)
        if "newen1866_interface.css" not in page:
            page = page.replace("</head>", '<link rel="stylesheet" href="assets/newen1866_interface.css?v=1866">\n</head>', 1)
        if "newen1866_interface.js" not in page:
            page = page.replace("</body>", '<script src="assets/newen1866_interface.js?v=1866"></script>\n</body>', 1)
        # Kyma's two animated forms and the Serpent Sanctuary share one standalone module.
    for filename in ("newen1867_kyma.js", "newen1867_kyma_human.png", "newen1867_kyma_serpent.png", "newen1867_serpent_shrine.png"):
        source = mount_fix.parent / filename if filename.endswith(".js") else mount_fix.parent / "runtime" / filename
        shutil.copy2(source, game / "assets" / filename)
    if "newen1867_kyma.js" not in page:
        page = page.replace("</body>", '<script src="assets/newen1867_kyma.js?v=1867"></script>\n</body>', 1)
meta = '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
icon = game / "assets" / "native-icons"
candidates = [icon / "mipmap-xxxhdpi" / "newen_launcher.png", icon / "newen.png"]
for item in candidates:
    if item.is_file():
        shutil.copy2(item, game / "apple-touch-icon.png")
        meta += '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
        break
if "</head>" in page:
    html.write_text(page.replace("</head>", meta + "</head>", 1), encoding="utf-8")
# Apply only to the verified 18.163 release; future releases keep their own runtime.
if a.tag == "v317.18.163":
    from newen_hd_equipment import patch
    patch(game)
    import subprocess
    subprocess.run(["node", "tools/test_hd_equipment.cjs", str(game)], check=True)
version_file = game / "version.json"
version_data = json.loads(version_file.read_text(encoding="utf-8")) if version_file.is_file() else {}
if keep_runtime:
    if version_data.get("version") != a.tag:
        raise SystemExit("Packaged version does not match release tag")
    version_data.update({"platform": "web", "runtime_policy": "preserve-packaged"})
else:
    version_data.update({"version": a.tag, "platform": "web", "mounts_fix": "317.18.65", "interface_fix": "317.18.68" if interface_1868 else "317.18.66", "kyma_update": "317.18.67"})
version_file.write_text(json.dumps(version_data) + "\n", encoding="utf-8")
(out / ".nojekyll").touch()
size = sum(f.stat().st_size for f in out.rglob("*") if f.is_file())
if size > 950_000_000:
    raise SystemExit("Website exceeds safe GitHub Pages size limit")
# Optional 3D preview: stable /juego/ above stays untouched.
if size < 845_000_000:
    from newen_3d_preview import install
    if install(out):
        print("Prueba web 3D 0.5.7 disponible en /prueba-3d/")
print("Website ready:", a.tag, len(files), "game files,", size, "bytes")


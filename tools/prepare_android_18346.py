"""Prepare the native wrappers with the full, resolved web game."""
import argparse
import json
import os
import re
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

def version(tag):
    v = tag.removeprefix("v")
    if not re.fullmatch(r"\d+\.\d+\.\d+", v):
        raise SystemExit("Use a tag such as v317.18.1")
    return v


def apply_android_icons():
    icons = Path("newen-native-icons")
    if not icons.is_dir():
        print("No custom icon pack; keeping existing Android icons")
        return
    res = Path("android/app/src/main/res")
    manifest = Path("android/app/src/main/AndroidManifest.xml")
    if not res.is_dir() or not manifest.is_file():
        raise SystemExit("Android resources unavailable")
    for density in ("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"):
        folder = "mipmap-" + density
        dest = res / folder
        dest.mkdir(parents=True, exist_ok=True)
        for name in ("newen_launcher.png", "newen_launcher_round.png", "newen_launcher_foreground.png"):
            shutil.copy2(icons / folder / name, dest / name)
    values = res / "values"
    values.mkdir(exist_ok=True)
    (values / "newen_icon_colors.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="newen_icon_background">#080E20</color></resources>\n',
        encoding="utf-8")
    adaptive = res / "mipmap-anydpi-v26"
    adaptive.mkdir(exist_ok=True)
    xml = ('<?xml version="1.0" encoding="utf-8"?>\n'
           '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
           '  <background android:drawable="@color/newen_icon_background"/>\n'
           '  <foreground android:drawable="@mipmap/newen_launcher_foreground"/>\n'
           '</adaptive-icon>\n')
    for name in ("newen_launcher.xml", "newen_launcher_round.xml"):
        (adaptive / name).write_text(xml, encoding="utf-8")
    page = manifest.read_text(encoding="utf-8")
    def set_icons(match):
        tag = match.group(0)
        for key, value in (("icon", "@mipmap/newen_launcher"),
                           ("roundIcon", "@mipmap/newen_launcher_round")):
            pattern = r'\bandroid:' + key + r'\s*=\s*["\x27][^"\x27]*["\x27]'
            attr = 'android:' + key + '="' + value + '"'
            if re.search(pattern, tag):
                tag = re.sub(pattern, attr, tag, count=1)
            else:
                tag = tag[:-1] + " " + attr + ">"
        return tag
    page, count = re.subn(r"<application\b[^>]*>", set_icons, page, count=1)
    if count != 1:
        raise SystemExit("Cannot identify Android application icon")
    manifest.write_text(page, encoding="utf-8")
    print("Newen icons installed: Android launcher and adaptive icon")

if sys.argv[1] == "--android":
    v = version(sys.argv[2])
    major, minor, patch = map(int, v.split("."))
    code = major * 1000000 + minor * 1000 + patch
    if minor >= 1000 or patch >= 1000 or code > 2100000000:
        raise SystemExit("Invalid Android versionCode")
    gradle = Path("android/app/build.gradle")
    if not gradle.exists():
        gradle = Path("android/app/build.gradle.kts")
    s = gradle.read_text(encoding="utf-8")
    old = re.search(r"\bversionCode\s*(?:=\s*)?(\d+)", s)
    if not old:
        raise SystemExit("Cannot identify native Android versionCode")
    code = max(code, int(old.group(1)) + 1)
    s = re.sub(r"(\bversionCode\s*(?:=\s*)?)\d+", lambda m: m[1] + str(code), s, count=1)
    s, n = re.subn(r"(\bversionName\s*(?:=\s*)?)[\"'][^\"']*[\"']", lambda m: m[1] + '"' + v + '"', s, count=1)
    if n != 1:
        raise SystemExit("Cannot identify native Android versionName")
    # The workflow restores the persistent keystore after this preparation step.
    # Bind the exact same absolute HOME path, not the SDK's default debug location.
    if "NEWEN_PERSISTENT_DEBUG_SIGNING" not in s:
        s += """
// NEWEN_PERSISTENT_DEBUG_SIGNING
if (System.getenv("GITHUB_ACTIONS") == "true") {
    android.signingConfigs.getByName("debug").storeFile = file(System.getenv("HOME") + "/.android/debug.keystore")
    android.signingConfigs.getByName("debug").storePassword = "android"
    android.signingConfigs.getByName("debug").keyAlias = "androiddebugkey"
    android.signingConfigs.getByName("debug").keyPassword = "android"
    android.buildTypes.getByName("debug").signingConfig = android.signingConfigs.getByName("debug")
    println("Newen: firma debug fijada al keystore persistente")
}
"""
    gradle.write_text(s, encoding="utf-8")
    apply_android_icons()
    print("Android:", v, code)
    sys.exit(0)

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("base")
parser.add_argument("web", help="Full, resolved web-game ZIP (not a delta)")
parser.add_argument("tag")
parser.add_argument("--target", choices=("android", "windows"),
                    default=os.environ.get("TARGET_PLATFORM") or "windows",
                    help="Build target (defaults to TARGET_PLATFORM, then windows)")
args = parser.parse_args()
base, web, tag = args.base, args.web, args.tag
v = version(tag)
project = Path("project")
project.mkdir()
with zipfile.ZipFile(base) as z:
    z.extractall(project)
if not (project / "package.json").is_file():
    raise SystemExit("Base project layout differs from V316 workflow; inspect archive")
stage = Path("updated_web")
android_build = args.target == "android"
if android_build:
    # A full, fresh stage is required; never sweep stale files into the APK.
    stage.mkdir()
with zipfile.ZipFile(web) as z:
    z.extractall(stage)
required = ["index.html", "assets/newen31718_niebla.js", "assets/newen308_cacu.js", "assets/newen323_cinema.js"]
for f in required:
    if not (stage / f).is_file():
        raise SystemExit("Missing required updated web file: " + f)
pkgfile = project / "package.json"
pkg = json.loads(pkgfile.read_text(encoding="utf-8"))
pkg["version"] = v
pkg["repository"] = {"type": "git", "url": "https://github.com/zulguin/newenaraucania.git"}
pkg.setdefault("build", {})["publish"] = [{"provider":"github","owner":"zulguin","repo":"newenaraucania","channel":"latest"}]
# Keep the existing Electron entry and add a native updater for public betas.
tools_dir = Path(__file__).resolve().parent
mount_fix = tools_dir / "newen1865_mounts.js"
mount_html = stage / "index.html"
mount_page = mount_html.read_text(encoding="utf-8")
bundled_mount = stage / "assets" / mount_fix.name
if v == "317.18.355":
    assert mount_fix.name in mount_page and bundled_mount.is_file(), "Missing tested mount module"
    assert "Newen349StarterMountFX" in bundled_mount.read_text(encoding="utf-8"), "Stale mount module"
else:
    shutil.copy2(mount_fix, bundled_mount)
if mount_fix.name not in mount_page:
    if "</body>" not in mount_page:
        raise SystemExit("Cannot insert mount combat fix: missing body")
    mount_html.write_text(mount_page.replace("</body>", '<script src="assets/newen1865_mounts.js?v=1865"></script>\n</body>', 1), encoding="utf-8")
mount_page = mount_html.read_text(encoding="utf-8")
interface_assets = stage / "assets"
new_interface = ("newen1868_interface.css", "newen1868_interface.js")
interface_1868 = any((interface_assets / name).is_file() for name in new_interface) or any(name in mount_page for name in new_interface)
if interface_1868:
    if not all((interface_assets / name).is_file() and name in mount_page for name in new_interface):
        raise SystemExit("Incomplete 18.68 interface: missing CSS, JS or HTML hook")
    if any(name in mount_page for name in ("newen1866_interface.css", "newen1866_interface.js")):
        raise SystemExit("Conflicting 18.66 and 18.68 interface hooks")
    if not (interface_assets / "ui1868").is_dir():
        raise SystemExit("Missing 18.68 illustrated icons")
    for filename in ("newen1866_interface.css", "newen1866_interface.js"):
        (interface_assets / filename).unlink(missing_ok=True)
    print("Keeping the new 18.68 interface; skipping the old 18.66 overlay")
else:
    for filename in ("newen1866_interface.css", "newen1866_interface.js"):
        shutil.copy2(tools_dir / filename, stage / "assets" / filename)
    mount_page = mount_html.read_text(encoding="utf-8")
    if "newen1866_interface.css" not in mount_page:
        mount_page = mount_page.replace("</head>", '<link rel="stylesheet" href="assets/newen1866_interface.css?v=1866">\n</head>', 1)
    if "newen1866_interface.js" not in mount_page:
        mount_page = mount_page.replace("</body>", '<script src="assets/newen1866_interface.js?v=1866"></script>\n</body>', 1)
for filename in ("newen1867_kyma.js", "newen1867_kyma_human.png", "newen1867_kyma_serpent.png", "newen1867_serpent_shrine.png"):
    source = tools_dir / filename if filename.endswith(".js") else tools_dir / "runtime" / filename
    destination = stage / "assets" / filename
    # Preserve the tested full web module in Android. Older complete packages may
    # still lack the runtime/illustration; retain the historical fallback there.
    if not (android_build and destination.is_file() and (not filename.endswith(".js") or filename in mount_page)):
        shutil.copy2(source, destination)
if "newen1867_kyma.js" not in mount_page:
    mount_page = mount_page.replace("</body>", '<script src="assets/newen1867_kyma.js?v=1867"></script>\n</body>', 1)
mount_html.write_text(mount_page, encoding="utf-8")
main = pkg.get("main", "index.js")
if not (project / main).is_file():
    raise SystemExit("Cannot identify original Electron entry: " + main)
(project / "newen-original-main.json").write_text(json.dumps({"main": main}), encoding="utf-8")
shutil.copy2(tools_dir / "newen_windows_updater.cjs", project / "newen_windows_updater.cjs")
pkg["main"] = "newen_windows_updater.cjs"
deps = pkg.setdefault("dependencies", {})
deps.setdefault("electron-updater", "^6.3.9")
core = deps.get("@capacitor/core") or pkg.get("devDependencies", {}).get("@capacitor/core", "")
cap_major = re.search(r"\d+", core)
if cap_major:
    deps.setdefault("@capacitor/browser", "^" + cap_major.group() + ".0.0")
# If the native package restricts its file list, explicitly include the new entry.
files = pkg["build"].get("files")
if isinstance(files, str):
    files = [files]
if isinstance(files, list):
    files += ["newen_windows_updater.cjs", "newen-original-main.json"]
    pkg["build"]["files"] = files

# The icon pack travels in the full web ZIP; the native builder uses the same
# artwork for Windows and Android without needing extra image dependencies.
icons = stage / "assets" / "native-icons"
if icons.is_dir():
    dest = project / "newen-native-icons"
    shutil.copytree(icons, dest, dirs_exist_ok=True)
    if not (dest / "newen.ico").is_file():
        raise SystemExit("Missing Windows icon in native icon pack")
    icon_path = "newen-native-icons/newen.ico"
    pkg["build"].setdefault("win", {})["icon"] = icon_path
    nsis = pkg["build"].setdefault("nsis", {})
    for key in ("installerIcon", "uninstallerIcon", "installerHeaderIcon"):
        nsis[key] = icon_path
    print("Newen icons installed: Windows EXE and NSIS installer")
else:
    print("No custom icon pack; keeping existing Windows icons")

pkgfile.write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf-8")
# Fully qualify and validate before any directory swap. A Capacitor setting
# can never make the prep step replace the project or a native/build tree.
def android_web_dir(project, value):
    reserved = {"android", "ios", "node_modules", "dist", "build", "src",
                "newen-native-icons", "assets"}
    parts = value.split("/") if isinstance(value, str) else ()
    if not parts or any(not re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9_.-]*", part)
                        or part.lower() in reserved for part in parts):
        raise SystemExit("Unsafe Android webDir: " + repr(value))
    p = project.resolve()
    for part in parts:
        p = p / part
        if p.is_symlink():
            raise SystemExit("Symlink in Android webDir: " + str(p))
    # V316 has a launcher at web/index.html and the old game below web/game.
    game = p / "game"
    legacy_game = (not game.is_symlink() and (game / "index.html").is_file()
                   and (game / "assets").is_dir())
    if not p.is_dir() or not (p / "index.html").is_file() or not ((p / "assets").is_dir() or legacy_game):
        raise SystemExit("Expected existing dedicated Capacitor webDir: " + str(p))
    if any((p / name).exists() for name in ("package.json", "capacitor.config.json",
                                           "capacitor.config.ts", "gradlew", ".git")):
        raise SystemExit("Android webDir looks like a project root: " + str(p))
    return p


def finish_web(p):
    # Android uses an update notice and opens the APK in a browser, not silent installation.
    shutil.copy2(tools_dir / "newen_update_notice.js", p / "assets" / "newen_update_notice.js")
    html = p / "index.html"
    page = html.read_text(encoding="utf-8")
    hook = '<script src="assets/newen_update_notice.js" data-version="' + v + '"></script>'
    if "</body>" not in page:
        raise SystemExit("Cannot insert update notice: missing body")
    html.write_text(page.replace("</body>", hook + "\n</body>", 1), encoding="utf-8")
    for f in required:
        if not (p / f).is_file():
            raise SystemExit("Overlay verification failed: " + str(p / f))


d = None
for cfg in project.glob("capacitor.config.*"):
    if cfg.suffix == ".json":
        d = json.loads(cfg.read_text(encoding="utf-8")).get("webDir")
    else:
        m = re.search(r"\bwebDir\s*:\s*[\"']([^\"']+)[\"']", cfg.read_text(encoding="utf-8"))
        d = m[1] if m else None
    if d:
        break
if not d:
    raise SystemExit("Capacitor webDir not found; inspect base configuration")

if android_build:
    destination = android_web_dir(project, d)
    # Capacitor loads index.html at the root. A second old game root must not
    # hitch a ride in the APK, even if passed in a future source archive.
    if any((p.parent / "assets").is_dir() for p in stage.rglob("index.html") if p.parent != stage):
        raise SystemExit("Resolved web ZIP contains a nested game root")
    temporary = Path(tempfile.mkdtemp(prefix=".newen-pack-", dir=destination.parent))
    fresh, previous = temporary / "web", temporary / "previous"
    try:
        shutil.copytree(stage, fresh)
        finish_web(fresh)
        # Promote only the finished, validated tree and retain the old webDir
        # until promotion succeeds. Restrict cleanup to this private temp dir.
        destination.rename(previous)
        try:
            fresh.rename(destination)
        except BaseException:
            try:
                previous.rename(destination)
            except OSError as error:
                raise SystemExit("Android webDir recovery required: " + str(previous)) from error
            raise
    finally:
        # If rollback failed, never erase the only intact original.
        if not previous.exists() or not fresh.exists():
            shutil.rmtree(temporary)
    print("Clean Android webDir:", destination.relative_to(project.resolve()))
else:
    p = (project / d).resolve()
    if not p.is_relative_to(project.resolve()):
        raise SystemExit("Unsafe webDir")
    targets = {p}
    # Preserve the existing Windows/Electron layout and overlay behavior.
    for p in project.rglob("index.html"):
        if not {"node_modules", "android", "dist", ".git"}.intersection(p.relative_to(project).parts) and (p.parent / "assets").is_dir():
            targets.add(p.parent.resolve())
    for p in sorted(targets):
        p.mkdir(parents=True, exist_ok=True)
        shutil.copytree(stage, p, dirs_exist_ok=True)
        finish_web(p)
        print("Updated web game:", p.relative_to(project.resolve()))
print("Native packaging version:", v)

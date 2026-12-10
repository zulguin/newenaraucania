#!/usr/bin/env python3
"""Read-only parity gate for Newen's staged, unpublished native projects."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from PIL import Image

APP_ID = "cl.zulguin.newenaraucania"

def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def check(ok, why):
    if not ok:
        raise ValueError(why)

def audit(source, android, windows, version):
    digest = sha(source)
    assets = android / "android/app/src/main/assets"
    public = assets / "public"
    paths = sorted(p.relative_to(public).as_posix() for p in public.rglob("*") if p.is_file())
    empty_shims = {"cordova.js", "cordova_plugins.js"}
    paths = [name for name in paths if not(name in empty_shims and (public/name).stat().st_size == 0)]
    check(paths == ["index.html", "modo-25d/index.html"], "Android tiene contenidos duplicados o incompletos")
    config = json.loads((assets / "capacitor.config.json").read_text())
    check(config.get("appId") == APP_ID and not config.get("server"), "Identidad u origen Capacitor cambiado")
    check(re.search(r"^317\.18\.[0-9]{3}$", version) is not None, "Versión inesperada")
    gradle = (android / "android/app/build.gradle").read_text()
    major, minor, patch = map(int,version.split("."))
    code = major*1000000+minor*1000+patch
    for pattern in [r'applicationId\s+"'+re.escape(APP_ID)+'"',r'versionName\s+"'+re.escape(version)+'"',r'versionCode\s+'+str(code)+r'\b']:
        check(re.search(pattern,gradle) is not None, "Identidad o versión Gradle divergente")
    for root in (public, windows/"web"):
        check(sha(root/"modo-25d/index.html") == digest, "La compilación no contiene exactamente el juego de referencia")
        check("modo-25d/index.html" in (root/"index.html").read_text(), "El lanzador no abre 2.5D")
        check(sorted(p.relative_to(root).as_posix() for p in root.rglob("*") if p.stat().st_size>1024*1024 and p.is_file()) == ["modo-25d/index.html"], "Hay un segundo juego en el paquete")
    pkg=json.loads((windows/"package.json").read_text())
    check(pkg["version"] == version and pkg["build"]["appId"] == APP_ID, "Identidad o versión Electron divergente")
    check("web/**/*" in pkg["build"]["files"], "Electron no empaquetaría los recursos verificados")
    icon=windows/pkg["build"]["win"]["icon"]
    for role in ("installerIcon","uninstallerIcon"):
        check(windows/pkg["build"]["nsis"][role] == icon, "Ícono inconsistente en Windows")
    with Image.open(icon) as im:
        check(im.format=="ICO" and (256,256) in im.ico.sizes(),"Falta ícono Windows de alta resolución")
    res=android/"android/app/src/main/res"
    densities=dict(zip(("mdpi","hdpi","xhdpi","xxhdpi","xxxhdpi"),(48,72,96,144,192)))
    for density, size in densities.items():
        for stem in ("ic_launcher","ic_launcher_round","ic_launcher_foreground"):
            with Image.open(res/("mipmap-"+density)/(stem+".png")) as im:
                check(im.size == ((round(size*2.25),)*2 if stem.endswith("foreground") else (size,)*2),"Ícono Android con escala incorrecta")
    for name in ("ic_launcher.xml","ic_launcher_round.xml"):
        check('@mipmap/ic_launcher_foreground' in (res/"mipmap-anydpi-v26"/name).read_text(),"Ícono adaptativo incorrecto")
    return {"staging_verified":True,"android_version":version,"android_versionCode":code,
            "game_sha256":digest,"game_bytes":source.stat().st_size,"package_id":APP_ID,
            "one_payload_per_platform":True,"launcher_android_densities":len(densities),"installer_windows_icon":True,
            "signed_apk_verified":False,"installed_on_device":False,"windows_installer_tested":False,"published":False}

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","android","windows"):p.add_argument(name,type=Path)
    p.add_argument("version")
    a=p.parse_args()
    print(json.dumps(audit(a.source,a.android,a.windows,a.version),indent=2))

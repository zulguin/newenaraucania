#!/usr/bin/env python3
"""Check compiled Newen APK identity, payload and signature; never installs it."""
import argparse
import hashlib
import io
import json
import re
import subprocess
import zipfile
from pathlib import Path

APP = "cl.zulguin.newenaraucania"
PIN = "b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c"

def require(ok, why):
    if not ok:
        raise ValueError(why)

def package(apk, binaries, version, digest, allow_unsigned, staged_res=None):
    major, minor, patch = map(int,version.split("."))
    code = major*1_000_000 + minor*1_000 + patch
    badging = subprocess.check_output([str(binaries/"aapt2"), "dump", "badging", str(apk)], text=True)
    header = badging.splitlines()[0]
    require("name='"+APP+"'" in header and "versionCode='"+str(code)+"'" in header and "versionName='"+version+"'" in header,"Identidad o versión diferente")
    verify = subprocess.run([str(binaries/"apksigner"), "verify", "--print-certs", str(apk)], text=True,capture_output=True)
    pins = re.findall(r"certificate SHA-256 digest: ([a-f0-9]{64})", verify.stdout)
    official = verify.returncode == 0 and pins == [PIN]
    if allow_unsigned:
        require(official or (not pins and verify.returncode != 0 and "Missing META-INF/MANIFEST.MF" in verify.stderr),"La firma no es la oficial o el archivo no corresponde a un APK sin firma")
    else:
        require(official, "Firma oficial inválida o ausente")
    root = "assets/public/"
    original_icons = 0
    with zipfile.ZipFile(apk) as z:
        paths = [p for p in z.namelist() if p.startswith(root) and not p.endswith("/")]
        require(len(paths) == len(set(paths)), "Recursos duplicados")
        shims = {root+"cordova.js", root+"cordova_plugins.js"}
        paths = {p for p in paths if not (p in shims and z.getinfo(p).file_size == 0)}
        expected = {root+"modo-25d/"+p.relative_to("qa/web").as_posix(): p for p in Path("qa/web").rglob("*") if p.is_file()}
        require(paths == {root+"index.html", *expected}, "El árbol local del juego no coincide")
        for name, local in expected.items():
            with z.open(name) as data, local.open("rb") as staged:
                require(hashlib.file_digest(data,"sha256").digest()==hashlib.file_digest(staged,"sha256").digest(), "Recurso diferente o faltante: "+name)
        require(b"modo-25d/index.html" in z.read(root+"index.html"), "El lanzador no abre el juego")
        with z.open(root+"modo-25d/index.html") as game:
            require(hashlib.file_digest(game,"sha256").hexdigest() == digest,"El juego de Android no coincide")
        config = json.loads(z.read("assets/capacitor.config.json"))
        require(config.get("appId") == APP and not config.get("server"), "Cambió el origen local")
        launchers=re.findall(r"^application-icon-(\d+):'([^']+)'",badging,re.M)
        require(len(launchers)>=5 and all(p in z.namelist() for _,p in launchers), "Íconos de lanzador ausentes")
        if staged_res:
            from PIL import Image, ImageChops
            resources = subprocess.check_output([str(binaries/"aapt2"), "dump", "resources", str(apk)], text=True)
            blocks = {name:body for name,body in re.findall(r"^    resource 0x[0-9a-f]+ mipmap/(ic_launcher(?:_round|_foreground)?)\n((?:      [^\n]*\n)+)", resources, re.M)}
            for density in ("mdpi","hdpi","xhdpi","xxhdpi","xxxhdpi"):
                for stem in ("ic_launcher","ic_launcher_round","ic_launcher_foreground"):
                    compiled = re.findall(r"^      \("+density+r"\) \(file\) (\S+) type=PNG$",blocks.get(stem,""),re.M)
                    require(len(compiled)==1, "Falta "+stem+" para "+density)
                    with Image.open(io.BytesIO(z.read(compiled[0]))) as actual, Image.open(staged_res/("mipmap-"+density)/(stem+".png")) as expected:
                        diff=ImageChops.difference(actual.convert("RGBA"),expected.convert("RGBA"))
                        require(all(ch.getbbox() is None for ch in diff.split()), "Ícono raster diferente para "+density+": "+stem)
                original_icons+=1
    return dict(app_id=APP,version=version,version_code=code,apk_bytes=apk.stat().st_size,game_sha256=digest,
                official_signer=official,compiled_icons=len(launchers),original_icon_densities_verified=original_icons,device_tested=False)

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("apk",type=Path)
    p.add_argument("build_tools",type=Path)
    p.add_argument("version")
    p.add_argument("html_sha256")
    p.add_argument("--compile-only-allow-unsigned",action="store_true")
    p.add_argument("--staged-res",type=Path,help="Check actual launcher art against the branded Android project")
    a=p.parse_args()
    print(json.dumps(package(a.apk,a.build_tools.resolve(),a.version,a.html_sha256,a.compile_only_allow_unsigned,a.staged_res),indent=2))

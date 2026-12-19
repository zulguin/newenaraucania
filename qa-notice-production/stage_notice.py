"""Opt-in production staging only. Does not compile, sign, publish, or change OTA."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from zipfile import ZipFile

NOTICE = "nuevo-aviso-android.js"
SCRIPT = Path(__file__).with_name(NOTICE)
CONFIG = {"appId": "cl.zulguin.newenaraucania", "appName": "Newen Araucanía", "webDir": "web"}
APP = CONFIG["appId"]

def expected(version, code):
    m = re.fullmatch(r"([1-9]\d{0,3})\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})", version)
    if not m:
        raise ValueError("Expected canonical numeric Android versionName without prefix")
    a,b,c = map(int,m.groups())
    if not 0 < code <= 2099999999 or code != a*1000000+b*1000+c:
        raise ValueError("The numeric Android versionCode does not match versionName")
    return f'<script defer src="{NOTICE}" data-version="{version}"></script>'

def stage(project, version, code):
    tag = expected(version, code)
    conf = project/"capacitor.config.json"
    page = project/"web/index.html"
    script = project/"web"/NOTICE
    if json.loads(conf.read_text()) != CONFIG:
        raise ValueError("Not the original Android Capacitor package configuration")
    source = page.read_text()
    if not all((project/"web"/n).is_file() for n in ("index.wasm","index.pck","index.js")) or "newen-classic-upgrade.js" not in source:
        raise ValueError("Not a prepared local 3D Android migration shell")
    if NOTICE in source or script.exists():
        if source.count(tag)==1 and script.is_file() and script.read_bytes()==SCRIPT.read_bytes():
            print("Production notice already staged with the same epoch.")
            return
        raise ValueError("Refusing to overwrite a different staged notice")
    if source.count("</head>")!=1:
        raise ValueError("Expected one local HTML head")
    page.write_text(source.replace("</head>", tag+"\n</head>",1))
    script.write_bytes(SCRIPT.read_bytes())
    print(f"Staged production-only notice at {version} / {code}. No release or OTA touched.")

def verify(apk, aapt, version, code):
    tag = expected(version,code)
    out = subprocess.check_output([str(aapt),"dump","badging",str(apk)],text=True)
    info = re.search(r"(?m)^package: name='([^']+)' versionCode='(\d+)' versionName='([^']*)'",out)
    if not info or info.groups()!=(APP,str(code),version):
        raise ValueError("Compiled APK name/versionCode do not match embedded notice epoch")
    with ZipFile(apk) as z:
        if json.loads(z.read("assets/capacitor.config.json"))!=CONFIG:
            raise ValueError("Compiled APK has an unexpected Capacitor origin or identity")
        if z.read("assets/public/index.html").decode().count(tag)!=1 or z.read("assets/public/"+NOTICE)!=SCRIPT.read_bytes():
            raise ValueError("Compiled APK does not contain the exact staged updater")
    print("Version and exact notice verified; independent signer, permissions, migration and release gates still required.")
    print("Updater SHA256:", hashlib.sha256(SCRIPT.read_bytes()).hexdigest())

def main():
    p=argparse.ArgumentParser()
    sub=p.add_subparsers(dest="command",required=True)
    sp=sub.add_parser("stage")
    sp.add_argument("project",type=Path)
    sp.add_argument("--production-opt-in",action="store_true",required=True)
    vp=sub.add_parser("verify")
    vp.add_argument("apk",type=Path)
    vp.add_argument("--aapt",type=Path,required=True)
    for item in (sp,vp):
        item.add_argument("--version-name",required=True)
        item.add_argument("--version-code",required=True,type=int)
    a=p.parse_args()
    if a.command=="stage": stage(a.project,a.version_name,a.version_code)
    else: verify(a.apk,a.aapt,a.version_name,a.version_code)

if __name__=="__main__":
    main()

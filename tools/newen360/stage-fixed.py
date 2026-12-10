#!/usr/bin/env python3
"""Put one reviewed 2.5D release in temporary official Windows staging only."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import tempfile
import zipfile

VERSION = "317.18.360"
MARKER = "combate-prueba-317.18.360"
CANDIDATE_SHA = "1c5eb5069d07c1b41f36f894c1aee7ba05f7203782d82bdeb9378f0bf6a79b12"
BASE_SHA = "c9b827929f3bce9cc9a54782bc1e4769b2a1feb3a72b08ea1e4a918b5372bd2e"
MAIN_SHA = "91e02bed2f336df31c2d6febcfef84316760d53aa0038315e822917fbbc0909a"
UPDATER_SOURCE = "newen_windows_updater.cjs"
ROOTS = ("web", "web/game")
REDIRECT = """<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Newen Survival · 2.5D</title>
<meta http-equiv="refresh" content="0; url={target}">
<script>location.replace({js_target})</script>
<noscript>Abriendo Newen Survival 2.5D.</noscript>
"""

def checked_payload(path, digest, marker):
    if path.suffix == ".zip":
        with zipfile.ZipFile(path) as z:
            if z.namelist().count("index.html") != 1:
                raise ValueError("ZIP needs exactly one index.html")
            i = z.getinfo("index.html")
            if i.file_size > 180 * 1024 * 1024:
                raise ValueError("Unexpected game size")
            payload = z.read(i)
    else:
        payload = path.read_bytes()
    if hashlib.sha256(payload).hexdigest() != digest:
        raise ValueError("Canonical game digest differs")
    if f'<meta name="newen-build" content="{marker}"'.encode() not in payload[:4096]:
        raise ValueError("Canonical game marker differs")
    if b'id="classicReturn"' in payload or b'newen_native_25d_link.js' in payload:
        raise ValueError("The canonical game still advertises the old mode")
    return payload

def redirect(base, target, pathname):
    relative = os.path.relpath(target, Path(pathname).parent).replace(os.sep, '/')
    if re.fullmatch(r'(?:[a-z0-9.-]+/)*index\.html', relative) is None:
        raise AssertionError(f"Unsafe redirect: {relative}")
    output = base / pathname
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(REDIRECT.format(target=relative, js_target=json.dumps(relative)),encoding="utf-8")

def size_tree(folder):
    return sum(p.stat().st_size for p in folder.rglob('*') if p.is_file() and not p.is_symlink())

def prepare_single(base_zip, output, updater, payload, digest, marker, audit_link=None):
    with base_zip.open("rb") as f:
        if hashlib.file_digest(f,"sha256").hexdigest()!=BASE_SHA:
            raise ValueError("Official V316 source archive fingerprint changed")
    with zipfile.ZipFile(base_zip) as z:
        pkg=json.loads(z.read("package.json"))
        original=z.read("main.cjs")
        if hashlib.sha256(original).hexdigest()!=MAIN_SHA or b"win.loadFile(path.join(__dirname,'web','index.html'))" not in original:
            raise ValueError("Cannot verify the original Electron launch URL")
        if pkg.get("main")!="main.cjs" or pkg.get("name")!="newen-araucania" or pkg["build"]["appId"]!="cl.zulguin.newenaraucania" or pkg["build"]["productName"]!="Newen Araucania":
            raise ValueError("Unexpected desktop installation identity")
        old_bytes=sum(i.file_size for i in z.infolist() if i.filename.startswith('web/'))
    output.mkdir(parents=True,exist_ok=False)
    canonical="web/modo-25d/index.html"
    (output/canonical).parent.mkdir(parents=True)
    if audit_link is None:
        (output/canonical).write_bytes(payload)
    else:
        # Local file-URL audit only; never pass this through a packaging runner.
        os.link(audit_link, output/canonical)
        with (output/canonical).open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != digest:
                raise ValueError("Audit source changed during staging")
    for root in ROOTS:
        for f in (f"{root}/index.html",f"{root}/modo-25d/index.html"):
            if f!=canonical:
                redirect(output,canonical,f)
    pkg["version"]=VERSION
    pkg["repository"]={"type":"git","url":"https://github.com/zulguin/newenaraucania.git"}
    pkg["main"]=UPDATER_SOURCE
    pkg.setdefault("dependencies",{}).setdefault("electron-updater","^6.3.9")
    pkg["build"]["publish"]=[{"provider":"github","owner":"zulguin","repo":"newenaraucania","channel":"latest"}]
    pkg["build"]["files"]+= [UPDATER_SOURCE,"newen-original-main.json"]
    (output/"package.json").write_text(json.dumps(pkg,indent=2)+"\n",encoding="utf8")
    (output/"main.cjs").write_bytes(original)
    (output/"newen-original-main.json").write_text('{"main":"main.cjs"}\n',encoding="utf8")
    shutil.copyfile(updater,output/UPDATER_SOURCE)
    after=size_tree(output/"web")
    assert after<=len(payload)+8192
    return dict(version=VERSION,marker=marker,game_sha256=digest,launch_root="web",canonical_path=canonical,
                payload_bytes=len(payload),seed_web_bytes=old_bytes,web_tree_after=after,
                seed_web_bytes_difference=old_bytes-after,appId=pkg["build"]["appId"],
                product=pkg["build"]["productName"],original_main="main.cjs",original_main_sha256=MAIN_SHA,
                launch_basis="verified-original-main",classic_game_files_installed=False,audit_hardlink_only=audit_link is not None)

def stage(project, payload, active, digest, marker, preserve=()):
    web = project / "web"
    if active not in ROOTS or web.is_symlink() or web.resolve()!=project/"web":
        raise ValueError("Not a recognized original game root")
    if not all((project / root / "index.html").is_file() for root in ROOTS):
        raise ValueError("Not the expected official two-route Windows staging")
    pkg_path = project / "package.json"
    pkg = json.loads(pkg_path.read_text(encoding='utf-8-sig'))
    if pkg.get("version") != VERSION:
        raise ValueError(f"Official project must first be prepared for {VERSION}")
    launch_entry = pkg.get('main') or 'index.js'
    if not (project / launch_entry).is_file():
        raise ValueError("Official Electron launcher is missing")
    for rel in preserve:
        p = PurePosixPath(rel)
        if p.parts[:1]!=('web',) or '..' in p.parts or p.suffix.lower() not in {'.ico','.icns','.png','.svg','.jpg','.jpeg','.webp'}:
            raise ValueError(f"Only explicitly audited launcher icon paths may be preserved: {rel}")
        if not (project/rel).is_file() or not (project/rel).resolve().is_relative_to(web):
            raise ValueError(f"Launcher icon not found inside staged web folder: {rel}")
    canonical = f"{active}/modo-25d/index.html"
    before = size_tree(web)
    # Build the whole reduced tree alongside web, then swap inside the isolated project.
    with tempfile.TemporaryDirectory(prefix="fixed25d-",dir=project.parent) as tmp:
        scratch = Path(tmp)
        (scratch / canonical).parent.mkdir(parents=True)
        (scratch / canonical).write_bytes(payload)
        for root in ROOTS:
            for f in (f"{root}/index.html", f"{root}/modo-25d/index.html"):
                if f != canonical:
                    redirect(scratch, canonical, f)
        for rel in preserve:
            to=scratch/rel;to.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(project/rel,to)
        if hashlib.sha256((scratch/canonical).read_bytes()).hexdigest()!=digest:
            raise AssertionError("Canonical staged bytes changed")
        for root in ROOTS:
            assert (scratch/root/"index.html").stat().st_size < 2048
        after=size_tree(scratch/"web")
        if after>len(payload)+8*1024*1024:
            raise AssertionError("Unexpected extra staged assets; not a single-copy package")
        previous=scratch/"original-web-staging"
        web.rename(previous)
        try:
            (scratch/"web").rename(web)
        except BaseException:
            previous.rename(web)
            raise
    outcome=dict(version=VERSION, marker=marker, game_sha256=digest, launch_root=active, canonical_path=canonical,
                 payload_bytes=len(payload), web_tree_before=before, web_tree_after=after,
                 staged_asset_bytes_removed=before-after, appId=(pkg.get('build') or {}).get('appId'),
                 product=pkg.get('productName') or (pkg.get('build') or {}).get('productName'), original_main=launch_entry)
    print(json.dumps(outcome,ensure_ascii=False,indent=2))
    return outcome

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--project',required=True,type=Path)
    p.add_argument('--payload',required=True,type=Path)
    p.add_argument('--probe',type=Path)
    p.add_argument('--base',type=Path)
    p.add_argument('--audit-hardlink',action='store_true',help='Read-only local verification; never use in a Windows build')
    p.add_argument('--updater',type=Path)
    p.add_argument('--sha256',default=CANDIDATE_SHA)
    p.add_argument('--marker',default=MARKER)
    p.add_argument('--preserve-launcher-icon',default=[],action='append')
    p.add_argument('--manifest',type=Path,required=True)
    a=p.parse_args()
    assert re.fullmatch(r'[0-9a-f]{64}',a.sha256) and re.fullmatch(r'[a-z0-9.-]+',a.marker)
    payload=checked_payload(a.payload,a.sha256,a.marker)
    if a.base is not None:
        if a.updater is None:
            p.error("--base requires the existing --updater")
        if a.audit_hardlink and (a.payload.suffix.lower() != ".html" or a.payload.is_symlink() or os.environ.get("GITHUB_ACTIONS") == "true"):
            p.error("--audit-hardlink requires a local regular HTML source outside Actions")
        result=prepare_single(a.base,a.project.resolve(),a.updater,payload,a.sha256,a.marker,
                              a.payload.resolve() if a.audit_hardlink else None)
    else:
        if a.audit_hardlink:
            p.error("--audit-hardlink requires --base")
        if a.probe is None:
            p.error("Use --base or provide --probe for a prepared Windows project")
        probe=json.loads(a.probe.read_text(encoding='utf-8-sig'))
        if probe.get('protocol')!='file:' or probe.get('basis')!='observed-official-electron-process':
            raise ValueError("Rejecting missing or unknown observed official launcher origin")
        root=probe.get('launchRoot')
        if probe.get('legacyEntry','').lower()!=f"{root}/index.html":
            raise ValueError("Observed original launcher entry differs from selected root")
        result=stage(a.project.resolve(),payload,root,a.sha256,a.marker,a.preserve_launcher_icon)
    print(json.dumps(result,ensure_ascii=False,indent=2))
    a.manifest.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
if __name__=='__main__':
    main()

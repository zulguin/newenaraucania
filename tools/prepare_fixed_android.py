#!/usr/bin/env python3
"""Prepare the official native container with an offline fixed 2.5D game only."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import zipfile

APP_ID = "cl.zulguin.newenaraucania"
BASE_SHA = "c9b827929f3bce9cc9a54782bc1e4769b2a1feb3a72b08ea1e4a918b5372bd2e"
MARKER_CAP = 4096
MAX_HTML = 150 * 1024 * 1024
BOOT = """<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newen Survival</title><style>html{background:#14211c;color:#e5d8ae}</style></head>
<body><script>location.replace('./modo-25d/index.html');</script><noscript>Newen Survival necesita JavaScript para iniciar.</noscript></body></html>
"""

def sha_bytes(data):
    return hashlib.sha256(data).hexdigest()

def sha_file(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def safe_names(archive):
    names = {}
    for member in archive.infolist():
        if member.is_dir():
            continue
        name = member.filename
        p = PurePosixPath(name)
        if (p.is_absolute() or ".." in p.parts or "\\" in name or ":" in name
                or str(p) != name or stat.S_ISLNK(member.external_attr >> 16) or name in names):
            raise ValueError(f"Unsupported or duplicate ZIP member: {name!r}")
        names[name] = member
    return names

def capacitor_config(archive, names):
    for path in ("capacitor.config.json", "capacitor.config.ts", "capacitor.config.js", "capacitor.config.mjs"):
        if path not in names:
            continue
        payload = archive.read(names[path])
        s = payload.decode("utf-8")
        if path.endswith(".json"):
            cfg = json.loads(s)
            app_id, web_dir = cfg.get("appId"), cfg.get("webDir")
        else:
            def setting(key):
                match = re.search(r"""\b""" + key + r"""\s*:\s*['"]([^'"]+)['"]""", s)
                return match.group(1) if match else None
            app_id, web_dir = setting("appId"), setting("webDir")
        if app_id != APP_ID:
            raise ValueError(f"Unexpected Android appId {app_id!r}")
        if not isinstance(web_dir, str):
            raise ValueError("Missing existing Capacitor webDir")
        p = PurePosixPath(web_dir.removeprefix("./"))
        if p.is_absolute() or ".." in p.parts or not p.parts or not all(re.fullmatch(r"[\w.-]+", part) for part in p.parts):
            raise ValueError("Unsafe Capacitor webDir")
        return path, payload, p
    raise ValueError("Official project lacks a Capacitor config")

def load_html(path, sha256, marker):
    if path.suffix.lower() == ".zip":
        with zipfile.ZipFile(path) as z:
            d = safe_names(z)
            if "index.html" not in d or d["index.html"].file_size > MAX_HTML:
                raise ValueError("Canonical ZIP lacks a reasonably-sized root index.html")
            data = z.read(d["index.html"])
    else:
        if path.stat().st_size > MAX_HTML:
            raise ValueError("Canonical HTML unexpectedly large")
        data = path.read_bytes()
    if sha_bytes(data) != sha256:
        raise ValueError("Canonical game SHA-256 mismatch")
    if not re.search(rb'<meta\s+name="newen-build"\s+content="' + re.escape(marker.encode()) + rb'"\s*/?>', data[:MARKER_CAP]):
        raise ValueError("Canonical marker missing")
    if b'id="classicReturn"' in data or b'id="newenNativeClassic"' in data:
        raise ValueError("Unapproved classic mode return control")
    return data

def prepare(base_zip, output, payload, version, expect_base_sha=BASE_SHA):
    if sha_file(base_zip) != expect_base_sha:
        raise ValueError("Official V316 project ZIP SHA-256 mismatch")
    if not re.fullmatch(r"317\.18\.[0-9]{3}", version):
        raise ValueError("Unexpected native version")
    with zipfile.ZipFile(base_zip) as z:
        names = safe_names(z)
        if "package.json" not in names:
            raise ValueError("Official project ZIP has no root package.json")
        config, config_bytes, web_dir = capacitor_config(z, names)
        output.mkdir(parents=True)
        skip = (web_dir.as_posix(), "android/app/src/main/assets/public", "android/app/build", "node_modules", "dist", ".git")
        for name, member in names.items():
            if any(name == p or name.startswith(p + "/") for p in skip):
                continue
            dest = output / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            with z.open(member) as source, dest.open("wb") as stream:
                shutil.copyfileobj(source, stream)
        pkg_path = output / "package.json"
        pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
        pkg["version"] = version
        pkg_path.write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf-8")
        if (output / config).read_bytes() != config_bytes:
            raise ValueError("Original Capacitor config did not survive")
        w = output / web_dir
        (w / "modo-25d").mkdir(parents=True)
        (w / "index.html").write_text(BOOT, encoding="utf-8")
        (w / "modo-25d" / "index.html").write_bytes(payload)
        files = sorted(p.relative_to(w).as_posix() for p in w.rglob("*") if p.is_file())
        if files != ["index.html", "modo-25d/index.html"]:
            raise ValueError(f"Unexpected web asset tree: {files}")
        print(f"En Capacitor {APP_ID} ({web_dir}) se empaquetan solo un puente local y el HTML 2.5D.")
        print(f"SHA-256 exacto del juego: {sha_bytes(payload)}")

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--base", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--payload", type=Path, required=True)
    p.add_argument("--sha256", required=True)
    p.add_argument("--marker", required=True)
    p.add_argument("--version", required=True)
    args = p.parse_args()
    prepare(args.base, args.output, load_html(args.payload, args.sha256, args.marker), args.version)

if __name__ == "__main__":
    main()

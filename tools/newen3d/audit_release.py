#!/usr/bin/env python3
"""Audit a local Newen Web release ZIP without extracting or executing it."""
import argparse
import hashlib
import json
from pathlib import PurePosixPath
import zipfile

EXPECTED = {
    "archive": "91d5d8f2a68d781e58df5e48569aebd6239c99be12f9a2709f623ee52a71eb23",
    "index.html": "432f0d5bdeb681c7d38d9c983d6a4fccdca3a50c1f7f0aa58389c021bdecba8d",
    "nuevo-aviso-android.js": "de0892151ba4a1601392288cccaecf3b369caa330a86e2753f7f0321ef131954",
}
GROUPS = {
    "models": {".glb", ".gltf", ".fbx", ".obj", ".blend"},
    "textures_and_images": {".png", ".jpg", ".jpeg", ".webp", ".ktx2", ".dds", ".avif", ".svg"},
    "audio": {".mp3", ".ogg", ".wav", ".m4a"},
    "scripts": {".js", ".mjs", ".wasm", ".html", ".css"},
}

def digest(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        h.update(chunk)
    return h.hexdigest()

def inspect(path, verify_373=False):
    with open(path, "rb") as stream:
        archive_sha = digest(stream)
    with zipfile.ZipFile(path) as z:
        entries = [x for x in z.infolist() if not x.is_dir()]
        names = [x.filename for x in entries]
        if len(set(names)) != len(names):
            raise ValueError("Duplicate ZIP entry")
        if any(PurePosixPath(n).is_absolute() or ".." in PurePosixPath(n).parts or "\\" in n for n in names):
            raise ValueError("Unsafe ZIP entry")
        by_group = {}
        for label, suffixes in GROUPS.items():
            files = [x for x in entries if PurePosixPath(x.filename).suffix.lower() in suffixes]
            by_group[label] = {
                "count": len(files),
                "bytes": sum(x.file_size for x in files),
                "paths": [x.filename for x in files],
            }
        report = {
            "archive_sha256": archive_sha, "file_count": len(entries),
            "uncompressed_bytes": sum(x.file_size for x in entries),
            "groups": by_group, "verification": "inventory_only",
        }
        if verify_373:
            checks = {"archive": archive_sha == EXPECTED["archive"], "file_count": len(entries) == 500}
            for name in ("index.html", "nuevo-aviso-android.js"):
                if name not in names:
                    checks[name] = False
                else:
                    with z.open(name) as stream:
                        checks[name] = digest(stream) == EXPECTED[name]
            report["checks"] = checks
            report["verification"] = "passed" if all(checks.values()) else "failed"
        return report

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("zip")
    parser.add_argument("--verify-373", action="store_true")
    args = parser.parse_args()
    report = inspect(args.zip, args.verify_373)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(1 if report["verification"] == "failed" else 0)

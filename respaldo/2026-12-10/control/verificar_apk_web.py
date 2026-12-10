#!/usr/bin/env python3
"""Prevalidación local: no instala, no firma, no modifica ni publica el juego."""
import argparse
import base64
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

PACKAGE = "cl.zulguin.newenaraucania"
GAME = "assets/public/modo-25d/index.html"
MEDIA = re.compile(rb'(?<=")\./newen-media/([a-f0-9]{64}\.(?:webp|mp3))(?=")')
HEX = re.compile(r"[a-f0-9]{64}")

def need(condition, message):
    if not condition:
        raise ValueError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def sdk(tool, *args):
    result = subprocess.run([tool, *args], text=True, capture_output=True, check=False, timeout=90)
    need(result.returncode == 0, f"Falló {Path(tool).name}: {result.stderr.strip()[:500]}")
    return result.stdout

def native(apk, aapt, signer):
    report = sdk(aapt, "dump", "badging", str(apk))
    tags = re.search(r"^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'", report, re.M)
    need(tags is not None, "No se pudo leer identificador, versión o versionCode de Android.")
    package, code, version = tags.groups()
    need(package == PACKAGE, f"Identificador distinto: {package}")
    sign = sdk(signer, "verify", "--print-certs", "--verbose", str(apk))
    certs = sorted(set(re.findall(r"^Signer #\d+ certificate SHA-256 digest:\s*([a-fA-F0-9]{64})$", sign, re.M)))
    need(certs, "La APK no tiene una firma verificable.")
    return {"package": package, "code": int(code), "version": version, "certs": certs}

def game(apk, web_zip, version):
    with ZipFile(web_zip) as w, ZipFile(apk) as a:
        meta = json.loads(w.read("VERSION.json"))
        need(meta["version"] == version, "VERSION.json no corresponde a la versión solicitada.")
        need(HEX.fullmatch(meta["game_sha256"]), "Huella web inválida.")
        def restore(m):
            name = m.group(1).decode("ascii")
            raw = w.read("newen-media/" + name)
            need(sha(raw) == name.split(".")[0], "Un recurso web no coincide con su huella: " + name)
            mime = b"image/webp" if name.endswith(".webp") else b"audio/mpeg"
            return b"data:" + mime + b";base64," + base64.b64encode(raw)
        web, media_count = MEDIA.subn(restore, w.read("index.html"))
        expected = meta["game_sha256"]
        need(sha(web) == expected and len(web) == meta["game_bytes"], "La versión web no coincide con su manifiesto.")
        embedded = a.read(GAME)
        need(sha(embedded) == expected, "Android y web contienen juegos distintos.")
        marker = re.search(rb'<meta name="newen-build" content="([^"]+)">', embedded[:65536])
        need(marker and marker.group(1).decode() == meta["marker"], "Marcador de versión no coincide.")
        app = json.loads(a.read("assets/capacitor.config.json"))
        need(app.get("appId") == PACKAGE, "La configuración de Capacitor apunta a otra app.")
        return {"same_game": True, "game_sha256": expected, "external_web_media": media_count}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("apk", type=Path)
    p.add_argument("web_zip", type=Path)
    p.add_argument("--version", required=True)
    p.add_argument("--previous", type=Path, help="APK oficial anterior; necesaria para validar una actualización")
    p.add_argument("--aapt", default="aapt2")
    p.add_argument("--signer", default="apksigner")
    x = p.parse_args()
    actual = native(x.apk, x.aapt, x.signer)
    need(actual["version"] == x.version, "versionName de Android no coincide con la versión solicitada.")
    if x.previous:
        old = native(x.previous, x.aapt, x.signer)
        need(actual["certs"] == old["certs"], "Firma distinta: no sirve como actualización de la beta anterior.")
        need(actual["code"] > old["code"], "El versionCode nuevo debe ser mayor que el anterior.")
    print(json.dumps({
        "android": actual, **game(x.apk, x.web_zip, x.version),
        "previous_signed_compatibility_checked": bool(x.previous),
        "installation_tested": False, "save_migration_tested": False
    }, ensure_ascii=False, indent=2))
if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, subprocess.TimeoutExpired) as e:
        print(f"NO PUBLICAR: {e}", file=sys.stderr)
        sys.exit(1)

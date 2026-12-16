"""Resolve a full Newen release or a cumulative patch against the immutable 18.68 base."""
import argparse
import hashlib
import json
import re
import shutil
import stat
import subprocess
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

BASE_TAG = "v317.18.68"
BASE_ASSET = "Newen_Survival_1868.zip"
BASE_SHA256 = "e3218a6857b1eb79b7af942c05fdefbc87846295be67b0d918d276dc7f70bc85"
FULL = re.compile(r"(?:Newen_Araucania_V[0-9_]+[A-Za-z0-9_-]*_Web|Newen_Survival_(?:[0-9]+|V[0-9_]+[A-Za-z0-9_-]*))\.zip")
TAG = re.compile(r"v(\d+)\.(\d+)\.(\d+)")
MAX = 850_000_000

def patch_name(tag):
    match = TAG.fullmatch(tag)
    if not match or tuple(map(int, match.groups())) <= (317,18,68):
        return None
    # Patches for the 317.18 series are cumulative against the same pinned base.
    if match.group(1) != "317" or match.group(2) != "18":
        return None
    return "Newen_18" + match.group(3) + "_parche.zip"

def select_asset(tag, names, requested=""):
    if not TAG.fullmatch(tag):
        return None
    full = [n for n in names if FULL.fullmatch(n)]
    patches = [n for n in names if n == patch_name(tag)]
    if requested:
        return requested if requested in full + patches else None
    if len(full) == 1:
        return full[0]
    if not full and len(patches) == 1:
        return patches[0]
    return None

def entries(z):
    files = {}
    total = 0
    for i in z.infolist():
        if i.is_dir():
            continue
        p = PurePosixPath(i.filename)
        if (p.is_absolute() or ".." in p.parts or "\\" in i.filename
            or ":" in i.filename or str(p) != i.filename
            or stat.S_ISLNK(i.external_attr >> 16)):
            raise ValueError("Ruta ZIP no segura: " + i.filename)
        if i.filename in files:
            raise ValueError("Ruta duplicada: " + i.filename)
        files[i.filename] = i
        total += i.file_size
    if total > MAX:
        raise ValueError("ZIP demasiado grande")
    return files

def merge(base, patch, output, tag):
    with zipfile.ZipFile(base) as b, zipfile.ZipFile(patch) as p:
        bf, pf = entries(b), entries(p)
        if "index.html" not in bf or "index.html" not in pf or "version.json" not in pf:
            raise ValueError("El parche debe contener index.html y version.json")
        if json.loads(p.read("version.json")).get("version") != tag:
            raise ValueError("La versión del parche no coincide con la etiqueta")
        if any(n not in ("index.html", "version.json") and not n.startswith("assets/") for n in pf):
            raise ValueError("El parche contiene archivos fuera de assets/")
        combined = {n: (b,i) for n,i in bf.items()}
        combined.update({n: (p,i) for n,i in pf.items()})
        if sum(i.file_size for _,i in combined.values()) > MAX:
            raise ValueError("Juego reconstruido demasiado grande")
        # A fresh archive avoids duplicate paths and validates source CRCs while reading.
        with zipfile.ZipFile(output, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=3) as out:
            for n,(z,i) in sorted(combined.items()):
                with z.open(i) as src, out.open(n,"w") as dst:
                    shutil.copyfileobj(src,dst)
    print("Juego reconstruido:",tag,len(combined),"archivos")

def download(repo,tag,name,dest):
    subprocess.run(["gh","release","download",tag,"--repo",repo,"--pattern",name,"--dir",str(dest)],check=True)
    return dest / name

def resolve(repo,tag,asset,output):
    if select_asset(tag,[asset]) != asset:
        raise ValueError("Nombre de archivo no admitido para " + tag)
    output = Path(output)
    if output.exists():
        raise ValueError("El ZIP de salida ya existe")
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp)
        source=download(repo,tag,asset,d)
        if tag == "v317.18.163" and asset == patch_name(tag):
            with source.open("rb") as stream:
                if hashlib.file_digest(stream,"sha256").hexdigest() != "c8108ced9fb4c4a48fa9c6a894d9565a1af5ffb7f6c99c5ce8a0b53d0c78f253":
                    raise ValueError("El parche modular 18.163 no coincide con la entrega verificada")
            with zipfile.ZipFile(source) as z:
                files = entries(z)
                atlases = [n for n in files if n.startswith("assets/modular18161/") and n.endswith(".webp")]
                if len(atlases) != 92 or not {"assets/newen18161_data.js", "assets/newen18161_modular.js", "assets/newen18158_weapons.js"} <= files.keys():
                    raise ValueError("Faltan atlas o módulos de equipamiento 18.163")
        if tag == "v317.18.160" and asset == patch_name(tag):
            with source.open("rb") as stream:
                if hashlib.file_digest(stream,"sha256").hexdigest() != "dfd23dc727cfa12cf97347ec88b716050b8ca797845ef95569cd9ebfae3672f0":
                    raise ValueError("El parche 18.160 no coincide con la entrega verificada")
        if asset != patch_name(tag):
            with zipfile.ZipFile(source) as z:
                f=entries(z)
                canvas_core = {"index.html", "version.json", "motor-host.js", "falso3d-render.js", "terreno-falso3d.js"}
                classic = "index.html" in f and "motor-host.js" not in f and any(n.startswith("assets/") for n in f)
                canvas = canvas_core <= f.keys() and tuple(map(int, tag.removeprefix("v").split("."))) >= (317,18,374)
                if canvas and json.loads(z.read("version.json")).get("version") != tag:
                    raise ValueError("La versión del juego Canvas no coincide con la etiqueta")
                if not (classic or canvas):
                    raise ValueError("No es un juego web completo")
            shutil.copyfile(source,output)
            return
        base=download(repo,BASE_TAG,BASE_ASSET,d)
        with base.open("rb") as stream:
            digest=hashlib.file_digest(stream,"sha256").hexdigest()
        if digest != BASE_SHA256:
            raise ValueError("El ZIP base 18.68 no coincide con la huella fijada")
        merge(base,source,output,tag)

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--repo",required=True)
    parser.add_argument("--tag",required=True)
    parser.add_argument("--asset",required=True)
    parser.add_argument("--output",required=True)
    a=parser.parse_args()
    resolve(a.repo,a.tag,a.asset,a.output)

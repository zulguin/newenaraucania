import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
from urllib.request import urlopen
from zipfile import ZipFile, ZIP_DEFLATED

COMMIT = "708b8305c3128675b42b09c4c1f010ba2bdfc562"
ROOT = f"https://raw.githubusercontent.com/zulguin/newenaraucania/{COMMIT}/paquetes/0.5.7"
BASE_SHA = "985a126dac809230fa60fcd5503b0ae9bcba33259a387c4f361ea3919b3fa6dd"
PARTS = [6291456] * 7 + [4959586]

def digest(data):
    return hashlib.sha256(data).hexdigest()

def safepath(n):
    p = PurePosixPath(n)
    if p.is_absolute() or any(x in n for x in ("\\", ":", "\x00")) or any(x in ("..", ".git", ".godot") for x in p.parts) or not p.parts or str(p) != n:
        raise ValueError(f"Ruta no autorizada: {n}")
    return n

def zipmap(z):
    result={}
    for meta in z.infolist():
        if meta.is_dir():
            continue
        name=safepath(meta.filename)
        if name in result:
            raise ValueError("Nombre duplicado: "+name)
        result[name]=meta
    return result

def tree(root):
    return {safepath(p.relative_to(root).as_posix()): p
            for p in root.rglob("*") if p.is_file() and not p.is_symlink()
            and not any(x.startswith(".") for x in p.relative_to(root).parts)}

def base_bytes(base):
    if base:
        data=base.read_bytes()
    else:
        out=io.BytesIO()
        for i, size in enumerate(PARTS):
            with urlopen(f"{ROOT}/godot.zip.part{i:02d}",timeout=65) as r:
                chunk=r.read(size+1)
            if len(chunk)!=size:
                raise ValueError("Parte base incompleta")
            out.write(chunk)
        data=out.getvalue()
    if digest(data)!=BASE_SHA:
        raise ValueError("SHA-256 base incorrecto")
    return data

def create(src, overlay, base):
    tracked=tree(src)
    checks={n:digest(p.read_bytes()) for n,p in tracked.items()}
    with ZipFile(io.BytesIO(base_bytes(base))) as z:
        baseline={n.removeprefix("game/"):digest(z.read(i)) for n,i in zipmap(z).items() if n.startswith("game/")}
    with ZipFile(overlay, "w", compression=ZIP_DEFLATED, compresslevel=9) as z:
        z.writestr("manifest.json",json.dumps(checks,sort_keys=True,separators=(",",":")))
        for n,h in sorted(checks.items()):
            if h!=baseline.get(n):
                z.writestr("files/"+n,tracked[n].read_bytes())
    print(f"{len(checks)} archivos exactos, overlay {overlay.stat().st_size} B, SHA-256 {digest(overlay.read_bytes())}")

def materialize(overlay, dest, base, expected):
    if dest.exists():
        raise ValueError("La carpeta de salida debe ser nueva")
    patch=overlay.read_bytes()
    if expected and digest(patch)!=expected:
        raise ValueError("SHA-256 overlay incorrecto")
    with ZipFile(io.BytesIO(patch)) as o, ZipFile(io.BytesIO(base_bytes(base))) as z:
        changed=zipmap(o)
        manifest=json.loads(o.read("manifest.json"))
        if not isinstance(manifest,dict) or len(manifest)>1400 or any(n!="manifest.json" and (not n.startswith("files/") or n[6:] not in manifest) for n in changed):
            raise ValueError("Manifest incorrecto")
        known=zipmap(z)
        written=0
        for name,h in sorted(manifest.items()):
            path=safepath(name)
            key="files/"+path
            source, entry = (o,changed[key]) if key in changed else (z,known["game/"+path])
            written+=entry.file_size
            if written>300_000_000:
                raise ValueError("Excede presupuesto de fuente")
            data=source.read(entry)
            if digest(data)!=h:
                raise ValueError("SHA-256 incorrecto para "+path)
            file=dest/path
            file.parent.mkdir(parents=True,exist_ok=True)
            file.write_bytes(data)
    print(f"RECONSTRUIDO_OK: {len(manifest)} archivos verificados")

if __name__=="__main__":
    p=argparse.ArgumentParser()
    cmd=p.add_subparsers(dest="cmd",required=True)
    c=cmd.add_parser("pack"); c.add_argument("game",type=Path); c.add_argument("overlay",type=Path); c.add_argument("--base",type=Path)
    c=cmd.add_parser("unpack"); c.add_argument("overlay",type=Path); c.add_argument("game",type=Path); c.add_argument("--base",type=Path); c.add_argument("--sha")
    a=p.parse_args()
    if a.cmd=="pack":create(a.game,a.overlay,a.base)
    else:materialize(a.overlay,a.game,a.base,a.sha)

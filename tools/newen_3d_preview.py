"""Add the optional Newen 3D 0.5.7 preview; never replace /juego/."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from urllib.error import URLError
from zipfile import ZipFile, BadZipFile
import shutil

COMMIT = "708b8305c3128675b42b09c4c1f010ba2bdfc562"
ROOT = f"https://raw.githubusercontent.com/zulguin/newenaraucania/{COMMIT}/paquetes/0.5.7"
EXPECTED = "0c7840ce039b03c4bdb4ec26f630d9b4ce2248404a85928acb1f34bba1ccf8fb"
PARTS = [6291456] * 9 + [2075528]
FILES = frozenset(("index.html","index.js","index.wasm","index.pck","index.png",
    "index.apple-touch-icon.png","index.icon.png","index.audio.worklet.js",
    "index.audio.position.worklet.js","Licencia_CJK.txt","CREDITOS_Inicio_CJK.txt"))
PAGE = """<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Newen Survival · Beta 3D 0.5.7</title>
<style>html{color-scheme:dark}body{margin:0;background:#111922;color:#eff6f2;font:1rem/1.55 system-ui,sans-serif}main{width:min(36rem,calc(100% - 2.5rem));margin:10vh auto;padding:1.25rem;box-sizing:border-box;border:1px solid #49606b;border-radius:1rem;background:#192632}h1{font-size:clamp(1.7rem,6vw,2.65rem);line-height:1.1}a{color:#b7f1cf}a.play{display:inline-block;padding:.7rem 1.15rem;border-radius:.62rem;background:#b5f1ce;color:#102319;font-weight:750;text-decoration:none}small{color:#c0cbd1}</style>
<main><p>RPG indie chileno · prueba pública</p><h1>Newen Survival 3D</h1>
<p><strong>Beta de navegador 0.5.7.</strong> Incluye las alas de Cuervo y Vendaval, guardado por héroe, los inicios en siete idiomas y las transformaciones de Cai Cai y Ten-Ten.</p>
<p>Esta prueba no reemplaza la beta clásica ni instala una APK. En celular, gira a horizontal. La primera carga descarga cerca de 85 MiB.</p>
<p><a class="play" href="jugar/index.html">Jugar la beta 3D</a> · <a href="../">Volver a Newen</a></p>
<small>Motor <a href="https://godotengine.org/license/">Godot</a> · <a href="jugar/Licencia_CJK.txt">Licencia de fuentes</a></small></main></html>"""

def collect(target: Path):
    with target.open("wb") as dst:
        for i, expected in enumerate(PARTS):
            url = f"{ROOT}/web.zip.part{i:02d}"
            with urlopen(url, timeout=18) as resp:
                data = resp.read(expected + 1)
            if len(data) != expected:
                raise ValueError(f"Invalid length for 3D beta part {i}")
            dst.write(data)

def extract(archive: Path, output: Path):
    with archive.open("rb") as fp:
        digest = sha256()
        for block in iter(lambda: fp.read(1048576), b""):
            digest.update(block)
    if digest.hexdigest() != EXPECTED:
        raise ValueError("Newen 3D beta checksum mismatch")
    with ZipFile(archive) as z:
        entries = z.infolist()
        if {i.filename for i in entries} != FILES or len(entries) != len(FILES):
            raise ValueError("Unexpected beta file list")
        if sum(i.file_size for i in entries) > 100000000:
            raise ValueError("3D beta exceeds static preview budget")
        folder = output / "jugar"
        folder.mkdir(parents=True)
        for meta in entries:
            with z.open(meta) as src, (folder / meta.filename).open("wb") as dst:
                shutil.copyfileobj(src, dst)
    (output / "index.html").write_text(PAGE, encoding="utf-8")

def install(site_root: Path, archive: Path | None = None):
    output = site_root / "prueba-3d"
    if output.exists():
        return False
    try:
        with TemporaryDirectory(prefix="newen3d-", dir=site_root) as local:
            cache = Path(local)
            if archive is None:
                archive = cache / "web.zip"
                collect(archive)
            extract(archive, cache / "staged")
            (cache / "staged").rename(output)
    except (URLError, TimeoutError, OSError, ValueError, BadZipFile) as error:
        print("::warning::Newen 3D preview not refreshed; stable /juego/ unaffected:", error)
        return False
    return True

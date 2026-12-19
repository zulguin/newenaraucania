"""Add the optional Newen 3D 0.5.7 preview; never replace /juego/."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from urllib.error import URLError
from zipfile import ZipFile, BadZipFile
import shutil
import subprocess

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

DELTA_URL = 'https://raw.githubusercontent.com/zulguin/newenaraucania/ba3022e38f7bc05734ad581b4cbb05ac9d2a1e9d/paquetes/0.6.1/Newen_061_Web_Delta.zip'
DELTA_BYTES = 546180
DELTA_SHA = 'a72344c7be8745214c9cf15ca299394605b4efab3a2250e23970d47486b305a0'
BASE_PCK_SHA = '95b20c406022e213e224f7f1725ba976130d14c3833a3322468b1d1a9e54e50b'
FINAL_SHA = {'CREDITOS_Inicio_CJK.txt': '7accb4e5312d051d2e04cc561b1b2008d7fb765b30b07eccd957a705998e1025', 'Controles.txt': 'b673f6891afa780273e1e51eaa31c1de324db9b85a6ad2d0676cbb7d6bf1089f', 'Godot-COPYRIGHT.txt': '6acd88cfabbcdca0e435cb90b2f90145e06bdd84231b63a420a9ee3585f1a07a', 'Godot-LICENSE.txt': 'b0435e3b3e4e55238f05f4b306f30524a1b2e20147810d436eaa554fa6855c80', 'Licencia_CJK.txt': '849f4ea9c214fa4ac3593b770c699f387534b11ce671264c1b10d85bdcb5997b', 'License-UBC.txt': '0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e', 'index.apple-touch-icon.png': '3d4dafa944ab7779a70d73722537d98659c7550450b7309b92775690d9411cd7', 'index.audio.position.worklet.js': '9563a71ccf01e408b2ca37f5a0c9945a49f03c24971c3c7b88bc0c8f047a74a9', 'index.audio.worklet.js': '5b476a9c9ce642c0ee4256436d1bc31d9c38f868aca0f9a8e2a57c18d2dec2a3', 'index.html': '15f758f6ee8c8510097ae99318f90275fc075103938b33a22d6160c6425f431a', 'index.icon.png': '3d5207b82e091ac9d867061810972061cf08625ef94d503ff98a28df245025a9', 'index.js': 'c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16', 'index.pck': 'a990e0b99ad018f679465c594092ba48d8743c8e15e1f961faca91bb8074821d', 'index.png': '3cb4495c0b98dfbe4b663cbf2b6836473572339beb66d902367893162a70be0e', 'index.wasm': 'ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0'}
DELTA_FILES = frozenset(("index.pck.zst", "index.html", "CREDITOS_Inicio_CJK.txt",
                          "Controles.txt", "Godot-COPYRIGHT.txt", "Godot-LICENSE.txt", "License-UBC.txt"))
PAGE_061 = PAGE.replace("0.5.7", "0.6.1").replace(
    "Incluye las alas de Cuervo y Vendaval, guardado por héroe, los inicios en siete idiomas y las transformaciones de Cai Cai y Ten-Ten.",
    "Incluye el nuevo inicio, las cortes y diez mazmorras europeas ambientadas, y los modelos 3D del rey, la reina y Victoria basados en los originales."
).replace(
    "En celular, gira a horizontal.", "Las partidas clásicas no se importan desde el navegador. En celular, gira a horizontal."
)

def verify(path: Path, expected: str):
    h = sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1048576), b""):
            h.update(block)
    if h.hexdigest() != expected:
        raise ValueError("Newen preview checksum mismatch: " + path.name)

def upgrade(output: Path, temp: Path, delta: Path | None = None):
    base = output / "jugar"
    verify(base / "index.pck", BASE_PCK_SHA)
    if delta is None:
        delta = temp / "delta.zip"
        with urlopen(DELTA_URL, timeout=22) as response:
            blob = response.read(DELTA_BYTES + 1)
        if len(blob) != DELTA_BYTES:
            raise ValueError("Longitud inesperada del paquete 0.6.1")
        delta.write_bytes(blob)
    verify(delta, DELTA_SHA)
    with ZipFile(delta) as z:
        names = z.namelist()
        if set(names) != DELTA_FILES or len(names) != len(DELTA_FILES):
            raise ValueError("Archivos no válidos en paquete 0.6.1")
        if sum(i.file_size for i in z.infolist()) > 1000000:
            raise ValueError("Paquete de revisión 3D demasiado grande")
        for n in names:
            (temp / n).write_bytes(z.read(n))
    subprocess.run(["zstd","-d","-q","-f","--memory=256MB",
                    "--patch-from=" + str(base / "index.pck"), str(temp / "index.pck.zst"),
                    "-o", str(temp / "index.pck")], check=True, timeout=30)
    fresh = set(DELTA_FILES) - {"index.pck.zst"} | {"index.pck"}
    for name, expected in FINAL_SHA.items():
        verify((temp if name in fresh else base) / name, expected)
    for name in fresh:
        (temp / name).replace(base / name)
    (output / "index.html").write_text(PAGE_061, encoding="utf-8")

DELTA_062_URL = 'https://raw.githubusercontent.com/zulguin/newenaraucania/2b13257a9280aefc264603a35548f2157d2024ae/paquetes/0.6.2/Newen_062_Web_Delta.zip'
DELTA_062_BYTES = 49373
DELTA_062_SHA = '479f55d5fe00a8eaa66941c5da6f1d9e5e8445478519bd88b714d926c7695875'
FINAL_062_SHA = {'index.pck': '5d404c96d985f701ed0f64e1f87240ce64d415166b1e27b770225a18ad22ade6', 'index.html': '207b613a615a3d782454e2412b80d0e91c7f469052a569af15a189331b124d90'}

def upgrade_062(output: Path, temp: Path, delta: Path | None = None):
    base = output / "jugar"
    verify(base / "index.pck", FINAL_SHA["index.pck"])
    temp.mkdir()
    if delta is None:
        delta = temp / "delta.zip"
        with urlopen(DELTA_062_URL, timeout=22) as response:
            data = response.read(DELTA_062_BYTES + 1)
        if len(data) != DELTA_062_BYTES:
            raise ValueError("Longitud inesperada del paquete 0.6.2")
        delta.write_bytes(data)
    verify(delta, DELTA_062_SHA)
    with ZipFile(delta) as z:
        files = {"index.pck.zst", "index.html"}
        if len(z.namelist()) != 2 or set(z.namelist()) != files:
            raise ValueError("Archivos no válidos en paquete 0.6.2")
        if sum(i.file_size for i in z.infolist()) > 120000:
            raise ValueError("Paquete 0.6.2 demasiado grande")
        for name in files:
            (temp / name).write_bytes(z.read(name))
    subprocess.run(["zstd", "-d", "-q", "-f", "--memory=256MB",
                    "--patch-from=" + str(base / "index.pck"), str(temp / "index.pck.zst"),
                    "-o", str(temp / "index.pck")], check=True, timeout=30)
    for name, expected in FINAL_062_SHA.items():
        verify(temp / name, expected)
    for name in FINAL_062_SHA:
        (temp / name).replace(base / name)
    page = PAGE_061.replace("0.6.1", "0.6.2").replace(
        "Las partidas clásicas no se importan desde el navegador.",
        "Se corrigieron el campo de nombre táctil y los símbolos del mapa. Antes de cerrar o recargar, usa Pausa → Guardar y volver al inicio. Las partidas clásicas no se importan desde el navegador."
    )
    (output / "index.html").write_text(page, encoding="utf-8")

DELTA_063_URL = 'https://raw.githubusercontent.com/zulguin/newenaraucania/00ce825fd8d18a6a3173637c27bf4c82f560e6f3/paquetes/0.6.3/Newen_063_Web_Delta.zip'
DELTA_063_BYTES = 112543
DELTA_063_SHA = '03d53bd7c7f65c9a67309ffd02f7e3a0e1e8babbe85b54efabb962a546903f91'
FINAL_063_SHA = {'index.pck': 'c319526beca957c1762718f8e77b14dbcadef2b63de89394f118a54fc190105d', 'index.html': '0054fffab05b64d22907c2441f66305d080a797d6a4135c7dc0d57fefc954c1b'}

def upgrade_063(output: Path, temp: Path, delta: Path | None = None):
    base = output / "jugar"
    verify(base / "index.pck", FINAL_062_SHA["index.pck"])
    temp.mkdir()
    if delta is None:
        delta = temp / "delta.zip"
        with urlopen(DELTA_063_URL, timeout=22) as response:
            data = response.read(DELTA_063_BYTES + 1)
        if len(data) != DELTA_063_BYTES:
            raise ValueError("Longitud inesperada del paquete 0.6.3")
        delta.write_bytes(data)
    verify(delta, DELTA_063_SHA)
    with ZipFile(delta) as z:
        files = {"index.pck.zst", "index.html"}
        if len(z.namelist()) != 2 or set(z.namelist()) != files:
            raise ValueError("Archivos no válidos en paquete 0.6.3")
        if sum(i.file_size for i in z.infolist()) > 200000:
            raise ValueError("Paquete 0.6.3 demasiado grande")
        for name in files:
            (temp / name).write_bytes(z.read(name))
    subprocess.run(["zstd", "-d", "-q", "-f", "--memory=256MB",
                    "--patch-from=" + str(base / "index.pck"), str(temp / "index.pck.zst"),
                    "-o", str(temp / "index.pck")], check=True, timeout=30)
    for name, expected in FINAL_063_SHA.items():
        verify(temp / name, expected)
    for name in FINAL_063_SHA:
        (temp / name).replace(base / name)
    page = (output / "index.html").read_text(encoding="utf-8").replace("0.6.2", "0.6.3").replace(
        "Se corrigieron el campo de nombre táctil y los símbolos del mapa. Antes de cerrar o recargar, usa Pausa → Guardar y volver al inicio.",
        "El guardado rápido protege la partida al recargar. Si el navegador bloquea el almacenamiento, Newen lo indica."
    )
    apk = "https://github.com/zulguin/newenaraucania/releases/download/newen-3d-0.6.3-android-qa/Newen_3D_0.6.3_QA_ARM64_NO_ACTUALIZABLE.apk"
    page = page.replace("Esta prueba no reemplaza la beta clásica ni instala una APK.", "Esta es la beta 3D pública. Puedes jugar desde el navegador o instalar la APK de prueba en Android.")
    page = page.replace(' · <a href="../">Volver a Newen</a></p>',
        ' <a class="play" href="' + apk + '">Descargar APK Android · 76 MB</a></p>'
        '<p>La APK es de prueba, para Android ARM64. Se instala aparte; no borres la app anterior si conservas una partida.</p>'
        '<p><a href="../#sugerencias">Reportar un error</a> · <a href="../">Volver a Newen</a></p>')
    (output / "index.html").write_text(page, encoding="utf-8")

DELTA_065_URL = 'https://raw.githubusercontent.com/zulguin/newenaraucania/d2ef208a5f8c7073460f9efd452505a47ef5d9ea/paquetes/0.6.5/Newen_065_Web_Delta.zip'
DELTA_065_BYTES = 104184
DELTA_065_SHA = 'fe7a85318392f12c27720713679a01f24189c3a217a87f9803df8bd4c7c01932'
FINAL_065_SHA = {'index.pck': 'c1a87d0c1184e4c8cd2c6b3bee1d315c2fed937ca696a995c1feb0eb9a265190', 'index.html': '751e1828a98218c700506970e37a4fa4544c1f50029c0cb4dc92b3d429deba46'}

def upgrade_065(output: Path, temp: Path, delta: Path | None = None):
    base = output / "jugar"
    verify(base / "index.pck", FINAL_063_SHA["index.pck"])
    temp.mkdir()
    if delta is None:
        delta = temp / "delta.zip"
        with urlopen(DELTA_065_URL, timeout=22) as response:
            data = response.read(DELTA_065_BYTES + 1)
        if len(data) != DELTA_065_BYTES:
            raise ValueError("Longitud inesperada del paquete 0.6.5")
        delta.write_bytes(data)
    verify(delta, DELTA_065_SHA)
    with ZipFile(delta) as z:
        files = {"index.pck.zst", "index.html"}
        if len(z.namelist()) != 2 or set(z.namelist()) != files:
            raise ValueError("Archivos no válidos en paquete 0.6.5")
        if sum(i.file_size for i in z.infolist()) > 1000000:
            raise ValueError("Paquete 0.6.5 demasiado grande")
        for name in files:
            (temp / name).write_bytes(z.read(name))
    subprocess.run(["zstd", "-d", "-q", "-f", "--memory=256MB",
                    "--patch-from=" + str(base / "index.pck"), str(temp / "index.pck.zst"),
                    "-o", str(temp / "index.pck")], check=True, timeout=30)
    for name, expected in FINAL_065_SHA.items():
        verify(temp / name, expected)
    for name in FINAL_065_SHA:
        (temp / name).replace(base / name)
    page = (output / "index.html").read_text(encoding="utf-8").replace("Beta 3D 0.6.3", "Beta 3D 0.6.5").replace("Beta de navegador 0.6.3", "Beta de navegador 0.6.5").replace(
        "El guardado rápido protege la partida al recargar.", "La beta prueba mejores rutas en Castilla y Galerías del Velo, y efectos nuevos en las definitivas de Cacu. El guardado rápido protege la partida al recargar."
    )
    (output / "index.html").write_text(page, encoding="utf-8")

DELTA_066_URL = 'https://raw.githubusercontent.com/zulguin/newenaraucania/adaeb43d430b4ada6e4f3c2ec5fd07794d2f30ec/paquetes/0.6.6/Newen_066_Web_Delta.zip'
DELTA_066_BYTES = 80578
DELTA_066_SHA = '8b9b5d335b10b3134a4e4ffa25c8f27731c9ed193ed8f0eb072a9939c35b36a8'
FINAL_066_SHA = {'index.pck': '5b69d6d43ab0284dd9578c33063b36e7e7f5a8aedbe4be42ba13d5885ef4c936', 'index.html': '669a0cf81300b05fb1079dacc6b272ab4e792d016654135bf16926dff0021224'}

def upgrade_066(output: Path, temp: Path, delta: Path | None = None):
    base = output / "jugar"
    verify(base / "index.pck", FINAL_065_SHA["index.pck"])
    temp.mkdir()
    if delta is None:
        delta = temp / "delta.zip"
        with urlopen(DELTA_066_URL, timeout=22) as response:
            data = response.read(DELTA_066_BYTES + 1)
        if len(data) != DELTA_066_BYTES:
            raise ValueError("Longitud inesperada del paquete 0.6.6")
        delta.write_bytes(data)
    verify(delta, DELTA_066_SHA)
    with ZipFile(delta) as z:
        files = {"index.pck.zst", "index.html"}
        if len(z.namelist()) != 2 or set(z.namelist()) != files:
            raise ValueError("Archivos no válidos en paquete 0.6.6")
        if sum(i.file_size for i in z.infolist()) > 1000000:
            raise ValueError("Paquete 0.6.6 demasiado grande")
        for name in files:
            (temp / name).write_bytes(z.read(name))
    subprocess.run(["zstd", "-d", "-q", "-f", "--memory=256MB",
                    "--patch-from=" + str(base / "index.pck"), str(temp / "index.pck.zst"),
                    "-o", str(temp / "index.pck")], check=True, timeout=30)
    for name, expected in FINAL_066_SHA.items():
        verify(temp / name, expected)
    for name in FINAL_066_SHA:
        (temp / name).replace(base / name)
    page = (output / "index.html").read_text(encoding="utf-8").replace(
        "Beta 3D 0.6.5", "Beta 3D 0.6.6"
    ).replace("Beta de navegador 0.6.5", "Beta de navegador 0.6.6").replace(
        "La beta prueba mejores rutas", "La Arena de Brasas vuelve a estar abierta, sin columnas. La beta prueba mejores rutas"
    )
    (output / "index.html").write_text(page, encoding="utf-8")

def install(site_root: Path, archive: Path | None = None, delta: Path | None = None, delta_062: Path | None = None, delta_063: Path | None = None, delta_065: Path | None = None, delta_066: Path | None = None):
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
            try:
                upgrade(cache / "staged", cache, delta)
            except (URLError, TimeoutError, OSError, ValueError, BadZipFile, subprocess.SubprocessError) as error:
                print("::warning::Newen 3D 0.6.1 no actualizado; se conserva la prueba 0.5.7:", error)
            else:
                try:
                    upgrade_062(cache / "staged", cache / "062", delta_062)
                except (URLError, TimeoutError, OSError, ValueError, BadZipFile, subprocess.SubprocessError) as error:
                    print("::warning::Newen 3D 0.6.2 no actualizado; se conserva la prueba 0.6.1:", error)
                else:
                    try:
                        upgrade_063(cache / "staged", cache / "063", delta_063)
                    except (URLError, TimeoutError, OSError, ValueError, BadZipFile, subprocess.SubprocessError) as error:
                        print("::warning::Newen 3D 0.6.3 no actualizado; se conserva la prueba 0.6.2:", error)
                    else:
                        try:
                            upgrade_065(cache / "staged", cache / "065", delta_065)
                        except (URLError, TimeoutError, OSError, ValueError, BadZipFile, subprocess.SubprocessError) as error:
                            print("::warning::Newen 3D 0.6.5 no actualizado; se conserva la prueba 0.6.3:", error)
                        else:
                            try:
                                upgrade_066(cache / "staged", cache / "066", delta_066)
                            except (URLError, TimeoutError, OSError, ValueError, BadZipFile, subprocess.SubprocessError) as error:
                                print("::warning::Newen 3D 0.6.6 no actualizado; se conserva la prueba 0.6.5:", error)
            (cache / "staged").rename(output)
    except (URLError, TimeoutError, OSError, ValueError, BadZipFile) as error:
        print("::warning::Newen 3D preview not refreshed; stable /juego/ unaffected:", error)
        return False
    return True


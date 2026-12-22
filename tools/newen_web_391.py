"""Promote verified Newen .391 without changing the save origin or downloads."""
import gzip
import json
import struct
import sys
from hashlib import file_digest, sha256
from pathlib import Path

site = Path(sys.argv[1])
play = site / 'prueba-3d/jugar'
pkg = Path(__file__).resolve().parent.parent / 'paquetes/web-391'
base_file = play / 'builds/web-000387/index.pck.gz'
channel = site / 'prueba-3d/web-version.json'
expected = {'schema': 1, 'channel': 'newen-3d-web', 'state': 'ready', 'build': 390}

def digest(data):
    return sha256(data).hexdigest()

assert json.loads(channel.read_text()) == expected
assert (play/'builds/web-000390/web390.blocks.gz').is_file()
with base_file.open('rb') as f:
    assert file_digest(f, 'sha256').hexdigest() == 'f25e0232d9a87c2a3856c9ae5dce7e2004cb2c8485402b725c72f7e84e4ca6f9'
base = gzip.decompress(base_file.read_bytes())
assert digest(base) == 'e58e0f3f04d33725ea4276a4910bcce927a212e9e4a594ed616e3a41d52acdb9'
delta = (pkg/'web391.blocks.gz').read_bytes()
assert len(delta) == 1492615 and digest(delta) == '6f5b2f72d0ff909230f88b1284ea13c4365be14421dba29e4a5ef845fa4bf8ea'
raw = gzip.decompress(delta)
assert raw[:4] == b'N391'
size, count = struct.unpack_from('<II', raw, 4)
assert size == 67311276 and 0 < count < 50000
target = bytearray()
at = 12
for _ in range(count):
    assert at + 8 <= len(raw)
    origin, n = struct.unpack_from('<II', raw, at)
    at += 8
    assert 0 < n <= size - len(target)
    if origin == 0xffffffff:
        assert at + n <= len(raw)
        target.extend(raw[at:at+n])
        at += n
    else:
        assert origin + n <= len(base)
        target.extend(base[origin:origin+n])
assert at == len(raw) and len(target) == size
assert digest(target) == 'a8118788d01a262130448f7c484bbe06f4f66313549ea05f5128fccd2b11a284'
del target, base, raw
current = play/'index.html'
assert digest(current.read_bytes()) == '39edc00d7854144d8c33a6653870e35d691e64e55367d2ecfa8aa9d662569396'
html = (pkg/'index.html').read_bytes()
assert digest(html) == '65faa67ac3d5b9bf8a62d93ec87da061d3b414c58e54b1cc75612e3ab6306ada'
assert b'data-newen-web-build="391"' in html and b'window.NewenSaveMirror' in html
dest = play/'builds/web-000391'
dest.mkdir()
(dest/'web391.blocks.gz').write_bytes(delta)
current.write_bytes(html)
old = 'Beta 3D .390:</strong> elige un solo accesorio de espalda: aro, capa o alas. Conserva tus partidas.'
new = 'Beta 3D .391:</strong> Nuevo modelo del Lobo del Eclipse con gruñido en Glaciares Antiguos. Conserva tus partidas.'
for p in (site/'index.html', site/'prueba-3d/index.html'):
    before = p.read_text()
    after = before.replace(old, new).replace('Web .390', 'Web .391')
    if after != before:
        p.write_text(after)
expected['build'] = 391
channel.write_text(json.dumps(expected))
total = sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total < 1_000_000_000, total
print('NEWEN_WEB_391_VERIFIED: exact pack, prior .390 assets intact, unchanged URLs:', total, 'bytes')


# Android 3D .391: publicly released with bit-identical APK to the
# owner-tested upgrade (SHA256 ac525db94d30446bf78102f5065f1c52d0d44d75c854d43fb209e7fa680a86ad).
# Preserve the browser save origin and the Windows destination.
old_apk = 'https://github.com/zulguin/newenaraucania/releases/download/newen-3d-0.6.3-android-qa/Newen_3D_0.6.3_QA_ARM64_NO_ACTUALIZABLE.apk'
new_apk = 'https://github.com/zulguin/newenaraucania/releases/download/v317.18.391/Newen-Araucania-317.18.391-beta-debug.apk'
for p in (site/'index.html', site/'prueba-3d/index.html'):
    before = p.read_text()
    if old_apk not in before:
        continue
    after = before.replace(old_apk, new_apk).replace('Descargar APK Android · 76 MB', 'Descargar APK Android .391 · 67 MB')
    after = after.replace('La versión ofrecida es Newen 3D 0.6.3, todavía en beta. La APK Android de prueba se instala aparte y no borra tus partidas clásicas.', 'Newen Survival 3D .391 está en beta pública. La APK actualiza la versión anterior con la firma original; guarda una copia de tu partida y no desinstales.')
    after = after.replace('Android: la APK de prueba es para equipos ARM64 y no se actualizará sola.', 'Android: comprueba nuevas versiones en Pausa → Buscar actualizaciones. Instala encima de la versión anterior.')
    after = after.replace('La APK es de prueba, para Android ARM64. Se instala aparte; no borres la app anterior si conservas una partida.', 'APK .391: instala encima de la versión anterior sin desinstalar. El propietario confirmó que conservó su personaje al actualizar.')
    after = after.replace('o instalar la APK de prueba en Android','o instalar la APK pública .391 en Android')
    assert old_apk not in after and new_apk in after
    p.write_text(after)
    print('NEWEN_ANDROID_391_DOWNLOAD_LINK', p)

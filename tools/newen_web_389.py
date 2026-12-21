"""Promote verified Newen .389 without changing the save origin or downloads."""
import gzip
import json
import struct
import sys
from hashlib import file_digest, sha256
from pathlib import Path

site = Path(sys.argv[1])
play = site / 'prueba-3d/jugar'
pkg = Path(__file__).resolve().parent.parent / 'paquetes/web-389'
base_file = play / 'builds/web-000387/index.pck.gz'
channel = site / 'prueba-3d/web-version.json'
expected = {'schema': 1, 'channel': 'newen-3d-web', 'state': 'ready', 'build': 388}

def digest(data):
    return sha256(data).hexdigest()

assert json.loads(channel.read_text()) == expected
assert (play/'builds/web-000388/web388.blocks.gz').is_file()
with base_file.open('rb') as f:
    assert file_digest(f, 'sha256').hexdigest() == 'f25e0232d9a87c2a3856c9ae5dce7e2004cb2c8485402b725c72f7e84e4ca6f9'
base = gzip.decompress(base_file.read_bytes())
assert digest(base) == 'e58e0f3f04d33725ea4276a4910bcce927a212e9e4a594ed616e3a41d52acdb9'
delta = (pkg/'web389.blocks.gz').read_bytes()
assert len(delta) == 414013 and digest(delta) == '77dff4b9cfcf6540a3b587dc92f41d652f86073f32427150ecad227140bc8b1e'
raw = gzip.decompress(delta)
assert raw[:4] == b'N389'
size, count = struct.unpack_from('<II', raw, 4)
assert size == 66227332 and 0 < count < 50000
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
assert digest(target) == 'fa8bba10d25090cea4a3db56f2da233da85a6554c19ff949fa62320714b6297a'
del target, base, raw
current = play/'index.html'
assert digest(current.read_bytes()) == '4c48b7159d74304e5d5996dbdfd119262bba834593a6b5dcc8908b8397e499d5'
html = (pkg/'index.html').read_bytes()
assert digest(html) == '8ac3c4aaad9600800526964f7f9c6eb8d3e85b2255e0a4a3a6ae2514f5dc0cfb'
assert b'data-newen-web-build="389"' in html and b'window.NewenSaveMirror' in html
dest = play/'builds/web-000389'
dest.mkdir()
(dest/'web389.blocks.gz').write_bytes(delta)
current.write_bytes(html)
old = 'Beta 3D .388:</strong> guardado manual, selector de personajes, copias portátiles y vistas de equipo y monturas en 3D.'
new = 'Beta 3D .389:</strong> armaduras renovadas de Originarios y Colonos, aros elementales y el aro animado de Cérbero. Conserva tus partidas.'
for p in (site/'index.html', site/'prueba-3d/index.html'):
    before = p.read_text()
    after = before.replace(old, new).replace('Web .388', 'Web .389')
    if after != before:
        p.write_text(after)
expected['build'] = 389
channel.write_text(json.dumps(expected))
total = sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total < 1_000_000_000, total
print('NEWEN_WEB_389_VERIFIED: exact pack, prior .388 assets intact, unchanged URLs:', total, 'bytes')

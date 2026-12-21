"""Promote the exact browser-tested boss and audio build. Native releases are untouched."""
from pathlib import Path
import hashlib, json, subprocess, sys, tempfile
from newen_web_387_shell import update

def sha(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

site = Path(sys.argv[1])
preview = site / 'prueba-3d'
game = preview / 'jugar'
engine = game / 'builds' / 'web-000386'
dest = game / 'builds' / 'web-000387'
pkg = Path(__file__).resolve().parent.parent / 'paquetes' / 'web-387'
m = json.loads((pkg / 'manifest.json').read_text())
version = preview / 'web-version.json'
opened = {'schema':1, 'channel':'newen-3d-web', 'state':'ready', 'build':386}
assert json.loads(version.read_text()) == opened
assert sha(engine / 'index.pck') == m['base_sha']
assert sha(engine / 'index.wasm') == m['engine_sha']
paths = sorted(pkg.glob('web387.zst.[0-9][0-9][0-9].b64'))
assert [p.name.removesuffix('.b64') for p in paths] == m['pieces']
dest.mkdir()
with tempfile.TemporaryDirectory(prefix='newen-web387-') as tmp:
    from base64 import b64decode
    delta = Path(tmp) / 'update.zst'
    delta.write_bytes(b''.join(b64decode(p.read_bytes().strip(), validate=True) for p in paths))
    assert sha(delta) == m['delta_sha']
    pack=Path(tmp)/'index.pck'
    subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={engine/"index.pck"}',str(delta),'-o',str(pack)],check=True,timeout=60)
    assert sha(pack) == m['new_sha']
    assert pack.stat().st_size == m['new_size']
    with (dest/'index.pck.gz').open('wb') as compressed:
        subprocess.run(['gzip','-n','-5','-c',str(pack)],stdout=compressed,check=True,timeout=45)
html = game / 'index.html'
page = html.read_text()
assert 'window.NewenSaveMirror' in page and 'newen-web-update-r1.js' in page
page = update(page)
assert hashlib.sha256(page.encode()).hexdigest() == m['new_html']
html.write_text(page)
for p in (site/'index.html', preview/'index.html'):
    text = p.read_text()
    text = text.replace('Beta 3D .386:</strong> pueblos más amplios, cruces sin botón y recompensas de combate más visibles.', 'Beta 3D .387:</strong> cinco jefes renovados, con sus propios sonidos y cañonazos en estéreo para el Caleuche.')
    text = text.replace('Web .386','Web .387').replace('94 MiB','78 MiB')
    p.write_text(text)
opened['build'] = 387
version.write_text(json.dumps(opened))
total = sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
print('Newen Web .387:', total, 'bytes; reutiliza el motor .386 sin duplicarlo')
assert total < 1_000_000_000, total
print('NEWEN_WEB_387_VERIFIED')

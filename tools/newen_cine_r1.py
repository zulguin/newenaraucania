"""Install optional cinematic extras without modifying the Godot package or saves."""
from hashlib import file_digest
import json
from pathlib import Path
import shutil
import sys

site = Path(sys.argv[1])
package = Path(__file__).resolve().parents[1] / 'paquetes/newen-cine-r1'
preview = site / 'prueba-3d'
play = preview / 'jugar'
pck = play / 'builds/web-000078/index.pck'
def digest(path):
    with path.open('rb') as f:
        return file_digest(f, 'sha256').hexdigest()

def insert_once(path, needle, replacement):
    doc = path.read_text(encoding='utf-8')
    if doc.count(needle) != 1:
        raise RuntimeError(f'Missing or duplicated anchor: {path.name}')
    path.write_text(doc.replace(needle, replacement, 1), encoding='utf-8')

assert digest(pck) == '4e5c8c90674d5d6ca411be135bf64e8a3d52aacdb3d845ab50300f217f549b6b'
assert digest(play / 'builds/web-000078/index.wasm') == 'ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0'
assert json.loads((preview / 'web-version.json').read_text())['build'] == 78
videos = json.loads((package / 'video.json').read_text())
target = preview / 'cine'
target.mkdir(exist_ok=False)
for name in ('newen-prologo-r1', 'newen-vado-r1'):
    meta = videos[name]
    chunks = sorted((package / 'chunks').glob(f'{name}.[0-9][0-9][0-9]'))
    assert [i.name for i in chunks] == [f'{name}.{n:03d}' for n in range(meta['chunks'])]
    output = target / f'{name}.mp4'
    with output.open('wb') as stream:
        for chunk in chunks:
            with chunk.open('rb') as source:
                shutil.copyfileobj(source, stream)
    assert output.stat().st_size == meta['bytes']
    assert digest(output) == meta['sha256']
shutil.copyfile(package / 'index.html', target / 'index.html')
insert_once(preview / 'index.html', '<main>', '<main><p><a href="cine/index.html">Ver las cinemáticas de Newen: prólogo y Guerra del Vado</a> (opcional).</p>')
insert_once(play / 'index.html',
    '<p id="newen-release-status" role="status" aria-live="polite">Aún sin comprobar.</p>',
    '<p id="newen-release-status" role="status" aria-live="polite">Aún sin comprobar.</p>\n'
    '      <p><a href="../cine/index.html" target="_blank" rel="noopener">Ver cinemáticas de Newen (nueva pestaña)</a></p>')
assert sum(p.stat().st_size for p in site.rglob('*') if p.is_file()) < 1_000_000_000
print('NEWEN_CINE_R1_VERIFIED: two verified optional videos, original .078 game package unchanged')

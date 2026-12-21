"""Publish the tested .386 web payload without changing Android or Windows."""
from pathlib import Path
import hashlib, json, shutil, subprocess, sys, tempfile

def sha(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

site = Path(sys.argv[1])
preview = site / 'prueba-3d'
game = preview / 'jugar'
prev = game / 'builds' / 'web-000078'
next_build = game / 'builds' / 'web-000386'
pkg = Path(__file__).resolve().parent.parent / 'paquetes' / 'web-386'
old = {'schema':1,'channel':'newen-3d-web','state':'ready','build':78}
assert json.loads((preview/'web-version.json').read_text()) == old
assert sha(prev/'index.pck') == '4e5c8c90674d5d6ca411be135bf64e8a3d52aacdb3d845ab50300f217f549b6b'
assert sha(prev/'index.wasm') == 'ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0'
assert sha(prev/'index.js') == 'c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16'
next_build.mkdir()
with tempfile.TemporaryDirectory(prefix='newen-web386-') as tmp:
    paths = sorted(pkg.glob('web386.zst.[0-9][0-9][0-9]'))
    m = json.loads((pkg/'verify.json').read_text())
    assert [p.name for p in paths] == m['parts']
    d = Path(tmp)/'update.zst'
    with d.open('wb') as f:
        for p in paths:
            f.write(p.read_bytes())
    assert sha(d) == m['delta']
    subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={prev/"index.pck"}',str(d),'-o',str(next_build/'index.pck')],check=True,timeout=60)
assert sha(next_build/'index.pck') == '92f724e09c73fdb01700cff2fe4c06976098bb12b835dbd2a5fe4dc1a3c7e2a0'
assert (next_build/'index.pck').stat().st_size == 65945548
for n in ('index.js','index.wasm','index.audio.position.worklet.js','index.audio.worklet.js','index.png','index.icon.png','index.apple-touch-icon.png'):
    shutil.copyfile(prev/n,next_build/n)
html = game/'index.html'
page = html.read_text()
assert page.count('data-newen-web-build="78"') == 1 and page.count('49433160') == 1
assert 'window.NewenSaveMirror' in page and 'newen-web-update-r1.js' in page
page = page.replace('data-newen-web-build="78"','data-newen-web-build="386"').replace('web-000078','web-000386').replace('49433160','65945548')
assert hashlib.sha256(page.encode()).hexdigest() == m['index']
html.write_text(page)
for p in (site/'index.html', preview/'index.html'):
    s=p.read_text()
    s=s.replace('Beta 3D .078:</strong> seguimos puliendo los modelos, las armaduras y las skins.', 'Beta 3D .386:</strong> pueblos más amplios, cruces sin botón y recompensas de combate más visibles.')
    s=s.replace('0.7.8','Web .386').replace('78 MiB','94 MiB')
    if p.parent==preview:
        s=s.replace('22 héroes con modelos 3D, armaduras ajustadas, skins y música de menú en estéreo.', 'Pueblos ampliados, pasos que se cruzan caminando y nuevos avisos para entradas peligrosas.')
    p.write_text(s)
old['build']=386
(preview/'web-version.json').write_text(json.dumps(old))
# Retire only the unused, unversioned 0.6.6 runtime from the staging tree.
# Current and .078 players both load immutable versioned URLs, never these.
obsolete = game / 'index.pck'
if obsolete.is_file():
    assert sha(obsolete) == '5b69d6d43ab0284dd9578c33063b36e7e7f5a8aedbe4be42ba13d5885ef4c936'
    obsolete.unlink()
    for name in ('index.wasm', 'index.js', 'index.audio.position.worklet.js', 'index.audio.worklet.js'):
        copy = game / name
        if copy.is_file():
            assert sha(copy) == sha(prev / name)
            copy.unlink()
assert (prev/'index.pck').is_file() and (prev/'index.wasm').is_file()
total = sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
print('Newen web payload after removing unused runtime:', total, 'bytes')
assert total < 1_000_000_000, total
print('NEWEN_WEB_386_VERIFIED: tested shell, exact pack, safe same-origin updates; Android and Windows untouched.')

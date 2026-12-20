"""Install the exact tested Newen .078 web beta; no APK or classic save changes."""
from pathlib import Path
import hashlib, json, re, shutil, subprocess, sys
from zipfile import ZipFile

def verify(p, expected):
    with p.open("rb") as f:
        actual = hashlib.file_digest(f, "sha256").hexdigest()
    if actual != expected:
        raise ValueError(f"Unexpected checksum for {p.name}: {actual}")
def edit(s, old, new):
    if s.count(old) != 1:
        raise ValueError(f"Expected one match for {old[:120]}")
    return s.replace(old, new, 1)

site=Path(sys.argv[1])
pkg=Path(__file__).resolve().parent.parent/'paquetes/web-078'
preview=site/'prueba-3d'
game=preview/'jugar'
out=game/'builds/web-000078'
base_sha='5b69d6d43ab0284dd9578c33063b36e7e7f5a8aedbe4be42ba13d5885ef4c936'
new_sha='4e5c8c90674d5d6ca411be135bf64e8a3d52aacdb3d845ab50300f217f549b6b'
import tempfile
cache=tempfile.TemporaryDirectory(prefix='newen-078-')
def assemble(name):
    files=sorted(pkg.glob(f"{name}.[0-9][0-9][0-9]"))
    assert files and len(files)<65
    target=Path(cache.name)/name
    with target.open("wb") as dest:
        for f in files:
            assert f.stat().st_size<=43776
            dest.write(f.read_bytes())
    return target
delta=assemble("index.zst")
gallery_file=assemble("gallery.zip")
verify(game/'index.pck',base_sha)
verify(delta,'1fccbd6995081a0019918d19d7d654444052792cf4c3834dd2513276271b4067')
verify(gallery_file,'092a5087c81d7ffcffd4ef50c641635f6d984a1bde80975eb7f9d43ee5c1bc11')
out.mkdir(parents=True,exist_ok=False)
subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={game/"index.pck"}',str(delta),'-o',str(out/'index.pck')],check=True,timeout=45)
verify(out/'index.pck',new_sha)
for n in ('index.js','index.wasm','index.audio.position.worklet.js','index.audio.worklet.js','index.png','index.icon.png','index.apple-touch-icon.png'):
    shutil.copyfile(game/n,out/n)
verify(out/'index.wasm','ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0')
verify(out/'index.js','c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16')
for n in ('index.html','newen-web-update-r1.css','newen-web-update-r1.js'):
    shutil.copyfile(pkg/n,game/n)
assert 'data-newen-web-build="78"' in (game/'index.html').read_text()
assert json.loads((pkg/'web-version.json').read_text())=={'schema':1,'channel':'newen-3d-web','state':'ready','build':78}
shutil.copyfile(pkg/'web-version.json',preview/'web-version.json')
start=(preview/'index.html').read_text()
start=start.replace('0.6.6','0.7.8')
start=start.replace('Cerca de 85 MiB','Cerca de 78 MiB').replace('cerca de 85 MiB','cerca de 78 MiB')
start=start.replace('<main>','<main><p><strong>Novedad:</strong> 22 héroes con modelos 3D, armaduras ajustadas, skins y música de menú en estéreo. Pruébala gratis en el navegador; no instala la APK.</p>',1)
assert '0.7.8' in start and 'jugar/index.html' in start
(preview/'index.html').write_text(start)
page=site/'index.html'
html=page.read_text()
assets=site/'portal/personajes-godot-078'
assets.mkdir(parents=True,exist_ok=False)
ids=[]
with ZipFile(gallery_file) as gallery:
    def card(m):
        hero=m[1]
        name=f'{hero}.webp'
        relative=f'portal/personajes-godot-078/{name}'
        data=gallery.read(relative)
        assert data[0:4]==b'RIFF' and data[8:12]==b'WEBP' and len(data)<100000
        (assets/name).write_bytes(data)
        ids.append(hero)
        return f'<img src="{relative}" data-game="{relative}"'
    html=re.sub(r'<img src="portal/personajes-hd/([a-z_]+)-gear\.webp"',card,html)
assert len(ids)==len(set(ids))==22
html=edit(html,'Conoce los héroes de Newen y elige tu bando. Estas imágenes muestran el arte de referencia; el selector de la beta actual está en 3D.',
    'Conoce a los 22 héroes de Newen. Compara el acabado del selector 3D con el arte de referencia de cada bando.')
html=edit(html,'<button type="button" data-look="gear" aria-pressed="true">Con equipo</button><button type="button" data-look="base" aria-pressed="false">Vista base</button>',
    '<button type="button" data-look="game" aria-pressed="true">En el juego · 3D</button><button type="button" data-look="gear" aria-pressed="false">Arte con equipo</button><button type="button" data-look="base" aria-pressed="false">Arte base</button>')
html=edit(html,'portal/newen.js?v=378-hd2','portal/newen.js?v=elenco-078')
html=edit(html,'<h3>Sugerencias y errores</h3>','<h3>Sugerencias y errores</h3><p><strong>Beta 3D .078:</strong> seguimos puliendo los modelos, las armaduras y las skins. Cuéntanos con qué personaje jugaste y qué cambiarías.</p>')
js=site/'portal/newen.js'
js.write_text(edit(js.read_text(),'if (look!=="base" && look!=="gear") return;','if (!["base", "gear", "game"].includes(look)) return;'))
page.write_text(html)
assert sum(p.stat().st_size for p in site.rglob('*') if p.is_file())<1_000_000_000
print('NEWEN_WEB_078_VERIFIED: 22 portraits, exact game and safe reload notice')

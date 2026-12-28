"""Same-origin public preview .640, keeping stable .420 and native downloads untouched."""
from pathlib import Path
import hashlib,json,re,sys,urllib.request,tempfile
site=Path(sys.argv[1]); stable=site/'prueba-3d'; game=stable/'jugar'
raw_commit='cfde4164ccc440e4b1f09285e69216e4f38ca3bc'
assert re.fullmatch(r'[0-9a-f]{40}',raw_commit)
raw='https://raw.githubusercontent.com/zulguin/newenaraucania/'+raw_commit+'/'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert (stable/'web-version.json').is_file()
assert json.loads((stable/'web-version.json').read_text())=={'schema':1,'channel':'newen-3d-web','state':'ready','build':420}
assert sha((game/'index.html').read_bytes())=='321379acdcc04f2d8f00e6285feb08b44d24416b713a4f2aeb5539314c284616'
assert sha((game/'builds/web-000386/index.wasm').read_bytes())=='ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0'
assert sha((game/'builds/web-000386/index.js').read_bytes())=='c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16'
assert sha((game/'newen-web-update-r1.js').read_bytes())=='566192af3e8bb8a67f90e005fb6aaaab3555b7c82ed02fdd9f86a4350d285f9c'
assert sha((game/'index.icon.png').read_bytes())=='bc26223a1661c9b5b51213bde9b13a7490ae8bcdff28371dcd67df3c77552a0a'
def get(name,limit,digest):
    with urllib.request.urlopen(urllib.request.Request(raw+name,headers={'User-Agent':'Newen-Web-640-preview'}),timeout=30) as f:
        b=f.read(limit+1)
    assert len(b)<=limit and sha(b)==digest
    return b
html=get('index.html',13000,'fb03ac75796cce864274046e83a8ea38a21778d7f0907ac66835b56e71bc8bf4').decode('utf-8')
feed=get('web-version.json',1000,'c5d34fbd4e46c5c73098893c1b05dc68bdcc62bd6205f5b4793c0f1713c942aa')
assert 'window.NewenSaveMirror' in html and 'data-newen-web-build="640"' in html
# Reuse the exact original engine, icons, updater and cinematics under the same website origin.
for old,new in [
 ('href="index.icon.png"','href="../../prueba-3d/jugar/index.icon.png"'),
 ('href="index.apple-touch-icon.png"','href="../../prueba-3d/jugar/index.apple-touch-icon.png"'),
 ('href="newen-web-update-r1.css"','href="../../prueba-3d/jugar/newen-web-update-r1.css"'),
 ('src="index.png"','src="../../prueba-3d/jugar/index.png"'),
 ('href="../cine/index.html"','href="../../prueba-3d/cine/index.html"'),
 ('src="newen-web-update-r1.js"','src="../../prueba-3d/jugar/newen-web-update-r1.js"'),
 ('src="builds/web-000386/index.js"','src="../../prueba-3d/jugar/builds/web-000386/index.js"'),
 ('"executable":"builds/web-000386/index"','"executable":"../../prueba-3d/jugar/builds/web-000386/index"'),
 ('"builds/web-000386/index.wasm":32012415','"../../prueba-3d/jugar/builds/web-000386/index.wasm":32012415'),
 ("fetch('builds/web-000640-opt/' + file)","fetch('"+raw+"' + file, {mode:'cors', credentials:'omit'})"),
]:
    assert html.count(old)==1,old
    html=html.replace(old,new)
assert 'c42afbccade7ece60328e6b0e5b5ed4cc89f9e3fd72c8f52e5dff7a5f31ea368' in html
landing="""<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="../prueba-3d/jugar/index.icon.png"><title>Newen Survival · Vista previa 3D .640</title><style>html{color-scheme:dark}body{font-family:system-ui,sans-serif;background:#07131e;color:#f8e9c9;margin:0;min-height:100vh;display:grid;place-items:center}main{max-width:48rem;padding:2rem;margin:1rem;border:1px solid #b89759;border-radius:1rem;background:#102435}h1{color:#eaca85;line-height:1.1}p,li{line-height:1.6}a{display:inline-block;padding:.8rem 1rem;border-radius:.5rem;border:1px solid #ab8745;color:#f8e9c9;font-weight:600;text-decoration:none;margin:.5rem .3rem .1rem 0}.go{background:#23565b;border-color:#7bd1cd}small{color:#adbac5}</style><main><img src="../prueba-3d/jugar/index.icon.png" alt="Newen Survival" width="96" height="96"><h1>Vista previa pública .640</h1><p>Modelos 3D actualizados y nitidez nueva en el perfil Normal (resolución física, suavizado 2×). Esta es una <strong>versión experimental de navegador</strong>, no sustituye Web .420 ni la APK oficial.</p><ul><li>Descarga inicial de los bloques: <strong>322 MB</strong>, recomendamos Wi-Fi.</li><li>El paquete reconstruido ocupa 465 MB antes de cargarlo. El rendimiento y memoria de móviles físicos aún no están verificados.</li><li>Guarda y crea una copia de partida en la versión actual. No abras simultáneamente .420 y .640; comparten el guardado en el mismo sitio. Una partida modificada en .640 podría no ser compatible al volver atrás; conserva tu copia anterior.</li></ul><a class="go" href="jugar/index.html?actualizar=640">Probar .640</a><a href="../prueba-3d/jugar/index.html">Seguir en Web .420</a><a href="../">Sitio oficial</a><p><small>Victoria Interactive Game Studios · Vista previa de Newen. Los bloques se sirven desde un commit verificado de GitHub; el juego comprueba la huella del paquete completo antes de abrir.</small></p></main></html>"""
target=site/'prueba640'; assert not target.exists()
before=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert before+len(html.encode())+len(feed)+len(landing.encode())<1_000_000_000
# No existing site file modified. Write only after all validation and cap checks.
with tempfile.TemporaryDirectory(prefix='newen-preview640-') as tmp:
    staged=Path(tmp)/'prueba640';(staged/'jugar').mkdir(parents=True)
    (staged/'index.html').write_text(landing,encoding='utf-8')
    (staged/'jugar/index.html').write_text(html,encoding='utf-8')
    (staged/'web-version.json').write_bytes(feed)
    import shutil
    shutil.copytree(staged,target)
assert sha((game/'index.html').read_bytes())=='321379acdcc04f2d8f00e6285feb08b44d24416b713a4f2aeb5539314c284616'
assert json.loads((stable/'web-version.json').read_text())['build']==420
total=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total<1_000_000_000
print('PREVIEW640_PAGE_STAGED',raw_commit,'site bytes',total,'added bytes',total-before,'preview html sha',sha(html.encode()))

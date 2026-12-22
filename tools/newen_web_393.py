"""Promote the owner-approved game pack on the existing Web channel.
Usage: python tools/newen_web_393.py _site /tmp/verified-newen393.pck
The PCK is reconstructed upstream from the same immutable data used for Android.
Android now links to the physically verified .393; Windows URL unchanged. Previous compressed blocks remain reachable
for tabs still loading an older Web shell; the new shell downloads one base/patch
and starts exactly one new PCK.
"""
from pathlib import Path
import sys,gzip,hashlib,struct,json
site=Path(sys.argv[1]);target=Path(sys.argv[2]).read_bytes()
play=site/'prueba-3d/jugar';channel=site/'prueba-3d/web-version.json'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert len(target)==77364580 and sha(target)=='8aded01c4a2e8f09b6e6d661ffa938a3ad4a30777c9ac1689f1e6c8109fac2da'
assert json.loads(channel.read_text())=={'schema':1,'channel':'newen-3d-web','state':'ready','build':391}
current=play/'index.html'
assert sha(current.read_bytes())=='65faa67ac3d5b9bf8a62d93ec87da061d3b414c58e54b1cc75612e3ab6306ada'
base_file=play/'builds/web-000387/index.pck.gz'
assert sha(base_file.read_bytes())=='f25e0232d9a87c2a3856c9ae5dce7e2004cb2c8485402b725c72f7e84e4ca6f9'
b=gzip.decompress(base_file.read_bytes())
assert len(b)==66176652 and sha(b)=='e58e0f3f04d33725ea4276a4910bcce927a212e9e4a594ed616e3a41d52acdb9'
# Deterministic exact block construction tested on the .393 Web candidate.
anchors={}
for p in range(0,len(b)-32,1024):
    anchors[b[p:p+32]]=p
entries=[];pos=0;end=0
while pos+32<=len(target):
    src=anchors.get(target[pos:pos+32])
    if src is None: pos+=16;continue
    maxn=min(len(b)-src,len(target)-pos); n=32
    while n+1024<=maxn and b[src+n:src+n+1024]==target[pos+n:pos+n+1024]:n+=1024
    while n+16<=maxn and b[src+n:src+n+16]==target[pos+n:pos+n+16]:n+=16
    if n<256:pos+=16;continue
    while pos>end and src>=16 and pos-16>=end and b[src-16:src]==target[pos-16:pos]:
        src-=16;pos-=16;n+=16
    if pos>end:entries.append((0xffffffff,pos-end,target[end:pos]))
    entries.append((src,n,b''))
    end=pos+n;pos=end
if end<len(target):entries.append((0xffffffff,len(target)-end,target[end:]))
assert len(entries)==977
raw=struct.pack('<4sII',b'N393',len(target),len(entries))+b''.join(struct.pack('<II',s,n)+d for s,n,d in entries)
delta=gzip.compress(raw,compresslevel=9,mtime=0)
decoded=gzip.decompress(delta)
assert decoded==raw
at=12; rebuilt=bytearray()
for _ in entries:
    src,n=struct.unpack_from('<II',decoded,at);at+=8
    assert n>0 and len(rebuilt)+n<=len(target)
    if src==0xffffffff:
        assert at+n<=len(decoded);rebuilt.extend(decoded[at:at+n]);at+=n
    else:
        assert src+n<=len(b);rebuilt.extend(b[src:src+n])
assert at==len(decoded) and rebuilt==target
print('Web .393 exact target verified; gzip transport bytes/hash:',len(delta),sha(delta))
out=play/'builds/web-000393'
assert not out.exists();out.mkdir()
(out/'web393.blocks.gz').write_bytes(delta)
html=Path(__file__).resolve().parent.parent/'paquetes/web-393/index.html'
assert sha(html.read_bytes())=='2ef7f64d104796b37d313181d5afe5b7dab2f295a56622486b5e72dbda9fa0c7'
assert b'data-newen-web-build="393"' in html.read_bytes()
# only one new load path; no second engine, full duplicate PCK or classic runtime
assert len(list(out.iterdir()))==1
current.write_bytes(html.read_bytes())
for p in [site/'index.html',site/'prueba-3d/index.html']:
    before=p.read_text()
    text=before.replace('Beta 3D .391:</strong> Nuevo modelo del Lobo del Eclipse con gruñido en Glaciares Antiguos. Conserva tus partidas.','Beta web 3D .393:</strong> Caminos conectados, nuevos paisajes, poderes, cinemáticas de los guardianes y guardado compatible. Conserva tus partidas.')
    text=text.replace('Beta 3D Web .391','Beta 3D Web .393').replace('Beta de navegador Web .391.','Beta de navegador Web .393.')
    # Android .393 is the exact signed APK already tested by the owner on his Android.
    # Keep the Windows link and Web pack/channel unchanged.
    old_apk='https://github.com/zulguin/newenaraucania/releases/download/v317.18.391/Newen-Araucania-317.18.391-beta-debug.apk'
    new_apk='https://github.com/zulguin/newenaraucania/releases/download/v317.18.393/Newen-Araucania-317.18.393-beta-debug.apk'
    assert old_apk in text
    text=text.replace(old_apk,new_apk).replace('Descargar APK Android .391 · 67 MB','Descargar APK Android .393 · 75,5 MB')
    text=text.replace('Newen Survival 3D .391 está en beta pública.','Newen Survival 3D .393 está en beta pública.')
    text=text.replace('o instalar la APK pública .391 en Android','o instalar la APK pública .393 en Android')
    text=text.replace('APK .391: instala encima','APK .393: instala encima')
    text=text.replace('Android: comprueba nuevas versiones en Pausa → Buscar actualizaciones.','Android: comprueba nuevas versiones en el menú de inicio o en Pausa → Buscar actualizaciones.')
    text=text.replace('En celular, gira a horizontal.','En celular, puedes jugar en vertical u horizontal.')
    assert old_apk not in text and new_apk in text and 'Descargar APK Android .393 · 75,5 MB' in text
    p.write_text(text)
channel.write_text(json.dumps({'schema':1,'channel':'newen-3d-web','state':'ready','build':393}))
assert (play/'builds/web-000386/index.wasm').stat().st_size==32012415
# Retire only unreferenced, verified full packs from the generated Pages artifact.
# Current .393 and open .389--.391 tabs use the shared .387 compressed base
# and their own small build delta; keep every shared engine and delta intact.
# The historical build inputs remain in Git and the release archive.
references = list(site.rglob('*.html')) + list(site.rglob('*.js')) + list(site.rglob('*.json'))
for build, expected, expected_size in (
    ('web-000078','4e5c8c90674d5d6ca411be135bf64e8a3d52aacdb3d845ab50300f217f549b6b',49433160),
    ('web-000386','92f724e09c73fdb01700cff2fe4c06976098bb12b835dbd2a5fe4dc1a3c7e2a0',65945548),
):
    obsolete = play/'builds'/build/'index.pck'
    needle = (build+'/index.pck').encode()
    referenced = [p for p in references if needle in p.read_bytes()]
    if referenced:
        print('Keep historically referenced pack',obsolete,referenced)
        continue
    if obsolete.is_file():
        assert obsolete.stat().st_size==expected_size and sha(obsolete.read_bytes())==expected
        obsolete.unlink()
        print('RETIRED_DUPLICATE_FULL_PACK', build, expected_size)
assert base_file.is_file() and (play/'builds/web-000391/web391.blocks.gz').is_file()
total=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total<1_000_000_000,total
print('NEWEN_WEB_393_VERIFIED; source SHA:',sha(target),'published bytes:',total)

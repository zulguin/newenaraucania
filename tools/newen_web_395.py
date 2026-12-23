"""Public Web .395 only: preserve saves and native release links."""
from pathlib import Path
import subprocess,sys,hashlib,urllib.request,base64
base=Path(sys.argv[2]); assert hashlib.sha256(base.read_bytes()).hexdigest()=='5984a132b1c37dd2612ebc6d1899e78540789f6576e3aec61ac37e40b680de24'
delta=base.parent/'delta395.zst'; rebuilt=base.parent/'web395.pck'
url='https://raw.githubusercontent.com/zulguin/newenaraucania/c39236b2de334ad136ef33e862e1d1d8b5127acd/qa-inplace-395/combate395.zst.b64'
for attempt in range(3):
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Newen-Web-395-builder'}),timeout=60) as f: data=base64.b64decode(f.read(),validate=True)
        break
    except Exception:
        if attempt==2: raise
assert len(data)==876298 and hashlib.sha256(data).hexdigest()=='cc02b021cf435737fc5e138739b62be14d0ab7b726553c7a89032e90c0774ce2'
delta.write_bytes(data)
subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={base}',str(delta),'-o',str(rebuilt)],check=True)
sys.argv[2]=str(rebuilt)
from pathlib import Path
import sys,gzip,hashlib,struct,json
site=Path(sys.argv[1]);target=Path(sys.argv[2]).read_bytes()
play=site/'prueba-3d/jugar';channel=site/'prueba-3d/web-version.json'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert len(target)==81957380 and sha(target)=='58a750a4dffa5788b1e753161213200215352496cbc4e539d7b4a190b67a9e06'
assert json.loads(channel.read_text())=={'schema':1,'channel':'newen-3d-web','state':'ready','build':394}
current=play/'index.html'
assert sha(current.read_bytes())=='4be6c2e32d2deec4195a976bd7e5f3e808d1543c07417431d2f1620b82ddc2c3'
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
assert 0<len(entries)<10000
raw=struct.pack('<4sII',b'N395',len(target),len(entries))+b''.join(struct.pack('<II',s,n)+d for s,n,d in entries)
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
print('Web .395 exact target verified; gzip transport bytes/hash:',len(delta),sha(delta))
out=play/'builds/web-000395'
assert not out.exists();out.mkdir()
(out/'web395.blocks.gz').write_bytes(delta)
# Keep old native downloads and the official updater channel untouched.
html=current.read_text().replace('data-newen-web-build="394"','data-newen-web-build="395"').replace('web-000394','web-000395').replace('web394.blocks.gz','web395.blocks.gz').replace('N394','N395').replace('81352836',str(len(target))).replace('5984a132b1c37dd2612ebc6d1899e78540789f6576e3aec61ac37e40b680de24',sha(target)).replace('boot394','boot395')
assert sha(html.encode())=='588317b0c3ac57d06df3a539c969ebc07fa85e22d1d3592a974f4ac4ab3d15f0'
assert sha(delta)=='3097b9bc648cb8d5eb23c735cadac6ba9d78b2b7f8eeedfe4ebb6f2af029c82e'
assert len(list(out.iterdir()))==1
current.write_text(html)
for p in [site/'index.html',site/'prueba-3d/index.html']:
    before=p.read_text()
    text=before.replace('Beta web 3D .394:</strong> Mazmorra secreta del Mundo 4, seis nuevos enemigos, montura OVNI pilotable, combate mejorado y cinemáticas. Conserva tus partidas.','Beta web 3D .395:</strong> Pueblos más amplios, caminos conectados, tutorial renovado, inventario visual y selección de rival. Conserva tus partidas.')
    text=text.replace('Beta 3D Web .394','Beta 3D Web .395').replace('Beta de navegador Web .394.','Beta de navegador Web .395.')
    text=text.replace('Newen Survival 3D Web .394 está en beta pública.','Newen Survival 3D Web .395 está en beta pública.')
    assert 'https://github.com/zulguin/newenaraucania/releases/download/v317.18.393/Newen-Araucania-317.18.393-beta-debug.apk' in text
    p.write_text(text)
channel.write_text(json.dumps({'schema':1,'channel':'newen-3d-web','state':'ready','build':395}))
assert (play/'builds/web-000386/index.wasm').stat().st_size==32012415
assert base_file.is_file() and (play/'builds/web-000394/web394.blocks.gz').is_file()
total=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total<1_000_000_000,total
print('NEWEN_WEB_395_VERIFIED; source SHA:',sha(target),'published bytes:',total,'html:',sha(html.encode()),'blocks:',sha(delta))

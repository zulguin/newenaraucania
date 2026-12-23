"""Public Web .394 only: preserve prior saves and native release links."""
from pathlib import Path
import subprocess,sys,hashlib,urllib.request
base=Path(sys.argv[2]); assert hashlib.sha256(base.read_bytes()).hexdigest()=='8aded01c4a2e8f09b6e6d661ffa938a3ad4a30777c9ac1689f1e6c8109fac2da'
delta=base.parent/'delta394.zst'; rebuilt=base.parent/'web394.pck'
url='https://raw.githubusercontent.com/zulguin/newenaraucania/0a1dd7a113171d3f35b73fe386d94e49d72db69e/qa-inplace-394/android394.zst'
for attempt in range(3):
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Newen-Web-394-builder'}),timeout=60) as f: data=f.read()
        break
    except Exception:
        if attempt==2: raise
assert len(data)==4363727 and hashlib.sha256(data).hexdigest()=='6d2ffdb01a707f93909773bc5e1a2617732a1e7c02ae686832066ccd3e2fdbff'
delta.write_bytes(data)
subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={base}',str(delta),'-o',str(rebuilt)],check=True)
sys.argv[2]=str(rebuilt)
from pathlib import Path
import sys,gzip,hashlib,struct,json
site=Path(sys.argv[1]);target=Path(sys.argv[2]).read_bytes()
play=site/'prueba-3d/jugar';channel=site/'prueba-3d/web-version.json'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert len(target)==81352836 and sha(target)=='5984a132b1c37dd2612ebc6d1899e78540789f6576e3aec61ac37e40b680de24'
assert json.loads(channel.read_text())=={'schema':1,'channel':'newen-3d-web','state':'ready','build':393}
current=play/'index.html'
assert sha(current.read_bytes())=='2ef7f64d104796b37d313181d5afe5b7dab2f295a56622486b5e72dbda9fa0c7'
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
assert len(entries)==975
raw=struct.pack('<4sII',b'N394',len(target),len(entries))+b''.join(struct.pack('<II',s,n)+d for s,n,d in entries)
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
print('Web .394 exact target verified; gzip transport bytes/hash:',len(delta),sha(delta))
out=play/'builds/web-000394'
assert not out.exists();out.mkdir()
(out/'web394.blocks.gz').write_bytes(delta)
# Keep old native downloads and the official updater channel untouched.
html=current.read_text().replace('data-newen-web-build="393"','data-newen-web-build="394"').replace('web-000393','web-000394').replace('web393.blocks.gz','web394.blocks.gz').replace('N393','N394').replace('77364580',str(len(target))).replace('8aded01c4a2e8f09b6e6d661ffa938a3ad4a30777c9ac1689f1e6c8109fac2da',sha(target)).replace('boot393','boot394')
assert sha(html.encode())=='4be6c2e32d2deec4195a976bd7e5f3e808d1543c07417431d2f1620b82ddc2c3'
assert sha(delta)=='3339441869bcb041aaae98d6d79539e54d08042d22887b4980e9fa47872d1dfa'
assert len(list(out.iterdir()))==1
current.write_text(html)
for p in [site/'index.html',site/'prueba-3d/index.html']:
    before=p.read_text()
    text=before.replace('Beta web 3D .393:</strong> Caminos conectados, nuevos paisajes, poderes, cinemáticas de los guardianes y guardado compatible. Conserva tus partidas.','Beta web 3D .394:</strong> Mazmorra secreta del Mundo 4, seis nuevos enemigos, montura OVNI pilotable, combate mejorado y cinemáticas. Conserva tus partidas.')
    text=text.replace('Beta 3D Web .393','Beta 3D Web .394').replace('Beta de navegador Web .393.','Beta de navegador Web .394.')
    text=text.replace('Newen Survival 3D .393 está en beta pública.','Newen Survival 3D Web .394 está en beta pública.')
    assert 'https://github.com/zulguin/newenaraucania/releases/download/v317.18.393/Newen-Araucania-317.18.393-beta-debug.apk' in text
    p.write_text(text)
channel.write_text(json.dumps({'schema':1,'channel':'newen-3d-web','state':'ready','build':394}))
assert (play/'builds/web-000386/index.wasm').stat().st_size==32012415
assert base_file.is_file() and (play/'builds/web-000393/web393.blocks.gz').is_file()
total=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total<1_000_000_000,total
print('NEWEN_WEB_394_VERIFIED; source SHA:',sha(target),'published bytes:',total)

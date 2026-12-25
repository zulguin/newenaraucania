"""Publish Web .420 only; preserve save origin, Android download/feed, and rolling rollback."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import gzip, hashlib, json, struct, subprocess, sys, urllib.request
site=Path(sys.argv[1]); prior=Path(sys.argv[2])
SHA395='58a750a4dffa5788b1e753161213200215352496cbc4e539d7b4a190b67a9e06'
SHA420='a0b0d50bdb000a74227226872d73e1091ca59916358d1b19087dfe495ab8ff8c'
SHADELTA='313bcc24c17435d21c686f7bb99e258f081c725fe07981f9c5cf3ee2b9a3c059'
DATA_COMMIT='358854904be28b1108c5c931e99c70b88c2171d4'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(prior.read_bytes())==SHA395 and prior.stat().st_size==81957380
delta=prior.parent/'delta420.zst'; target_path=prior.parent/'web420.pck'
def fetch_part(i):
    url=f'https://raw.githubusercontent.com/zulguin/newenaraucania/{DATA_COMMIT}/qa-inplace-420/delta.{i:02d}'
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Newen-Web-420-builder'}),timeout=60) as f:
                data=f.read()
            assert len(data)==(393216 if i<46 else 362409)
            return data
        except Exception:
            if attempt==2:raise
if len(sys.argv)==4:
    parts=Path(sys.argv[3]).read_bytes()  # Local reproducible QA only.
else:
    with ThreadPoolExecutor(max_workers=4) as pool:parts=b''.join(pool.map(fetch_part,range(47)))
assert len(parts)==18450345 and sha(parts)==SHADELTA
delta.write_bytes(parts)
if target_path.exists():target_path.unlink()
subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={prior}',str(delta),'-o',str(target_path)],check=True)
target=target_path.read_bytes()
assert len(target)==92997372 and sha(target)==SHA420
play=site/'prueba-3d/jugar'; channel=site/'prueba-3d/web-version.json'
assert json.loads(channel.read_text())=={'schema':1,'channel':'newen-3d-web','state':'ready','build':395}
current=play/'index.html'
assert sha(current.read_bytes())=='588317b0c3ac57d06df3a539c969ebc07fa85e22d1d3592a974f4ac4ab3d15f0'
base_file=play/'builds/web-000387/index.pck.gz'
assert sha(base_file.read_bytes())=='f25e0232d9a87c2a3856c9ae5dce7e2004cb2c8485402b725c72f7e84e4ca6f9'
b=gzip.decompress(base_file.read_bytes())
assert len(b)==66176652 and sha(b)=='e58e0f3f04d33725ea4276a4910bcce927a212e9e4a594ed616e3a41d52acdb9'
# Same tested exact-block mechanism as .395, now using the new PCK.
anchors={b[p:p+32]:p for p in range(0,len(b)-32,1024)}
entries=[];pos=0;end=0
while pos+32<=len(target):
    src=anchors.get(target[pos:pos+32])
    if src is None:pos+=16;continue
    maxn=min(len(b)-src,len(target)-pos);n=32
    while n+1024<=maxn and b[src+n:src+n+1024]==target[pos+n:pos+n+1024]:n+=1024
    while n+16<=maxn and b[src+n:src+n+16]==target[pos+n:pos+n+16]:n+=16
    if n<256:pos+=16;continue
    while pos>end and src>=16 and pos-16>=end and b[src-16:src]==target[pos-16:pos]:
        src-=16;pos-=16;n+=16
    if pos>end:entries.append((0xffffffff,pos-end,target[end:pos]))
    entries.append((src,n,b''));end=pos+n;pos=end
if end<len(target):entries.append((0xffffffff,len(target)-end,target[end:]))
assert 0<len(entries)<10000
raw=struct.pack('<4sII',b'N420',len(target),len(entries))+b''.join(struct.pack('<II',src,n)+d for src,n,d in entries)
blocks=gzip.compress(raw,compresslevel=9,mtime=0)
decoded=gzip.decompress(blocks); assert decoded==raw
at=12;restored=bytearray()
for _ in entries:
    src,n=struct.unpack_from('<II',decoded,at);at+=8
    assert n>0 and len(restored)+n<=len(target)
    if src==0xffffffff:
        assert at+n<=len(decoded);restored.extend(decoded[at:at+n]);at+=n
    else:
        assert src+n<=len(b);restored.extend(b[src:src+n])
assert at==len(decoded) and restored==target
assert sha(blocks)=="d9ec593ab2d4d3c360ac02db95418624943609deeb2603325094bb24763f5883"
out=play/'builds/web-000420';assert not out.exists();out.mkdir()
(out/'web420.blocks.gz').write_bytes(blocks)
html=current.read_text().replace('data-newen-web-build="395"','data-newen-web-build="420"').replace('web-000395','web-000420').replace('web395.blocks.gz','web420.blocks.gz').replace('N395','N420').replace('81957380',str(len(target))).replace(SHA395,SHA420).replace('boot395','boot420')
assert 'window.NewenSaveMirror={read(key){try{return window.localStorage.getItem(key)||"";}' in html
assert html.count("newen-web-update-r1.js")==1 and 'web-000386/index.js' in html
assert sha(html.encode())=="321379acdcc04f2d8f00e6285feb08b44d24416b713a4f2aeb5539314c284616"
current.write_text(html)
for p in [site/'index.html',site/'prueba-3d/index.html']:
    before=p.read_text()
    text=before.replace('Beta web 3D .395:</strong> Pueblos más amplios, caminos conectados, tutorial renovado, inventario visual y selección de rival. Conserva tus partidas.','Beta web 3D .420:</strong> Nuevos conjuntos, forja de equipo, auras míticas, vestuario de NPC y princesa Victoria renovada. En beta: las estadísticas nuevas siguen en ajuste. Conserva tus partidas.')
    text=text.replace('Beta 3D Web .395','Beta 3D Web .420').replace('Beta de navegador Web .395.','Beta de navegador Web .420.').replace('Newen Survival 3D Web .395 está en beta pública.','Newen Survival 3D Web .420 está en beta pública.')
    assert 'https://github.com/zulguin/newenaraucania/releases/download/v317.18.393/Newen-Araucania-317.18.393-beta-debug.apk' in text
    p.write_text(text)
channel.write_text(json.dumps({'schema':1,'channel':'newen-3d-web','state':'ready','build':420}))
assert (play/'builds/web-000386/index.wasm').stat().st_size==32012415
assert len(list(out.iterdir()))==1 and base_file.is_file() and (play/"builds/web-000395/web395.blocks.gz").is_file()
total=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total<1_000_000_000,total
print('NEWEN_WEB_420_VERIFIED; source SHA:',sha(target),'published bytes:',total,'html:',sha(html.encode()),'blocks:',sha(blocks),'transport',len(blocks))

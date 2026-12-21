"""Promote tested Newen 388 while retaining the previous browser build and all save keys."""
from base64 import b64decode
from hashlib import sha256,file_digest
import gzip,json,struct,sys
from pathlib import Path
site=Path(sys.argv[1])
play=site/'prueba-3d/jugar'
pkg=Path(__file__).resolve().parent.parent/'paquetes/web-388'
meta=json.loads((pkg/'manifest.json').read_text())
def sha(data):return sha256(data).hexdigest()
def digest(path):
    with path.open('rb') as f:return file_digest(f, 'sha256').hexdigest()
base_file=play/'builds/web-000387/index.pck.gz'
expected={'schema':1,'channel':'newen-3d-web','state':'ready','build':387}
channel=site/'prueba-3d/web-version.json'
assert json.loads(channel.read_text())==expected
assert digest(base_file)==meta['base_gzip_sha']
base=gzip.decompress(base_file.read_bytes())
assert sha(base)==meta['base_sha']
chunks=sorted(pkg.glob('web388.blocks.gz.[0-9][0-9][0-9].b64'))
assert [p.name for p in chunks]==meta['parts']
delta=b''.join(b64decode(p.read_bytes(),validate=True) for p in chunks)
assert sha(delta)==meta['delta_sha']
raw=gzip.decompress(delta)
assert raw[:4]==b'N388'
size,count=struct.unpack_from('<II',raw,4)
target=bytearray()
at=12
for _ in range(count):
    origin,n=struct.unpack_from('<II',raw,at)
    at+=8
    assert n>0 and len(target)+n<=size
    if origin==0xffffffff:
        assert at+n<=len(raw)
        target.extend(raw[at:at+n])
        at+=n
    else:
        assert origin+n<=len(base)
        target.extend(base[origin:origin+n])
assert at==len(raw) and len(target)==size and sha(target)==meta['new_sha']
del target,base
current=play/'index.html'
before=current.read_text()
assert sha(before.encode())==meta['prior_html_sha']
html=(pkg/'index.html').read_bytes()
assert sha(html)==meta['new_html_sha']
assert b'window.NewenSaveMirror' in html and b'newen-web-update-r1.js' in html
dest=play/'builds/web-000388'
dest.mkdir()
(dest/'web388.blocks.gz').write_bytes(delta)
current.write_bytes(html)
new_msg='Beta 3D .388:</strong> guardado manual, selector de personajes, copias portátiles y vistas de equipo y monturas en 3D.'
for p in (site/'index.html',site/'prueba-3d/index.html'):
    s=p.read_text()
    s=s.replace('Beta 3D .387:</strong> cinco jefes renovados, con sus propios sonidos y cañonazos en estéreo para el Caleuche.',new_msg)
    s=s.replace('Web .387','Web .388')
    p.write_text(s)
expected['build']=388
channel.write_text(json.dumps(expected))
total=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
assert total<1_000_000_000,total
print('NEWEN_WEB_388_VERIFIED: exact pack reconstructed, same URL and prior build intact:',total,'bytes')

import ast, base64, hashlib, io, json, sys, urllib.request, zlib
from pathlib import Path, PurePosixPath
from PIL import Image
LAYER='https://raw.githubusercontent.com/zulguin/newenaraucania/qa/newen-378-to-3d-066/qa-inplace/layer_066.py'
LAYER_SHA='f72a57006751488cb99df54cba9eb6d9d278bca759e05027572d3b8de513cf6a'
ART='https://raw.githubusercontent.com/zulguin/newenaraucania/respaldo/newen-2p5d-2026-12-10/tools/newen361/newen-icon.png.b64'
ART_SHA='bc26223a1661c9b5b51213bde9b13a7490ae8bcdff28371dcd67df3c77552a0a'
def read(url, maxbytes):
 with urllib.request.urlopen(url,timeout=70) as r:
  raw=r.read(maxbytes+1)
 if len(raw)>maxbytes:raise ValueError('Unexpected download size')
 return raw
def sha(raw): return hashlib.sha256(raw).hexdigest()
def direct(name):
 canon=PurePosixPath(name)
 assert str(canon)==name and not canon.is_absolute() and not any(x.startswith('.') or '\\' in x or ':' in x for x in canon.parts)
 return canon
root=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(exist_ok=True)
layer=read(LAYER,300_000)
assert sha(layer)==LAYER_SHA
tree=ast.parse(layer.decode('utf-8'))
a=next(node for node in tree.body if isinstance(node,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='PAYLOAD' for t in node.targets))
payload=json.loads(zlib.decompress(base64.b64decode(ast.literal_eval(a.value),validate=True)))
for name in payload['del066']:(root/direct(name)).unlink()
for name, raw in payload['mod066'].items():
 path=root/direct(name);path.parent.mkdir(parents=True,exist_ok=True)
 path.write_bytes(base64.b64decode(raw,validate=True))
actual={p.relative_to(root).as_posix():sha(p.read_bytes()) for p in root.rglob('*') if p.is_file() and not p.is_symlink() and not any(v.startswith('.') for v in p.relative_to(root).parts)}
wanted=payload['public066']
if actual!=wanted: raise ValueError([k for k in sorted(actual.keys()|wanted.keys()) if actual.get(k)!=wanted.get(k)])
(out/'verified-source.json').write_text(json.dumps(wanted,indent=2,sort_keys=True),encoding='utf-8')
print('SOURCE_066_PASS exact checked-in Web .066 source before Windows-only art settings:',len(actual),'files')
art=base64.b64decode(b''.join(read(ART,140_000).split()),validate=True)
assert sha(art)==ART_SHA
(root/'newen-N-golden.png').write_bytes(art)
source=Image.open(io.BytesIO(art)).convert('RGBA')
assert source.size==(180,180)
size=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)]
master=source.resize((256,256),Image.Resampling.LANCZOS)
master.save(root/'newen-N-golden.ico',sizes=size)
master.save(out/'newen-N-installer.ico',sizes=size,bitmap_format='bmp')
(root/'project.godot').write_text((root/'project.godot').read_text(encoding='utf-8').replace('config/icon="res://bandada_192.png"','config/icon="res://newen-N-golden.png"\nconfig/windows_native_icon="res://newen-N-golden.ico"'),encoding='utf-8')
preset=root/'export_presets.cfg'
s=preset.read_text(encoding='utf-8')
s=s.replace('[preset.1.options]\nbinary_format/embed_pck=true','[preset.1.options]\nbinary_format/embed_pck=true\napplication/modify_resources=false',1)
s=s.replace('name="Windows"\nplatform="Windows Desktop"\nrunnable=true\nexport_filter="all_resources"\ninclude_filter="*.bin,*.json,Licencia_CJK.txt,CREDITOS_Inicio_CJK.txt"','name="Windows"\nplatform="Windows Desktop"\nrunnable=true\nexport_filter="all_resources"\ninclude_filter="*.bin,*.json,*.ico,Licencia_CJK.txt,CREDITOS_Inicio_CJK.txt"',1)
preset.write_text(s,encoding='utf-8')
print('ORIGINAL_ICON_PASS',ART_SHA)

from pathlib import Path
import hashlib,json,sys
root=Path(sys.argv[1]);out=Path(sys.argv[2])
manifest=json.loads((root/'qa693/transport/manifest.json').read_text())
want='b579c8075654883c183ed93589f14cfdb713012c8ff39cc2263f3f77bc423c2f'
assert manifest['format']=='newen693-split-v1' and manifest['sha256']==want and manifest['total_bytes']==100518382
h=hashlib.sha256();size=0
with out.open('wb') as f:
 for i,part in enumerate(manifest['parts']):
  assert part['path']==f'qa693/transport/part-{i:03d}.bin'
  b=(root/part['path']).read_bytes()
  assert len(b)==part['bytes'] and hashlib.sha256(b).hexdigest()==part['sha256']
  assert hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()==part['git_sha']
  f.write(b);h.update(b);size+=len(b)
assert h.hexdigest()==want and size==100518382
print('TRANSPORT693_PASS',size,want)

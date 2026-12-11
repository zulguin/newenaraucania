from pathlib import Path
import struct,json,hashlib
raw=Path('casa.glb').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='cc4eb02746111471d93ad9f6029f8b40a3cfd98d16da49668216463d8fdf6d7b'
jlen,jtag=struct.unpack_from('<I4s',raw,12); assert jtag==b'JSON'
j=json.loads(raw[20:20+jlen]); n,k=struct.unpack_from('<I4s',raw,20+jlen); assert k==b'BIN\0'
b=raw[28+jlen:28+jlen+n]
assert j['asset']['extras']['sculta_yup']
def values(i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];assert 'byteStride' not in v
 offset=v.get('byteOffset',0)+a.get('byteOffset',0)
 n=a['count']*(3 if a['type']=='VEC3' else 1)
 return [round(v,5) for v in struct.unpack_from('<'+{5126:'f',5123:'H'}[a['componentType']]*n,b,offset)]
parts=[]
for node in j['nodes']:
 p=j['meshes'][node['mesh']]['primitives'][0]; assert p['mode']==4
 xyz=values(p['attributes']['POSITION']); norma=values(p['attributes']['NORMAL']); ids=values(p['indices'])
 mat=j['materials'][p['material']]['pbrMetallicRoughness']['baseColorFactor']
 parts.append([node['name'],xyz,norma,ids,mat[:3]])
assert sum(len(x[3])//3 for x in parts)==116
print([(x[0],len(x[3])//3) for x in parts],sum(len(x[3])//3 for x in parts))
Path('malla.json').write_text(json.dumps(parts,separators=(',',':')))

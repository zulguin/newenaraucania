from pathlib import Path
import hashlib, io, struct, sys
from PIL import Image

def U16(data,offset):return struct.unpack_from('<H',data,offset)[0]
def U32(data,offset):return struct.unpack_from('<I',data,offset)[0]
exe=Path(sys.argv[1]).read_bytes()
ico=Path(sys.argv[2]).read_bytes()
assert exe[:2]==b'MZ' and ico[:4]==b'\0\0\1\0'
pe=U32(exe,0x3c)
assert exe[pe:pe+4]==b'PE\0\0'
coff=pe+4
opt=coff+20
size=U16(exe,coff+16)
dirs=112 if U16(exe,opt)==0x20b else 96
rrva=U32(exe,opt+dirs+16)
sections=[]
for i in range(U16(exe,coff+2)):
 o=opt+size+40*i
 sections.append([U32(exe,o+12),U32(exe,o+16),U32(exe,o+20)])
def at(rva):
 for start,length,off in sections:
  if start<=rva<start+length:return off+rva-start
 raise ValueError(f'Unmapped PE RVA {rva:x}')
base=at(rrva)
def entries(rel):
 o=base+rel
 return [struct.unpack_from('<II',exe,o+16+8*i) for i in range(U16(exe,o+12)+U16(exe,o+14))]
def data_leaf(e,lang=None):
 assert e & 0x80000000
 ls=entries(e&0x7fffffff)
 x=next((x for l,x in ls if l==lang),ls[0][1])
 o=base+x
 rva,sz=struct.unpack_from('<II',exe,o)
 return exe[at(rva):at(rva)+sz]
types=dict(entries(0))
groups=entries(types[14]&0x7fffffff)
icons=dict(entries(types[3]&0x7fffffff))
# First/default Windows icon group, not merely an unused secondary icon.
group_name,ref=groups[0]
g=data_leaf(ref)
expected={}
for i in range(U16(ico,4)):
 o=6+i*16
 w,h,_,_,planes,bpp,sz,off=struct.unpack_from('<BBBBHHII',ico,o)
 expected[(w,h)]=(ico[off:off+sz],planes,bpp)
def digest_pixels(raw,w,h,planes,bpp):
 framed=b'\0\0\1\0\1\0'+struct.pack('<BBBBHHII',w,h,0,0,planes,bpp,len(raw),22)+raw
 im=Image.open(io.BytesIO(framed)).convert('RGBA')
 return hashlib.sha256(im.tobytes()).hexdigest()
matched=[]
for i in range(U16(g,4)):
 o=6+i*14
 w,h,_,_,planes,bpp,sz,res_id=struct.unpack_from('<BBBBHHIH',g,o)
 observed=data_leaf(icons[res_id])
 target=expected.get((w,h))
 if target and (observed==target[0] or digest_pixels(observed,w,h,planes,bpp)==digest_pixels(target[0],w,h,target[1],target[2])):
  matched.append(w or 256)
  if (w or 256)==64 and len(sys.argv)>3:
   framed=b'\0\0\1\0\1\0'+struct.pack('<BBBBHHII',w,h,0,0,planes,bpp,len(observed),22)+observed
   Image.open(io.BytesIO(framed)).convert('RGBA').save(sys.argv[3])
print('EMBEDDED_GOLDEN_N',sys.argv[1],'group',group_name,'exact pixel frames',matched)
assert {16,32,48,64}.issubset(matched),matched

"""Replace only existing PE icon group resources in a private Windows template."""
import ctypes, struct, sys
from pathlib import Path
template=Path(sys.argv[1])
d=template.read_bytes()
ico=Path(sys.argv[2]).read_bytes()
assert d[:2]==b'MZ' and ico[:4]==b'\0\0\1\0'
def u16(b,o):return struct.unpack_from('<H',b,o)[0]
def u32(b,o):return struct.unpack_from('<I',b,o)[0]
pe=u32(d,0x3c)
assert d[pe:pe+4]==b'PE\0\0'
coff=pe+4
opt=coff+20
dirs=112 if u16(d,opt)==0x20b else 96
rva=u32(d,opt+dirs+16)
first=opt+u16(d,coff+16)
base=None
for i in range(u16(d,coff+2)):
 o=first+i*40
 va,raw,off=u32(d,o+12),u32(d,o+16),u32(d,o+20)
 if va<=rva<va+raw:base=off+rva-va
assert base is not None
def entries(ref):
 b=base+(ref&0x7fffffff)
 return [struct.unpack_from('<II',d,b+16+8*i) for i in range(u16(d,b+12)+u16(d,b+14))]
types=dict(entries(0))
groups=entries(types[14])
icons=entries(types[3])
assert groups and icons
def name(ref):
 if not ref&0x80000000:return ref
 loc=base+(ref&0x7fffffff)
 return d[loc+2:loc+2+2*u16(d,loc)].decode('utf-16-le')
index=max([r for r,_ in icons if r<65536]+[100])+1
frames=[]
for i in range(u16(ico,4)):
 o=6+i*16
 w,h,c,r,p,b,sz,off=struct.unpack_from('<BBBBHHII',ico,o)
 assert sz>0 and off+sz<=len(ico) and index<65536
 frames.append((struct.pack('<BBBBHHIH',w,h,c,r,p,b,sz,index),index,ico[off:off+sz]))
 index+=1
assert len(frames)>=7
group_blob=struct.pack('<HHH',0,1,len(frames))+b''.join(f[0] for f in frames)
kernel32=ctypes.WinDLL('kernel32',use_last_error=True)
void=ctypes.c_void_p
begin=kernel32.BeginUpdateResourceW; begin.argtypes=[ctypes.c_wchar_p,ctypes.c_int];begin.restype=void
update=kernel32.UpdateResourceW; update.argtypes=[void,void,void,ctypes.c_ushort,void,ctypes.c_uint32];update.restype=ctypes.c_int
end=kernel32.EndUpdateResourceW;end.argtypes=[void,ctypes.c_int];end.restype=ctypes.c_int
handle=begin(str(template.resolve()),0)
if not handle:raise ctypes.WinError(ctypes.get_last_error())
def put(kind,resource,lang,payload):
 keep=ctypes.c_wchar_p(resource) if isinstance(resource,str) else None
 key=ctypes.cast(keep,void) if keep is not None else void(resource)
 b=ctypes.create_string_buffer(payload)
 if not update(handle,void(kind),key,lang,ctypes.cast(b,void),len(payload)):
  raise ctypes.WinError(ctypes.get_last_error())
try:
 langs=set()
 for group,group_ref in groups:
  for lang,_ in entries(group_ref):
   assert 0<=lang<65536
   if lang not in langs:
    for _,i,raw in frames:put(3,i,lang,raw)
    langs.add(lang)
   put(14,name(group),lang,group_blob)
except BaseException:
 end(handle,1)
 raise
if not end(handle,0):raise ctypes.WinError(ctypes.get_last_error())
print("WINDOWS_UPDATE_RESOURCE_PASS",[(name(g),[l for l,_ in entries(v)]) for g,v in groups],"frames:",len(frames))

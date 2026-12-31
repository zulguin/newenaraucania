#!/usr/bin/env python3
"""Derive web693 browser transport directly from published .640 chunks and exact final .693 PCK.
No intermediate PCK allocation on mobile. All final offsets verified byte-for-byte locally.
"""
from pathlib import Path
import hashlib,json,re,struct,bisect,gzip,mmap,sys
import importlib.util
p=Path(__file__).parent
ws=p.parent
spec=importlib.util.spec_from_file_location("repack",ws/'pack693/repack_pck693.py')
mod=importlib.util.module_from_spec(spec);sys.modules["repack"]=mod;spec.loader.exec_module(mod)
base654=ws/'croc661/restore/index.pck'
target693=ws/'pack693/index.pck'
html=(ws/'croc661/play654.html').read_text()
def obj(n):return json.loads(re.search(r'const '+n+r' = (.+);',html).group(1))
base_url=obj('BASE_RAW_URL');base_parts=obj('BASE_PARTS')
# Reconstruct existing published .640 transport on disk, parse exact PCK directory.
base640=p/'base640.pck'
if not base640.exists():
    with open(base640,'wb') as f:
        for name,size in base_parts:
            data=gzip.decompress((ws/'croc661/restore'/name).read_bytes());assert len(data)==size
            f.write(data)
with open(base640,'rb') as f:_,old640=mod.readpck(f)
with open(base654,'rb') as f:_,old654=mod.readpck(f)
with open(target693,'rb') as f:_,new=mod.readpck(f)
# .654 browser's actual stream mapping. COPIES may overwrite existing mappings;
# replace destination intervals exactly in order, and remove LITERAL overwrites.
def replace_range(mapping,dest,n,new):
    end=dest+n; out=[]
    for d,a,l in mapping:
        if d+l<=dest or d>=end:out.append((d,a,l));continue
        if d<dest:out.append((d,a,dest-d))
        if d+l>end:out.append((end,a+end-d,d+l-end))
    out.extend(new);return sorted(out)
def intersections(a,z,mapping):
    starts=[x[0] for x in mapping];k=max(0,bisect.bisect_right(starts,a)-1)
    while k<len(mapping):
        x,y,n=mapping[k]
        if x>=z:break
        lo=max(a,x);hi=min(z,x+n)
        if lo<hi:yield lo,y+lo-x,hi-lo
        k+=1
oldmap=[]
for src,dest,n in obj('SPANS'):oldmap=replace_range(oldmap,dest,n,[(dest,src,n)])
for dest,src,n in obj('COPIES'):
    add=[(dest+x-src,y,l) for x,y,l in intersections(src,src+n,oldmap)]
    oldmap=replace_range(oldmap,dest,n,add)
for d,n in obj('LITERALS'):oldmap=replace_range(oldmap,d,n,[])
assert all(b[0]>=a[0]+a[2] for a,b in zip(oldmap,oldmap[1:]))
byhash={}
with open(base640,'rb') as f,mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as data:
    for key,e in old640.items():
        k=(e.size,e.md5)
        if k not in byhash and hashlib.md5(data[e.pos:e.pos+e.size]).digest()==e.md5:byhash[k]=e
maps=[]
unchanged=[]
with open(base640,'rb') as f,mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as base,open(target693,'rb') as t,mmap.mmap(t.fileno(),0,access=mmap.ACCESS_READ) as target:
    for key,n in new.items():
        if not n.size:continue
        o=byhash.get((n.size,n.md5))
        if o is not None and base[o.pos:o.pos+o.size]==target[n.pos:n.pos+n.size]:
            maps.append((n.pos,o.pos,n.size));unchanged.append(key);continue
        o=old654.get(key)
        if o is not None and (o.size,o.md5)==(n.size,n.md5):
            cand=[(n.pos+x-o.pos,y,l) for x,y,l in intersections(o.pos,o.pos+o.size,oldmap)]
            maps.extend((d,a,l) for d,a,l in cand if target[d:d+l]==base[a:a+l]);unchanged.append(key)
maps.sort()
assert all(b[0]>=a[0]+a[2] for a,b in zip(maps,maps[1:])), "new target overlap"
# adjacent data runs merge for smaller JS metadata.
merged=[]
for d,s,n in maps:
    if merged and d==merged[-1][0]+merged[-1][2] and s==merged[-1][1]+merged[-1][2]:
        merged[-1]=(merged[-1][0],merged[-1][1],merged[-1][2]+n)
    else:merged.append((d,s,n))
spans=sorted((s,d,n) for d,s,n in merged)
size=target693.stat().st_size
# Stream gaps excluding all-zero bytes; include directory/header even if tiny. Gzip deterministic.
lit=[]
gzipfile=p/'literals693.bin.gz'
with open(target693,'rb') as f,mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as data,gzip.GzipFile(filename="",mode="wb",fileobj=open(gzipfile,'wb'),mtime=0,compresslevel=6) as gz:
    off=0
    for d,s,n in merged+[(size,0,0)]:
        if d>off:
            chunk=data[off:d]
            if chunk.strip(b"\0"):
                lit.append((off,d-off));gz.write(chunk)
        off=d+n
    assert off==size
assert all(b[0]>=a[0]+a[1] for a,b in zip(lit,lit[1:]))
def sha(f):
 h=hashlib.sha256()
 with open(f,'rb') as q:
  for b in iter(lambda:q.read(2**20),b''):h.update(b)
 return h.hexdigest()
# Sized chunks under GitHub limit. CI commits from branch, using raw pinned commit.
partfiles=[]
for stale in p.glob("literals693.bin.gz.part*"):stale.unlink()
with open(gzipfile,'rb') as f:
 for k in range(100):
  b=f.read(24_000_000)
  if not b:break
  file=p/f'literals693.bin.gz.part{k:02d}';file.write_bytes(b)
  partfiles.append({"file":file.name,"gzip_bytes":len(b),"gzip_sha256":hashlib.sha256(b).hexdigest()})
metadata={"schema":1,"build":693,"base_url":base_url,"base_parts":base_parts,"base_raw_bytes":obj("BASE_SIZE"),"target_raw_bytes":size,"target_sha256":sha(target693),"spans":spans,"literals":lit,"literal_raw_bytes":sum(n for d,n in lit),"literal_gzip_bytes":gzipfile.stat().st_size,"literal_parts":partfiles}
(p/'delta693.json').write_text(json.dumps(metadata,separators=(',',':'))+"\n")
print(json.dumps({k:v for k,v in metadata.items() if k not in ("spans","literals","base_parts")},indent=2));print("unchanged files",len(unchanged),"stream spans",len(spans),"literal spans",len(lit))
# independent byte verification using chunk decompression to a mapped .693 target
test=p/'verified693.pck'
with open(test,'wb') as out:out.truncate(size)
with open(test,'r+b') as out,mmap.mmap(out.fileno(),0) as buf:
    offset=0; spanidx=0;active=[]
    for name,rawbytes in base_parts:
        data=gzip.decompress((ws/'croc661/restore'/name).read_bytes());assert len(data)==rawbytes
        for j in range(0,len(data),2**18):
            stop=min(j+2**18,len(data));end=offset+stop
            begin=offset+j
            while spanidx<len(spans) and spans[spanidx][0]<end:
                active.append(spans[spanidx]);spanidx+=1
            active=[span for span in active if span[0]+span[2]>begin]
            for a,d,n in active:
                lo=max(a,begin);hi=min(a+n,end)
                if lo<hi:buf[d+lo-a:d+hi-a]=data[lo-offset:hi-offset]
        offset+=len(data)
    assert offset==obj('BASE_SIZE') and spanidx==len(spans)
    with gzip.open(gzipfile,'rb') as f:
        for d,n in lit:
            chunk=f.read(n);assert len(chunk)==n;buf[d:d+n]=chunk
        assert not f.read(1)
    buf.flush()
digest=sha(test);assert digest==metadata['target_sha256'],digest
print('WEB693_TRANSPORT_RECONSTRUCTION_PASS',size,digest)
test.unlink()

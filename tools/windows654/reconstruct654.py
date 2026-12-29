#!/usr/bin/env python3
"""Build exact Windows .654 PCK from immutable .640 transport and pinned reviewed delta.
The Windows installer contains the exact reconstructed raw PCK and runs offline.
No second full base PCK is allocated or downloaded as a new release asset.
The complete PCK SHA is verified before packaging.
"""
import argparse,gzip,hashlib,io,json,mmap,re,tempfile,time,urllib.error,urllib.request,zipfile
from pathlib import Path
def sha(p):
    with open(p,'rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()
def entrymap(z):
    from pathlib import PurePosixPath
    out={}
    for info in z.infolist():
        p=PurePosixPath(info.filename)
        if info.is_dir(): continue
        assert not p.is_absolute() and '..' not in p.parts and '\\' not in info.filename
        assert info.filename not in out
        out[info.filename]=info
    return out
BASE_COMMIT='cfde4164ccc440e4b1f09285e69216e4f38ca3bc'
BASE_URL='https://raw.githubusercontent.com/zulguin/newenaraucania/'+BASE_COMMIT+'/'
BASE_META_SHA='ec9e51ba70e4eff5727b7eabca23bb6897dd486b55a843ff97c3d57a756139f4'
BASE_SHA='c42afbccade7ece60328e6b0e5b5ed4cc89f9e3fd72c8f52e5dff7a5f31ea368'
BASE_SIZE=465047668
TARGET_BUILD=654
MAX_TARGET=600*1024*1024
MAX_PART=34*1024*1024
MAX_PATCH=100*1024*1024
def digest(b):return hashlib.sha256(b).hexdigest()
def get_base(name,limit,base_dir=None):
    assert name=='manifest.json' or re.fullmatch(r'part-\d{2}\.pck\.gz',name)
    if base_dir:
        with (Path(base_dir)/name).open('rb') as f: data=f.read(limit+1)
    else:
        # Fixed host, immutable known commit and fixed file names, never a URL from delta.
        req=urllib.request.Request(BASE_URL+name,headers={'User-Agent':'Newen654-Signing-QA','Accept':'application/octet-stream'})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req,timeout=120) as f:
                    assert f.geturl()==BASE_URL+name, 'Unexpected redirect of immutable base'
                    data=f.read(limit+1)
                break
            except (urllib.error.URLError,TimeoutError,OSError) as error:
                if attempt==2 or (isinstance(error,urllib.error.HTTPError) and error.code==404):raise
                print('IMMUTABLE_BASE_RETRY',name,attempt+1,flush=True);time.sleep(2**attempt)
    assert len(data)<=limit,'Base asset oversized'
    return data
def intervals(rows,limit,axis=0):
    result=sorted((r[axis],r[axis]+r[-1]) for r in rows)
    assert all(0<=a<b<=limit for a,b in result)
    assert all(b<=c for (a,b),(c,d) in zip(result,result[1:])), 'Overlapping range'
    return result
def get_rows(m,key,width,count=10000):
    rows=m[key];assert isinstance(rows,list) and len(rows)<=count
    assert all(isinstance(r,list) and len(r)==width and all(type(n) is int for n in r) and r[-1]>0 for r in rows)
    return rows
def covered(a,b,intervals):
    for x,y in intervals:
        if x<=a<y:
            a=min(b,y)
            if a==b:return True
        elif x>a:return False
    return False
def copy_stream(src,output,spans,offset,n,index):
    left=n
    while left:
        data=src.read(min(left,1024*1024));assert data,'Truncated stream'
        end=offset+len(data)
        while index<len(spans) and spans[index][0]+spans[index][2]<=offset:index+=1
        k=index
        while k<len(spans) and spans[k][0]<end:
            s,d,l=spans[k];a,b=max(s,offset),min(s+l,end)
            if a<b:output[d+a-s:d+b-s]=data[a-offset:b-offset]
            if s+l<=end:k+=1
            else:break
        index=k;offset=end;left-=len(data)
    assert not src.read(1),'Excess decompressed bytes'
    return offset,index
def reconstruct_delta(delta_zip,pck,pck_sha,base_dir=None):
    assert re.fullmatch(r'[a-f0-9]{64}',pck_sha)
    with zipfile.ZipFile(delta_zip) as z:
        files=entrymap(z)
        assert 'delta654.json' in files
        layouts=[('web-version.json','builds/web-000654-delta/patch654.bin.gz'),('prueba654/web-version.json','prueba654/jugar/builds/web-000654-delta/patch654.bin.gz')]
        matches=[(v,p) for v,p in layouts if v in files and p in files]
        assert len(matches)==1,'Unexpected delta package layout'
        version_name,patch_name=matches[0]
        assert files['delta654.json'].file_size<1024*1024
        manifest=json.loads(z.read('delta654.json'))
        version=json.loads(z.read(version_name))
        assert version.get('build')==TARGET_BUILD and version.get('state')=='ready'
        assert manifest.get('build',TARGET_BUILD)==TARGET_BUILD and manifest['schema']==1
        assert manifest['base_sha256']==BASE_SHA and manifest['base_raw_bytes']==BASE_SIZE
        assert manifest['target_sha256']==pck_sha
        size=manifest['target_raw_bytes'];assert type(size) is int and 0<size<=MAX_TARGET
        # Verify immutable base manifest bytes and every part hash. Delta may not
        # replace the source manifest or choose alternate blob URLs.
        bm=get_base('manifest.json',64*1024,base_dir);assert digest(bm)==BASE_META_SHA
        base=json.loads(bm);assert base['raw_bytes']==BASE_SIZE and base['raw_sha256']==BASE_SHA
        parts=base['parts'];assert manifest['base_parts']==parts and len(parts)==14
        assert sum(p['raw_bytes'] for p in parts)==BASE_SIZE
        spans=get_rows(manifest,'spans',3);assert spans==sorted(spans)
        src_intervals=intervals(spans,BASE_SIZE)
        dst_intervals=intervals(spans,size,1)
        copies=get_rows(manifest,'copies',3)
        copy_dst=intervals(copies,size)
        literals=get_rows(manifest,'literals',2);assert literals==sorted(literals)
        literal_intervals=intervals(literals,size)
        # Span/literal union must cover exact target without gaps. Literal overlays
        # on spans are allowed for removed dedup sources (generator fallback).
        cursor=0
        for a,b in sorted(dst_intervals+literal_intervals):
            assert a<=cursor,'Uncovered destination range'
            cursor=max(cursor,b)
        assert cursor==size
        for d,s,n in copies:
            assert 0<=s<s+n<=size and covered(d,d+n,dst_intervals) and covered(s,s+n,dst_intervals)
            assert not any(s<b and a<s+n for a,b in copy_dst+literal_intervals),'Copy depends on not-yet-restored bytes'
            assert not any(d<b and a<d+n for a,b in literal_intervals),'Copy destination overwritten by literal'
        assert patch_name in files
        assert 0<files[patch_name].file_size<=MAX_PATCH and files[patch_name].file_size==manifest['literal_gzip_bytes']
        patch=z.read(patch_name);assert digest(patch)==manifest['literal_gzip_sha256']
        raw_lit=manifest['literal_raw_bytes']
        assert type(raw_lit) is int and 0<raw_lit<=size and raw_lit==sum(r[-1] for r in literals)
    with open(pck,'w+b') as f:
        f.truncate(size)
        with mmap.mmap(f.fileno(),0) as output:
            offset=0;index=0
            for i,p in enumerate(parts):
                filename=p['file'];assert filename==f'part-{i:02d}.pck.gz'
                assert 0<p['raw_bytes']<=MAX_PART and 0<p['gzip_bytes']<=MAX_PART
                gz=get_base(filename,p['gzip_bytes'],base_dir)
                assert len(gz)==p['gzip_bytes'] and digest(gz)==p['gzip_sha256']
                with gzip.GzipFile(fileobj=io.BytesIO(gz)) as src:
                    offset,index=copy_stream(src,output,spans,offset,p['raw_bytes'],index)
                del gz
                print('VERIFIED_IMMUTABLE_PART',i,offset,flush=True)
            assert offset==BASE_SIZE and index==len(spans)
            for d,s,n in copies:
                for o in range(d,d+n,1024*1024):
                    sample=output[o:min(o+1024*1024,d+n)]
                    assert sample==b'\0'*len(sample),'Base duplicate destination not zero'
                for o in range(0,n,1024*1024):
                    length=min(1024*1024,n-o)
                    output[d+o:d+o+length]=output[s+o:s+o+length]
            with gzip.GzipFile(fileobj=io.BytesIO(patch)) as src:
                for d,n in literals:
                    left=n;at=d
                    while left:
                        data=src.read(min(left,1024*1024));assert data,'Truncated literal patch'
                        output[at:at+len(data)]=data;at+=len(data);left-=len(data)
                assert not src.read(1),'Excess literal patch'
            assert output[:4]==b'GDPC'
            output.flush()
    assert sha(pck)==pck_sha,'Exact target PCK SHA mismatch'
    print('DELTA_PCK_RECONSTRUCTED',size,pck_sha,flush=True)
    return size
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--manifest',required=True,type=Path)
    p.add_argument('--patch',required=True,type=Path)
    p.add_argument('--output',required=True,type=Path)
    a=p.parse_args()
    manifest_bytes=a.manifest.read_bytes().replace(b'\r\n',b'\n')
    assert digest(manifest_bytes)=='8af3fd167e02aaa4c2887f1900133d30a946a4d59aa7d363b4c5ae19e4eb5400', 'Manifest bytes differ (except Windows checkout CRLF)'
    assert sha(a.patch)=='da4fff7ee9492a20a37e764c218a2eb4941284ce93b9b9d6d149e93e4ce5ec5b'
    with tempfile.TemporaryDirectory() as d:
        bundle=Path(d)/'delta.zip'
        with zipfile.ZipFile(bundle,'w',compression=zipfile.ZIP_STORED) as z:
            z.writestr('delta654.json',manifest_bytes)
            z.write(a.patch,'builds/web-000654-delta/patch654.bin.gz')
            z.writestr('web-version.json',json.dumps({'schema':1,'channel':'newen-3d-web','state':'ready','build':654}))
        reconstruct_delta(bundle,a.output,'53dbf4a3fe5779e49f330ab6003f0ee9a38a48f189571105f9152ecd65028da4')
if __name__=='__main__':main()

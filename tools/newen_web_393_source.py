"""Rebuild the exact .393 game used for Android from immutable, shared data."""
from pathlib import Path
from hashlib import sha256
from concurrent.futures import ThreadPoolExecutor
from base64 import b64decode
import sys, struct, gzip, re, subprocess, urllib.request
site,output=Path(sys.argv[1]),Path(sys.argv[2])
root=output.parent
root.mkdir(parents=True,exist_ok=True)
play=site/'prueba-3d/jugar'
def verify(b,expected):
    assert sha256(b).hexdigest()==expected
    return b
def fetch(url):
    # Repository's immutable public data only, no credentials required.
    req=urllib.request.Request(url,headers={'User-Agent':'Newen-Web-393-builder'})
    with urllib.request.urlopen(req, timeout=45) as r: return r.read()
def retry(url):
    for n in range(3):
        try:return fetch(url)
        except Exception:
            if n==2: raise
# The installed .391 Web base and patch reconstruct exactly the same PCK as .391 APK.
base=gzip.decompress(verify((play/'builds/web-000387/index.pck.gz').read_bytes(),'f25e0232d9a87c2a3856c9ae5dce7e2004cb2c8485402b725c72f7e84e4ca6f9'))
assert sha256(base).hexdigest()=='e58e0f3f04d33725ea4276a4910bcce927a212e9e4a594ed616e3a41d52acdb9'
patch=gzip.decompress(verify((play/'builds/web-000391/web391.blocks.gz').read_bytes(),'6f5b2f72d0ff909230f88b1284ea13c4365be14421dba29e4a5ef845fa4bf8ea'))
brand,size,count=struct.unpack_from('<4sII',patch)
assert brand==b'N391' and size==67311276 and 0<count<10000
result=bytearray();offset=12
for _ in range(count):
    src,n=struct.unpack_from('<II',patch,offset);offset+=8
    assert 0<n<=size-len(result)
    if src==0xffffffff:
        assert offset+n<=len(patch)
        result.extend(patch[offset:offset+n]);offset+=n
    else:
        assert src+n<=len(base)
        result.extend(base[src:src+n])
assert offset==len(patch) and len(result)==size
p391=root/'web391.pck'
p391.write_bytes(verify(result,'a8118788d01a262130448f7c484bbe06f4f66313549ea05f5128fccd2b11a284'))
del result,base,patch
old_data=verify(retry('https://raw.githubusercontent.com/zulguin/newenaraucania/a774e423f473e0151576f7de053f34e9a3dbec4c/.github/workflows/newen-392-inplace-owner.yml'),'684e1c61de9a3ed09ff98c03805ad7861b14bcfbb53d27550726ce6e64588b87')
parts=re.findall(r"^          printf '%s' '([A-Za-z0-9+/=]+)' >> qa-inplace-392/delta\.b64$", old_data.decode(),re.M)
assert len(parts)==36
d392=root/'delta392.zst';d392.write_bytes(verify(b64decode(''.join(parts),validate=True),'127e00ad1dd4031eee3cf3d147a97ea664108246e54cec87ad823d454a78ebe4'))
p392=root/'web392.pck'
subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={p391}',str(d392),'-o',str(p392)],check=True)
verify(p392.read_bytes(),'54ed6fd0b8054cd041b0efb76cb7e875ac3f3c107b54604aaa3f26959405ccd7')
urls=[f'https://raw.githubusercontent.com/zulguin/newenaraucania/b0987ed2373409bbb2d5025bd281d46971ddf8fe/qa-inplace-393/delta.{i:02d}' for i in range(47)]
with ThreadPoolExecutor(max_workers=8) as ex:
    chunks=list(ex.map(retry,urls))
assert all(len(b)==196608 for b in chunks[:-1]) and len(chunks[-1])==116788
delta=b''.join(chunks)
assert len(delta)==9160756
d393=root/'delta393.zst';d393.write_bytes(verify(delta,'668c8ce8b937ef8e4aae8a0edd7ed004922162edbe3ac761b7bc9f25b0890086'))
subprocess.run(['zstd','-q','-d','--memory=256MB',f'--patch-from={p392}',str(d393),'-o',str(output)],check=True)
assert output.stat().st_size==77364580
verify(output.read_bytes(),'8aded01c4a2e8f09b6e6d661ffa938a3ad4a30777c9ac1689f1e6c8109fac2da')
print('NEWEN_WEB_393_SHARED_SOURCE_VERIFIED',sha256(output.read_bytes()).hexdigest())

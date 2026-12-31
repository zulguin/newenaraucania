import re,json,subprocess,gzip,hashlib,concurrent.futures,pathlib
p=pathlib.Path(__file__).parent
s=(p/'play654.html').read_text()
def obj(n):return json.loads(re.search(r'const '+n+r' = (.+);',s).group(1))
base=obj('BASE_RAW_URL');parts=obj('BASE_PARTS');urls=re.search(r'const patchUrls = (.+);',s);patch=json.loads(urls.group(1))
d=p/'restore';d.mkdir(exist_ok=True)
def get(url,name):
 f=d/name
 if not f.exists():subprocess.run(['curl','-fL','--retry','2','--max-time','150','-sS',url,'-o',str(f.with_suffix('.tmp'))],check=True);f.with_suffix('.tmp').rename(f)
 return f
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
 ff=list(ex.map(lambda x:get(*x),[(base+a,a)for a,b in parts]+[(u,f'patch{i}') for i,u in enumerate(patch)]))
b=bytearray()
for f,(_,sz) in zip(ff,parts):
 q=gzip.decompress(f.read_bytes());assert len(q)==sz;b.extend(q)
out=bytearray(obj('TARGET_SIZE'))
for a,z,l in obj('SPANS'):out[z:z+l]=b[a:a+l]
del b
for z,a,l in obj('COPIES'):out[z:z+l]=out[a:a+l]
lit=gzip.decompress(ff[-2].read_bytes()+ff[-1].read_bytes());pos=0
for z,n in obj('LITERALS'):out[z:z+n]=lit[pos:pos+n];pos+=n
assert hashlib.sha256(out).hexdigest()==obj('TARGET_SHA')
(d/'index.pck').write_bytes(out);print("EXACT654 PASS",len(out),hashlib.sha256(out).hexdigest())

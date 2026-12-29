#!/usr/bin/env python3
'''Prepare an unsigned verification input from the owner's official .393 Capacitor APK.
Must ONLY be signed via the established pinned original key; never distribute unsigned output.
The native Java/Capacitor code, package ID, HTTPS local origin and storage stay unchanged.
'''
import argparse,copy,gzip,hashlib,io,json,mmap,re,shutil,struct,tempfile,zipfile
from pathlib import PurePosixPath,Path
OFFICIAL_SHA='3ea52bbe7542fa87031a0ac326f7d3696f8a4e9d00fbe503ee90ac4ba2f9260e'
OLD_NAME='317.18.393';NEW_NAME='317.18.654';OLD_CODE=317018393;NEW_CODE=317018654
ENGINE_JS_SHA='c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16'
ENGINE_WASM_SHA='ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0'
OLD_UPDATE_SHA='ba57a686324f8c443d3aa1af9911d9c128e2f2c27c1af95bcd5a8685c9bec17b'
NEW_UPDATE_SHA='6d31e20beb0d095a4a111ccfee83e627179356c7dc361adb599016c4d8fffcef'

def sha(p):
 h=hashlib.sha256()
 with open(p,'rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()

def manifest_update(b):
 # Fixed-size update to the typed manifest attribute and versionName string only.
 # Exact original APK SHA pin ensures the input manifest is known.
 s=bytearray(b);at=8;pool=[];replaced_name=0;replaced_code=0
 while at<len(s):
  typ,head,n=struct.unpack_from('<HHI',s,at);assert n>=8
  if typ==1:
   count,styles,flags,ss,st=struct.unpack_from('<IIIII',s,at+8);enc=bool(flags&0x100)
   def length8(o):
    x=s[o];return (((x&127)<<8)|s[o+1],o+2) if x&128 else (x,o+1)
   for j in range(count):
    off=at+ss+struct.unpack_from('<I',s,at+head+j*4)[0]
    if enc:
     _,off=length8(off);m,off=length8(off);encoding='utf8';size=m
    else:
     m=struct.unpack_from('<H',s,off)[0];off+=2
     if m&0x8000:m=((m&0x7fff)<<16)|struct.unpack_from('<H',s,off)[0];off+=2
     encoding='utf-16le';size=m*2
    text=s[off:off+size].decode(encoding,errors='strict');pool.append(text)
    if text==OLD_NAME:
     new=NEW_NAME.encode(encoding);assert len(new)==size;s[off:off+size]=new;replaced_name+=1
  elif typ==0x102:
   ns,name,offset,width,cnt,ix,cl,style=struct.unpack_from('<IIHHHHHH',s,at+16)
   if pool[name]=='manifest':
    for j in range(cnt):
     pos=at+16+offset+j*width
     ans,an,rv,sz,res,t,d=struct.unpack_from('<IIIHBBI',s,pos)
     if pool[an]=='versionCode':assert d==OLD_CODE;struct.pack_into('<I',s,pos+16,NEW_CODE);replaced_code+=1
  at+=n
 assert replaced_code==1 and replaced_name==1,(replaced_code,replaced_name)
 return bytes(s)

def entrymap(z):
 out={}
 for info in z.infolist():
  p=PurePosixPath(info.filename)
  if info.is_dir():continue
  assert not p.is_absolute() and '..' not in p.parts and '\\' not in info.filename
  assert info.filename not in out;out[info.filename]=info
 return out

def reconstruct_payload(z,pck,pck_sha, expected_version='654'):
 files=entrymap(z)
 assert 'index.html' in files and 'web-version.json' in files
 meta=json.loads(z.read(files['web-version.json']))
 # Version can be numeric short or full, but must include exact approved suffix.
 assert any(str(v) in (expected_version,'317.18.'+expected_version) for v in meta.values()),meta
 assert 'builds/web-000386/index.js' in files and 'builds/web-000386/index.wasm' in files
 assert hashlib.sha256(z.read(files['builds/web-000386/index.js'])).hexdigest()==ENGINE_JS_SHA
 assert hashlib.sha256(z.read(files['builds/web-000386/index.wasm'])).hexdigest()==ENGINE_WASM_SHA
 matches=[k for k in files if re.fullmatch(r'builds/web-000'+expected_version+r'(?:-opt)?/manifest\.json',k)]
 assert len(matches)==1,matches
 manifest=json.loads(z.read(files[matches[0]]));r=matches[0][:-len('manifest.json')]
 assert manifest['raw_sha256']==pck_sha
 raw_size=int(manifest['raw_bytes']);assert 0<raw_size<600*1024*1024
 parts=manifest['parts'];assert 0<len(parts)<=40
 assert len({p['file'] for p in parts})==len(parts)
 with open(pck,'wb') as out:
  for order,p in enumerate(parts):
   filename=p['file'];assert filename==f'part-{order:02d}.pck.gz'
   b=z.read(files[r+filename]);assert len(b)==p['gzip_bytes']
   assert hashlib.sha256(b).hexdigest()==p['gzip_sha256']
   # Per-part bound to avoid expansion surprises.
   assert 0<p['raw_bytes']<=34*1024*1024
   with gzip.GzipFile(fileobj=io.BytesIO(b)) as src:
    before=out.tell();left=int(p['raw_bytes'])
    while left:
     data=src.read(min(left,1024*1024));assert data
     out.write(data);left-=len(data)
    assert not src.read(1) and out.tell()-before==p['raw_bytes']
  assert out.tell()==raw_size
 copies=manifest.get('copies',[])
 # Exact dedup restoration from payload used in browser. Ensure every source
 # is within PCK and never intersects one of the zeroed destinations.
 intervals=sorted((int(c['dest']),int(c['dest'])+int(c['length'])) for c in copies)
 assert all(0<=a<b<=raw_size for a,b in intervals)
 assert all(a2>=b for (_,b),(a2,_) in zip(intervals,intervals[1:]))
 with open(pck,'r+b') as f,mmap.mmap(f.fileno(),0) as raw:
  for c in copies:
   src,dst,n=map(int,(c['source'],c['dest'],c['length']))
   assert n>0 and 0<=src<src+n<=raw_size and 0<=dst<dst+n<=raw_size
   assert not any(src<b and a<src+n for a,b in intervals)
   assert all(x==0 for o in range(dst,dst+n,1024*1024) for x in raw[o:min(o+1024*1024,dst+n)])
   raw[dst:dst+n]=raw[src:src+n]
  assert raw[:4]==b'GDPC'
  raw.flush()
 assert sha(pck)==pck_sha
 print('PCK_RECONSTRUCTED',raw_size,pck_sha)
 return raw_size

NAME647_JS_SHA='5cbf24003564217c0e2cd99eeecd82ba19db2f4d7a6cc5382f81a4b204ce76bc'
NAME647_ASSET='assets/public/newen-name-647.js'

BOOT649_CARD_SHA='a753b32163104416fd009bb94359b5290f0942306cae9ea7e10426769b7b790e'
BOOT649_GODOT_SHA='3cb4495c0b98dfbe4b663cbf2b6836473572339beb66d902367893162a70be0e'
BOOT649_PATH='assets/public/index.png'

def boot649_assets(old):
 # The official 393 input APK is already SHA-pinned. Only replace its known
 # loader/splash images, never the launcher icon or Android system icon.
 root=Path(__file__).with_name("boot649")
 card=(root/"index.png").read_bytes()
 assert hashlib.sha256(card).hexdigest()==BOOT649_CARD_SHA
 assert hashlib.sha256(old.read(BOOT649_PATH)).hexdigest()==BOOT649_GODOT_SHA
 manifest=json.loads((root/"splash_manifest.json").read_text())
 names={n for n in old.namelist() if n.startswith("res/drawable") and n.endswith("/splash.png")}
 assert len(names)==11 and names==set(manifest)
 result={BOOT649_PATH:card}
 for n in names:
  b=(root/n).read_bytes();m=manifest[n]
  assert hashlib.sha256(b).hexdigest()==m["sha256"]
  assert b[:8]==b"\x89PNG\r\n\x1a\n" and b[12:16]==b"IHDR"
  assert list(struct.unpack_from(">II",b,16))==m["size"]
  orig=old.read(n);assert list(struct.unpack_from(">II",orig,16))==m["size"]
  result[n]=b
 return result

INTRO650_HASHES = {'assets/public/newen-intro650.js': '1fa8b3f4051063fc64e918c643c61a7de4f6c15ab8e78372c9573a9519e0dcb3', 'assets/public/intro650/OFL-Noto-CJK.txt': '849f4ea9c214fa4ac3593b770c699f387534b11ce671264c1b10d85bdcb5997b', 'assets/public/intro650/jp.otf': 'c3f5ed25a8c1286c629bde96f41787ad908a7cd1cff50fdb75e4be5d34d972a1', 'assets/public/intro650/sc.otf': 'c6062df8174b1cc60726b5b3f53cbeac192283dac8c163da5fd5e650da662b1c', 'assets/public/intro653/intro.mp4': '6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108'}
def intro650_assets():
 root=Path(__file__).parent
 result={}
 for n,expected in INTRO650_HASHES.items():
  b=(root/n.removeprefix("assets/public/")).read_bytes()
  assert hashlib.sha256(b).hexdigest()==expected
  result[n]=b
 return result

def new_html(source,pck_size):
 html=source.decode('utf8')
 assert html.count('data-version="'+OLD_NAME+'"')==1
 assert html.count('"index.pck":77364580')==1
 for x in ['newen-classic-378-exporter.js','newen-classic-upgrade.js','nuevo-aviso-android.js','window.NewenSaveMirror','window.localStorage','"canvasResizePolicy":2','"index.wasm":32012415']:
  assert x in html,x
 html=html.replace('data-version="'+OLD_NAME+'"','data-version="'+NEW_NAME+'"').replace('"index.pck":77364580','"index.pck":'+str(pck_size))
 engine_tag='<script src="index.js"></script>'
 assert html.count(engine_tag)==1
 html=html.replace(engine_tag,'<script src="newen-name-647.js"></script>\n<script src="newen-intro650.js"></script>\n'+engine_tag)
 assert html.count('"canvasResizePolicy":2')==1
 html=html.replace('"canvasResizePolicy":2','"canvasResizePolicy":0')
 assert html.count('src="index.png"')==1
 html=html.replace('src="index.png"','src="index.png?boot=654"')
 assert html.count('background-color: #242424;')==1
 html=html.replace('background-color: #242424;','background-color: #060b13;')
 assert html.count("if (mode === 'hidden') {")==1
 assert html.count("statusMode = mode;")==1
 html=html.replace("if (mode === 'hidden') {","if (mode === 'hidden') {\n window.NewenIntro650?.stop(\"handoff\");")
 html=html.replace("statusMode = mode;","statusMode = mode;\n if(mode === 'progress')window.NewenIntro650?.start();\n if(mode === 'notice')window.NewenIntro650?.stop();")

 return html.encode('utf8')

def signed_metadata(name):
 return re.fullmatch(r'META-INF/[^/]+\.(RSA|DSA|EC|SF|MF)',name,re.I) is not None

def build_unsigned(old_p,pck,pck_sha,output):
 assert sha(old_p)==OFFICIAL_SHA and sha(pck)==pck_sha
 update=Path(__file__).with_name('nuevo-aviso-android.js').read_bytes()
 assert hashlib.sha256(update).hexdigest()==NEW_UPDATE_SHA
 keyboard=Path(__file__).with_name('newen-name-647.js').read_bytes()
 assert hashlib.sha256(keyboard).hexdigest()==NAME647_JS_SHA
 assert output.endswith('.unsigned.zip')
 with zipfile.ZipFile(old_p) as old,zipfile.ZipFile(output,'w',allowZip64=False,compresslevel=6) as out:
  oldfiles=entrymap(old);assert len(oldfiles)==len([x for x in old.infolist() if not x.is_dir()])
  assert NAME647_ASSET not in oldfiles
  splashes=boot649_assets(old)
  intros=intro650_assets();assert not set(intros)&set(oldfiles)
  assert hashlib.sha256(old.read('assets/public/index.js')).hexdigest()==ENGINE_JS_SHA
  assert hashlib.sha256(old.read('assets/public/index.wasm')).hexdigest()==ENGINE_WASM_SHA
  assert hashlib.sha256(old.read('assets/public/nuevo-aviso-android.js')).hexdigest()==OLD_UPDATE_SHA
  for info in old.infolist():
   name=info.filename
   if signed_metadata(name):continue
   newinfo=copy.copy(info)
   if name=='AndroidManifest.xml':
    out.writestr(newinfo,manifest_update(old.read(info)))
   elif name=='assets/public/index.html':
    out.writestr(newinfo,new_html(old.read(info),Path(pck).stat().st_size))
   elif name=='assets/public/nuevo-aviso-android.js':
    out.writestr(newinfo,update)
   elif name in splashes:
    out.writestr(newinfo,splashes[name])
   elif name=='assets/public/index.pck':
    with open(pck,'rb') as src,out.open(newinfo,'w') as dest:shutil.copyfileobj(src,dest,1024*1024)
   else:
    with old.open(info) as src,out.open(newinfo,'w') as dest:shutil.copyfileobj(src,dest,1024*1024)
  out.writestr(NAME647_ASSET,keyboard,compress_type=zipfile.ZIP_DEFLATED)
  for n,b in intros.items():out.writestr(n,b,compress_type=zipfile.ZIP_DEFLATED)
 # Verify exact unchanged contents by size+CRC AND SHA256 hashes in streaming.
 with zipfile.ZipFile(old_p) as old,zipfile.ZipFile(output) as out:
  oldfiles=entrymap(old);newfiles=entrymap(out)
  changed={'AndroidManifest.xml','assets/public/index.html','assets/public/index.pck','assets/public/nuevo-aviso-android.js',NAME647_ASSET}|set(splashes)|set(intros)
  assert set(newfiles)=={n for n in oldfiles if not signed_metadata(n)}|{NAME647_ASSET}|set(intros)
  same=0
  for n,info in newfiles.items():
   if n in changed:continue
   assert info.file_size==oldfiles[n].file_size and info.CRC==oldfiles[n].CRC and info.compress_type==oldfiles[n].compress_type
   with old.open(n) as s,out.open(n) as t:
    while True:
     a=s.read(1024*1024);b=t.read(1024*1024);assert a==b,n
     if not a:break
   same+=1
  assert out.read('AndroidManifest.xml')==manifest_update(old.read('AndroidManifest.xml'))
  assert out.read('assets/public/index.html')==new_html(old.read('assets/public/index.html'),Path(pck).stat().st_size)
  assert out.read('assets/public/nuevo-aviso-android.js')==update
  assert out.read(NAME647_ASSET)==keyboard
  for n,b in splashes.items():assert out.read(n)==b
  for n,b in intros.items():assert out.read(n)==b
  h=hashlib.sha256()
  with out.open('assets/public/index.pck') as f:
   for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
  assert h.hexdigest()==pck_sha
 print('UNSIGNED_ONLY',Path(output).stat().st_size,sha(output),'UNCHANGED_ENTRIES',same,'CHANGED_ENTRIES',changed)

def main():
 p=argparse.ArgumentParser();p.add_argument('--official',required=True);p.add_argument('--web',required=True);p.add_argument('--web-sha256',required=True);p.add_argument('--pck-sha256',required=True);p.add_argument('--output',required=True);a=p.parse_args()
 assert a.output.endswith('.unsigned.zip')
 assert re.fullmatch('[a-f0-9]{64}',a.web_sha256) and sha(a.web)==a.web_sha256
 assert re.fullmatch('[a-f0-9]{64}',a.pck_sha256)
 assert sha(a.official)==OFFICIAL_SHA
 with tempfile.TemporaryDirectory() as d:
  pck=Path(d)/'index.pck'
  with zipfile.ZipFile(a.web) as z:reconstruct_payload(z,pck,a.pck_sha256)
  build_unsigned(a.official,pck,a.pck_sha256,a.output)
if __name__=='__main__':main()

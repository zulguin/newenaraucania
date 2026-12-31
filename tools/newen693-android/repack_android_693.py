#!/usr/bin/env python3
"""Repack the pinned .654 private QA APK into unsigned .693 verification input.
Signing MUST use only the already pinned original Android certificate in CI.
All native/Capacitor/save bridge resources remain identical. Never distribute
the unsigned output. No data deletion, installed package rename or new grants.
"""
import argparse,copy,hashlib,re,shutil,struct,zipfile
from pathlib import Path,PurePosixPath
BASE_SHA="ad1ac96aed72a3771fc4e4821d3e606a084665e55347091ec412513b1155c15d"
BASE_PCK_SHA="53dbf4a3fe5779e49f330ab6003f0ee9a38a48f189571105f9152ecd65028da4"
BASE_PCK_SIZE=478407128
OFFICIAL_SHA="3ea52bbe7542fa87031a0ac326f7d3696f8a4e9d00fbe503ee90ac4ba2f9260e"
PIN="b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c"
OLD_NAME="317.18.654";NEW_NAME="317.18.693"
OLD_CODE=317018654;NEW_CODE=317018693
BINARY_XML="AndroidManifest.xml"
HTML="assets/public/index.html"
PCK="assets/public/index.pck"
UPDATE_JS="assets/public/nuevo-aviso-android.js"
UPDATE_SHA="6d31e20beb0d095a4a111ccfee83e627179356c7dc361adb599016c4d8fffcef"
CHANGED={BINARY_XML, HTML, PCK}
MAX_TARGET=1024*1024*1024

def sha_stream(f):
 h=hashlib.sha256()
 for b in iter(lambda:f.read(1024*1024),b""):h.update(b)
 return h.hexdigest()

def sha(p):
 with open(p,"rb") as f:return sha_stream(f)

def signed_metadata(name):
 return re.fullmatch(r"META-INF/[^/]+\.(RSA|DSA|EC|SF|MF)",name,re.I) is not None

def entrymap(z):
 out={}
 for e in z.infolist():
  p=PurePosixPath(e.filename)
  if e.is_dir():continue
  assert not p.is_absolute() and ".." not in p.parts and "\\" not in e.filename and e.filename not in out
  out[e.filename]=e
 return out

def manifest_update(b):
 """Exact fixed-width edits to two existing manifest version fields."""
 s=bytearray(b); assert len(s)>=8 and struct.unpack_from("<H",s,0)[0]==3
 at=8;pool=[];replaced_name=0;replaced_code=0
 while at<len(s):
  typ,head,n=struct.unpack_from("<HHI",s,at)
  assert n>=8 and at+n<=len(s), (at,n)
  if typ==1:
   count,styles,flags,ss,st=struct.unpack_from("<IIIII",s,at+8);enc=bool(flags&0x100)
   def length8(o):
    x=s[o];return (((x&127)<<8)|s[o+1],o+2) if x&128 else (x,o+1)
   for j in range(count):
    off=at+ss+struct.unpack_from("<I",s,at+head+j*4)[0]
    if enc:
     _,off=length8(off);m,off=length8(off);encoding="utf8";size=m
    else:
     m=struct.unpack_from("<H",s,off)[0];off+=2
     if m&0x8000:m=((m&0x7fff)<<16)|struct.unpack_from("<H",s,off)[0];off+=2
     encoding="utf-16le";size=m*2
    text=s[off:off+size].decode(encoding,errors="strict");pool.append(text)
    if text==OLD_NAME:
     new=NEW_NAME.encode(encoding);assert len(new)==size;s[off:off+size]=new;replaced_name+=1
  elif typ==0x102:
   ns,name,offset,width,cnt,ix,cl,style=struct.unpack_from("<IIHHHHHH",s,at+16)
   if pool[name]=="manifest":
    for j in range(cnt):
     pos=at+16+offset+j*width
     ans,an,rv,size,res,t,d=struct.unpack_from("<IIIHBBI",s,pos)
     if pool[an]=="versionCode":
      assert d==OLD_CODE;struct.pack_into("<I",s,pos+16,NEW_CODE);replaced_code+=1
  at+=n
 assert at==len(s) and replaced_name==replaced_code==1,(at,len(s),replaced_name,replaced_code)
 return bytes(s)

def new_html(source,pck_size):
 assert 0<pck_size<=MAX_TARGET
 html=source.decode("utf8")
 oldpck='"index.pck":'+str(BASE_PCK_SIZE)
 oldv='data-version="'+OLD_NAME+'"'
 for x in (oldpck,oldv,'src="index.png?boot=654"'):assert html.count(x)==1,x
 # Refuse a wrapper lacking the exact .654 save bridge/update controls.
 for x in ('newen-classic-378-exporter.js','newen-classic-upgrade.js',
           'nuevo-aviso-android.js','window.NewenSaveMirror','window.localStorage',
           '"canvasResizePolicy":0','"index.wasm":32012415','newen-name-647.js',
           'newen-intro650.js','window.NewenIntro650?.stop("handoff");'):
  assert x in html,x
 html=html.replace(oldpck,'"index.pck":'+str(pck_size)).replace(oldv,'data-version="'+NEW_NAME+'"').replace('src="index.png?boot=654"','src="index.png?boot=693"')
 return html.encode("utf8")

def certs(report):
 pattern=re.compile(r"^\s*(?:Signer\s+(?:#\d+|\([^\)\r\n]+\))\s+|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^\)\r\n]+\)))?:\s*)certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*$",re.I|re.M)
 values={m.group(1).replace(":","").lower() for m in pattern.finditer(Path(report).read_text())}
 assert values=={PIN},values

def verify(base,candidate,pck_sha):
 assert sha(base)==BASE_SHA
 assert re.fullmatch("[a-f0-9]{64}",pck_sha)
 with zipfile.ZipFile(base) as old,zipfile.ZipFile(candidate) as z:
  om,nm=entrymap(old),entrymap(z)
  assert {n for n in om if not signed_metadata(n)}=={n for n in nm if not signed_metadata(n)}
  with old.open(PCK) as f:assert om[PCK].file_size==BASE_PCK_SIZE and sha_stream(f)==BASE_PCK_SHA
  assert hashlib.sha256(old.read(UPDATE_JS)).hexdigest()==UPDATE_SHA
  assert b"https://zulguin.github.io/newenaraucania/" in old.read(UPDATE_JS)
  assert b"newen-official-website" in old.read(UPDATE_JS)
  assert b"check_now" in old.read(UPDATE_JS)
  same=0
  for name,n in nm.items():
   if name in CHANGED or signed_metadata(name):continue
   assert n.file_size==om[name].file_size and n.CRC==om[name].CRC and n.compress_type==om[name].compress_type,name
   with old.open(name) as src,z.open(name) as dest:
    while True:
     a,b=src.read(1024*1024),dest.read(1024*1024)
     assert a==b,name
     if not a:break
   same+=1
  assert z.read(BINARY_XML)==manifest_update(old.read(BINARY_XML))
  assert z.read(HTML)==new_html(old.read(HTML),nm[PCK].file_size)
  with z.open(PCK) as f:assert sha_stream(f)==pck_sha
  assert z.read(UPDATE_JS)==old.read(UPDATE_JS)
  print("ANDROID693_BYTES_PASS",same,"unchanged entries; only manifest, index.html, PCK differ",flush=True)
  print("ANDROID693_APK",Path(candidate).stat().st_size,sha(candidate),"PCK",pck_sha,flush=True)

def build_unsigned(base,pck,pck_sha,output):
 assert str(output).endswith(".unsigned.zip")
 assert sha(base)==BASE_SHA and sha(pck)==pck_sha
 pck_size=Path(pck).stat().st_size;assert 0<pck_size<=MAX_TARGET
 with open(pck,"rb") as f:assert f.read(4)==b"GDPC"
 with zipfile.ZipFile(base) as old,zipfile.ZipFile(output,"w",allowZip64=False,compresslevel=6) as z:
  oldmap=entrymap(old);assert CHANGED<=set(oldmap)
  for info in old.infolist():
   name=info.filename
   if signed_metadata(name):continue
   n=copy.copy(info)
   if name==BINARY_XML:z.writestr(n,manifest_update(old.read(name)))
   elif name==HTML:z.writestr(n,new_html(old.read(name),pck_size))
   elif name==PCK:
    with open(pck,"rb") as f,z.open(n,"w") as dest:shutil.copyfileobj(f,dest,1024*1024)
   else:
    with old.open(info) as f,z.open(n,"w") as dest:shutil.copyfileobj(f,dest,1024*1024)
 verify(base,output,pck_sha)

def main():
 p=argparse.ArgumentParser()
 p.add_argument("--base",required=True);p.add_argument("--pck")
 p.add_argument("--pck-sha256",required=True);p.add_argument("--output")
 p.add_argument("--verify")
 p.add_argument("--oldcert");p.add_argument("--basecert");p.add_argument("--newcert")
 a=p.parse_args()
 if a.verify:
  assert a.oldcert and a.basecert and a.newcert
  for f in [a.oldcert,a.basecert,a.newcert]:certs(f)
  print("ANDROID693_ALL_ORIGINAL_CERTIFICATES_PASS",PIN)
  verify(a.base,a.verify,a.pck_sha256)
 else:
  assert a.pck and a.output
  build_unsigned(a.base,a.pck,a.pck_sha256,a.output)
if __name__=="__main__":main()

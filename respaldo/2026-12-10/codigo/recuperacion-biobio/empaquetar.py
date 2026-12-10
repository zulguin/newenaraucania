#!/usr/bin/env python3
"""Empaqueta el ensayo combinado; no despliega ni sustituye la beta."""
import argparse,base64,hashlib,json,re,zlib
from pathlib import Path
from zipfile import ZIP_DEFLATED,ZipFile,ZipInfo
CANON="ffb93e1d829b026ca36e2b910e44bf9433b3d39705f5df725a11868a64da3233"
URI=re.compile(rb'(?<=")data:(image/webp|audio/mpeg);base64,([A-Za-z0-9+/=]+)(?=")')
REF=re.compile(rb'(?<=")\./newen-media/([a-f0-9]{64}\.(?:webp|mp3))(?=")')
DOCS={"Grab3D-CC0.txt","LEEME.txt","RECURSOS.md","Three.js-LICENSE.txt","newen356_jefas_LICENSE.md"}
def sha(b):return hashlib.sha256(b).hexdigest()
def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument("html",type=Path);p.add_argument("public_web_zip",type=Path);p.add_argument("out",type=Path)
 a=p.parse_args()
 native=a.html.read_bytes();assert sha(native)==CANON
 media={}
 def detach(m):
  kind,val=m.groups();data=base64.b64decode(val,validate=True)
  if kind==b"image/webp":
   assert data.startswith(b"RIFF") and data[8:12]==b"WEBP"
   suffix=".webp"
  else:
   assert data.startswith((b"ID3",b"\xff"))
   suffix=".mp3"
  name=sha(data)+suffix;old=media.setdefault(name,(kind,data));assert old==(kind,data)
  return b"./newen-media/"+name.encode("ascii")
 html,n=URI.subn(detach,native)
 def reattach(m):
  kind,data=media[m[1].decode("ascii")]
  return b"data:"+kind+b";base64,"+base64.b64encode(data)
 assert sha(REF.sub(reattach,html))==CANON
 marker=re.search(rb'<meta name="newen-build" content="([^"]+)">', native).group(1).decode()
 report={"version":"317.18.362-prepublicacion-biobio","marker":marker,"game_sha256":CANON,"game_bytes":len(native),
         "hosted_sha256":sha(html),"hosted_gzip_bytes":len(zlib.compress(html,6,wbits=31)),
         "external_refs":n,"media_files":len(media),"music_files":sum(k.endswith(".mp3") for k in media),
         "public_release":False}
 with ZipFile(a.public_web_zip) as baseline,ZipFile(a.out,"x",compression=ZIP_DEFLATED,compresslevel=9) as target:
  assert DOCS.issubset(baseline.namelist())
  def put(name,data):
   entry=ZipInfo(name,date_time=(2026,12,10,0,0,0));entry.compress_type=ZIP_DEFLATED
   entry.external_attr=(0o100644 << 16)
   target.writestr(entry,data,compresslevel=9)
  for doc in sorted(DOCS-{"LEEME.txt"}):put(doc,baseline.read(doc))
  put("LEEME.txt","Newen Survival 2.5D · prueba privada. Sirve por HTTP con index.html en la raíz. No es una actualización de Android o Windows. Incluye un ensayo local del Biobío con arte provisional, sin servidor. Conserva la beta pública.\n".encode())
  put("index.html",html)
  put("VERSION.json",json.dumps(report,ensure_ascii=False,indent=2)+"\n")
  for name,(_,data) in sorted(media.items()): put("newen-media/"+name,data)
 with a.out.open("rb") as f:package=hashlib.file_digest(f,"sha256").hexdigest()
 print(json.dumps({**report,"zip_bytes":a.out.stat().st_size,"zip_sha256":package},ensure_ascii=False,indent=2))
if __name__=="__main__":main()

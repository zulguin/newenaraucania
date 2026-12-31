#!/usr/bin/env python3
"""Acquire exact .693 checked resource delta from a private draft or immutable split."""
import hashlib,json,re,subprocess,urllib.request,os
from pathlib import Path
REPO="zulguin/newenaraucania"
TAG="v317.18.693-qa"
EXPECTED_SHA="b579c8075654883c183ed93589f14cfdb713012c8ff39cc2263f3f77bc423c2f"
EXPECTED_SIZE=100518382
ROOT=Path("qa693/transport")
FILENAME="Newen693_Delta_Transport.zip"
def sha(p):
 h=hashlib.sha256()
 with open(p,"rb") as f:
  for data in iter(lambda:f.read(1024*1024),b""):h.update(data)
 return h.hexdigest()
def releases():
 data=subprocess.check_output(["gh","api","--paginate","--slurp",f"repos/{REPO}/releases"],text=True)
 return [x for page in json.loads(data) for x in page]
def raw_download(ref,path,limit):
 assert re.fullmatch("[a-f0-9]{40}",ref)
 assert re.fullmatch(r"qa693/transport/(?:manifest\.json|part-\d{3}\.bin|repack_pck693\.py)",path)
 url=f"https://raw.githubusercontent.com/{REPO}/{ref}/{path}"
 with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Newen693-QA"}),timeout=120) as f:
  assert f.geturl()==url,"Unexpected redirect"
  data=f.read(limit+1)
 assert len(data)<=limit,path
 return data
def split_transport(out,ref):
 m=json.loads(raw_download(ref,"qa693/transport/manifest.json",256*1024))
 assert m["format"]=="newen693-split-v1" and m["sha256"]==EXPECTED_SHA and m["total_bytes"]==EXPECTED_SIZE
 rows=m["parts"];assert isinstance(rows,list) and 1<=len(rows)<=500
 assert sum(row["bytes"] for row in rows)==EXPECTED_SIZE
 with open(out,"wb") as dest:
  for i,row in enumerate(rows):
   p=row["path"]
   assert p==f"qa693/transport/part-{i:03d}.bin",p
   size=row["bytes"]
   assert type(size) is int and 0<size<=25*1024*1024 and re.fullmatch("[a-f0-9]{64}",row["sha256"])
   git=row["git_sha"];assert re.fullmatch("[a-f0-9]{40}",git)
   data=raw_download(ref,p,size)
   assert len(data)==size and hashlib.sha256(data).hexdigest()==row["sha256"],p
   assert hashlib.sha1(("blob "+str(size)+"\0").encode()+data).hexdigest()==git,p
   dest.write(data)
   print("ANDROID693_TRANSPORT_PART",i,size,flush=True)
def main():
 out=Path("delta693.zip")
 rel=[x for x in releases() if x.get("tag_name")==TAG]
 assert len(rel)<=1,"Ambiguous QA draft"
 if rel:
  assert rel[0]["draft"] and rel[0]["prerelease"],"Never use public release"
  matches=[a for a in rel[0]["assets"] if a["name"]==FILENAME and a["state"]=="uploaded"]
  assert len(matches)<=1
 else:matches=[]
 if matches:
  a=matches[0];assert a["size"]==EXPECTED_SIZE and isinstance(a["id"],int)
  with out.open("wb") as f:
   subprocess.run(["gh","api",f"repos/{REPO}/releases/assets/{a['id']}","-H","Accept: application/octet-stream"],check=True,stdout=f)
 else:
  ref=os.environ.get("TRANSPORT_COMMIT","")
  assert re.fullmatch("[a-f0-9]{40}",ref),"No exact QA transport asset or pinned split commit available"
  split_transport(out,ref)
 assert out.stat().st_size==EXPECTED_SIZE and sha(out)==EXPECTED_SHA
 print("ANDROID693_EXACT_TRANSPORT_PASS",EXPECTED_SIZE,EXPECTED_SHA)
if __name__=="__main__":main()

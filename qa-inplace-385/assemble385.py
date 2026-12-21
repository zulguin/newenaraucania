from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import hashlib,json,subprocess,sys,urllib.request,io
FILES=Path(sys.argv[1]); GAME=Path("game")
def sha(b):return hashlib.sha256(b).hexdigest()
idx=json.loads((FILES/"manifest.json").read_text())
parts=sorted(FILES.glob("build.part*"))
assert len(parts)>0
zipbuf=b"".join(p.read_bytes() for p in parts)
assert sha(zipbuf)==idx["delta_sha256"]
sky_root="https://raw.githubusercontent.com/TokisanGames/Sky3D/6e151bc3d941906643443b3751a1df545a08feda/"
def rel(name):
 p=PurePosixPath(name)
 assert not p.is_absolute() and all(k not in (".","..",".git",".godot") for k in p.parts) and str(p)==name
 return name
with ZipFile(io.BytesIO(zipbuf)) as z:
 assert set(z.namelist())==set(idx["delta_files"])
 for n,h in idx["delta_files"].items():
  n=rel(n); b=z.read(n)
  assert sha(b)==h,n
  f=GAME/n;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
for n,h in idx["sky"].items():
 n=rel(n)
 assert n.startswith("addons/sky_3d/")
 with urllib.request.urlopen(sky_root+n,timeout=45) as r:b=r.read(7000000)
 assert sha(b)==h,n
 f=GAME/n;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
for n,h in idx["final"].items():assert sha((GAME/rel(n)).read_bytes())==h,n
assert set(idx["final"])==set(f.relative_to(GAME).as_posix() for f in GAME.rglob("*") if f.is_file())
print("NEWEN385_SOURCE_OK",len(idx["final"]))

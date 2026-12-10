from pathlib import Path
import sys
from hashlib import sha256
src,dest=map(Path,sys.argv[1:3]);raw=src.read_bytes()
if '--qa' not in sys.argv[3:]: assert sha256(raw).hexdigest()=="b7a1804f6fd6913c612c9d60accc656473264b2c96b18a80db1952635b5b3562"
s=raw.decode()
old='function arenaPrizeWeapon(row,art){\n if(!art'
new=Path(__file__).with_name("cristal.js").read_text()+'\nfunction arenaPrizeWeapon(row,art){\n art=arenaTopoFisico(row,art);\n if(!art'
assert s.count(old)==1
dest.write_bytes(s.replace(old,new,1).encode())

from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import re,sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes()
if '--qa' not in sys.argv[3:]:assert sha256(raw).hexdigest()=="227528d4d092f9d4254800d9afe3b6a069d0900d7779a83232416cddec590bc5"
music=Path(__file__).with_name("Tribuna_de_Newen_Estadio_Estereo.mp3").read_bytes()
assert 500000<=len(music)<=800000
pattern=rb'jp\.arena="[a-zA-Z0-9+/=]+";var Kk=\{arena:"Tribuna de Newen",'
b,count=re.subn(pattern,b'jp.arena="'+b64encode(music)+b'";var Kk={arena:"Tribuna de Newen - Estadio",',raw)
assert count==1
out.write_bytes(b)

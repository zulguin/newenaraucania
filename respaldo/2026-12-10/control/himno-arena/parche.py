from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa='--qa' in sys.argv[3:]
if not qa:assert sha256(raw).hexdigest()=="72c20177291cbcd2e742a8f8b210efeea8250407b5fa5f8f89929070f19e920a"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
music=Path(__file__).with_name("Tribuna_de_Newen.mp3").read_bytes()
assert 250000<=len(music)<=700000
one('var Kk={pueblo:', 'jp.arena="'+b64encode(music).decode()+'";var Kk={arena:"Tribuna de Newen",pueblo:')
one('function yk({key:t,mode:A,node:e,wet:i}){if(t===castleMap)', 'function yk({key:t,mode:A,node:e,wet:i}){if(t==="arena-practica-local")return "arena";if(t===castleMap)')
out.write_bytes(s.encode())

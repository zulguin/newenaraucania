from pathlib import Path
import sys,hashlib
base,out=map(Path,sys.argv[1:]);raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='5cd2d191946b089090a86e433259d44ce22c49e13f0b5a6bdbdd98f18ed4c3e8'
s=raw.decode()
def one(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
one('function LE(t,A=!0){',Path(__file__).with_name("planos.js").read_text()+'\nfunction LE(t,A=!0){')
# Apply offsets after the standard camera has been resolved, never during online or an existing cinematic.
one('Hn.copy(W).add(new b(.6,.95,-1.55)),eA&&GK(Hn,Kg);ut.position.lerp','Hn.copy(W).add(new b(.6,.95,-1.55)),eA&&GK(Hn,Kg);if(!Z)aplicarPlanos(Kg,Hn);ut.position.lerp')
one('testRelieveSitio:','testPlanos:()=>({activo:opcionPlanos,id:planoActual?.id??"juego",vistos:[...planosVistos],target:[Kg.x-W.x,Kg.y-W.y,Kg.z-W.z],reduced:reducirPlanos.matches}),testRelieveSitio:')
with out.open('xb') as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

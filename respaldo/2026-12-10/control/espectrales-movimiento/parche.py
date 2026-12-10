from pathlib import Path
import sys
from hashlib import sha256
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa='--qa' in sys.argv[3:]
if not qa: assert sha256(raw).hexdigest()=="267eaece75ffeb1996b1533da6b7ba01c58981f6db8592c1c81cf6a3b47adf56"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('const espectralPoder={',Path(__file__).with_name('movimiento.js').read_text()+'\nconst espectralPoder={')
one('caballoPulido=mount=>mount.id==="biobio-corcel"||mount.id==="n267RoyalHorse"', 'caballoPulido=mount=>mount.id==="biobio-corcel"||mount.id==="n267RoyalHorse"||mount.id==="arena-caballo"')
one('if(F.id==="biobio-puma"){','if(F.id==="biobio-puma"||F.id==="arena-puma"){')
one('let GA=Y.phase==="ride"?SB(F,ge,St,vt.view):0;VA.material.rotation=GA;', '''const anim=Y.phase==="ride"?espePose(F,ge,St,vt.view):espeNeutral;
 espePoseActual=anim;
 let GA=(Y.phase==="ride"?SB(F,ge,St,vt.view):0)+anim.roll;VA.material.rotation=GA;''')
one('VA.scale.set(N*(1-.13*vt.turn)*kA,bA*Y.mountScaleY,1)', 'VA.scale.set(N*(1-.13*vt.turn)*kA*anim.x,bA*Y.mountScaleY*anim.y,1)')
one('tA.visible=!0,tA.material.map=lA,tA.material.rotation=','''nA.lean-=St*anim.brace*.12;
 nA.knee+=St*anim.brace*7;nA.boot-=St*anim.brace*3;
 tA.visible=!0,tA.material.map=lA,tA.material.rotation=''')
one('oI(Og?{}:F,BE,jt.phase,m,f,pA):oI({},BE,"foot",0,0,pA)', 'oI(Og?{}:F,BE,jt.phase,m,f,pA)+espePoseActual.lift:oI({},BE,"foot",0,0,pA)')
one('pR(t),espectralTick(),AK(),YK(t),','espeEstela(F,ge),pR(t),espectralTick(),espeAnimTick(),AK(),YK(t),')
one('if(ge.espectral?.spec.kind==="caballo"&&i.phase==="lanzamiento")','if(ge.espectral)espeEvento(ge.espectral,i);\n if(ge.espectral?.spec.kind==="caballo"&&i.phase==="lanzamiento")')
one('espectralEco=espectralGalope=null;','espectralEco=espectralGalope=null;espeAnimLimpia();')
one('if(zone===JA&&Qt&&!eA){const hit=espectralAfectados(c,true);','if(zone===JA&&Qt&&!eA){const hit=espectralAfectados(c,true);if(hit.length)espeChispa(c,true);')
if qa:
 one('return {power:CE(Bi())?.name,state:espectralUltimo,','return {pose:{...espePoseActual},layers:espeCapas.map(x=>x.kind),power:CE(Bi())?.name,state:espectralUltimo,')
out.write_bytes(s.encode())

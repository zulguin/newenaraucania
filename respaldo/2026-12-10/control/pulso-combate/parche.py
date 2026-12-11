from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes()
qa='--qa' in sys.argv
if not qa:assert sha256(raw).hexdigest()=='2f1d6514b36aaf52fbeb835b3c4487648f6bd065276b64ff827b3248d3f6ef3e'
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
one('function mk(t,A,e){',(Path(__file__).parent/'pulso.js').read_text()+'\nfunction mk(t,A,e){')
one('arenaMarca(eA,t,A,before-A.hp),t===eA.me', 'arenaMarca(eA,t,A,before-A.hp),before>A.hp&&pulsoContacto(eA,t,A),t===eA.me')
one('A.sp.material.rotation=A.hp<=0?-.67:n.tilt;', 'A.sp.material.rotation=A.hp<=0?-.67:n.tilt+pulsoGiro(A,A.move,o,n.side);')
one('VA.material.rotation=It.tilt,VA.scale.set(', 'VA.material.rotation=It.tilt+pulsoGiro(eA?.me,k,Q,It.side),VA.scale.set(')
one('function IQ(t,A,e,i){','function IQ(t,A,e,i){if(i.family==="arenaContact"){pulsoSonido(t,A,Math.max(t.currentTime,i.time),e);return;}')
one('function G(K){a=Vp(K),C(),u()}','''let ultimoImpactoSonoro=-8;
function impactoMusica(){
 if(!o||!n||s?.state!=="running"||l?.id!=="arena")return;
 const time=s.currentTime;if(time-ultimoImpactoSonoro<.12)return;ultimoImpactoSonoro=time;
 const g=n.gain;g.cancelScheduledValues(time);g.setTargetAtTime(a*.71,time,.012);g.setTargetAtTime(a,time+.09,.065);
}
function G(K){a=Vp(K),C(),u()}''')
one('unlock:j,setEnabled:D,setMix:G,state:','unlock:j,setEnabled:D,setMix:G,impact:impactoMusica,state:')
if qa:
 one('testForjaHD:(op)=>','''testPulso:(op)=>{const a=eA,foe=a?.units.find(u=>u!==a.me);
 if(op==="antes")pulsoActivo=false;if(op==="despues")pulsoActivo=true;
 if(op==="escena"&&foe){
  const z=[.52,.42,.60,.34].map(k=>a.z+a.rz*k).find(z=>!arenaCoverBetween(a,{x:a.x-1.08,z},{x:a.x+1.08,z})&&a.cover.every(c=>Math.min(Math.hypot(c.x-a.x+1.08,c.z-z),Math.hypot(c.x-a.x-1.08,c.z-z))>c.r+.38));
  if(Number.isFinite(z)){W.set(a.x-1.08,yA(a.x-1.08,z),z);foe.sp.position.set(a.x+1.08,yA(a.x+1.08,z),z);ut.position.copy(W).add(new b(.62,5.85,7.7));ni.set(a.x,W.y+.93,z-1.0);ut.lookAt(ni);}
 }
 if(op==="lejos"&&foe){foe.sp.position.x+=5.6;foe.sp.position.z+=2.3;}
 return {active:pulsoActivo,n:a?.pulsoCount||0,hp:foe?.hp,angle:VA.material.rotation,rivalAngle:foe?.sp.material.rotation,now:pA,log:a?.log.slice()};},
 testForjaHD:(op)=>''')
out.write_bytes(s.encode())

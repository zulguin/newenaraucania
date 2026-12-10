from pathlib import Path
import hashlib,sys
src,dst=map(Path,sys.argv[1:])
raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='40aaa5ea056e52bdacabf26ff9584faf1863bf2d9ea0cc03589030b27271bf2b'
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:75],s.count(a))
 s=s.replace(a,b,1)
one('newen-rumbo-atlas-317.18.368','newen-prueba-canoa-tempo')
one('function SB(t,A,e,i){','''let canoaEscena=null;
function canoaImpulso(power,view){
 const p=power?.profile,t=power?.time;
 if(!p||!Number.isFinite(t)||t<0||t>=p.end)return null;
 const {release:r,impact:i,end:e}=p;
 const clamp=v=>Math.min(1,Math.max(0,v));
 const ease=v=>{const x=clamp(v);return x*x*(3-2*x);};
 const front=view==="frente"||view==="espalda",f=front?.24:view.startsWith("diagonal")?.73:1;
 let pose,board,lean,phase;
 if(t<r){
  const v=ease(t/Math.max(.04,r));phase="anticipación";pose=3.65*v;board=.088*v;lean=.115*v;
 }else if(t<i){
  const v=ease((t-r)/Math.max(.04,i-r));phase="oleaje";pose=3.65+1.95*v;board=.088-.247*v;lean=.115-.35*v;
 }else{
  const v=ease((t-i)/Math.max(.04,e-i));phase="recuperación";pose=5.6+1.4*v;board=-.159*(1-v);lean=-.235*(1-v);
 }
 return {pose,board:board*f,lean:lean*f,phase};
}
function SB(t,A,e,i){''')
one('let GA=Y.phase==="ride"?SB(F,ge,St,vt.view):0;VA.material.rotation=GA;', '''const canoa=F.id==="c"&&Y.phase==="ride"?canoaImpulso(ge,vt.view):null;
let GA=Y.phase==="ride"?(canoa?canoa.board*St:SB(F,ge,St,vt.view)):0;VA.material.rotation=GA;''')
one('nA.lean=(.048*Math.sin(Y.cycle)+.065*vt.turn)*vt.face}let EA=nA.progress;', '''nA.lean=(.048*Math.sin(Y.cycle)+.065*vt.turn+(canoa?.lean??0))*vt.face}let EA=nA.progress;
 canoaEscena=F.id==="c"?{phase:canoa?.phase??"reposo",board:GA,rider:nA.lean,pose:canoa?.pose??null,feet:[nA.x,nA.y],mounted:Y.mounted}:null;''')
one('nt=Y.phase==="ride"?It.row===2?2:0:Math.min(4,qA),v=Y.phase==="ride"?It.row===2?V:Math.floor(pA*3.5)%8:RA,QA=Xc(', '''nt=Y.phase==="ride"?It.row===2||canoa?2:0:Math.min(4,qA),v=Y.phase==="ride"?It.row===2?V:canoa?Math.round(canoa.pose):Math.floor(pA*3.5)%8:RA,QA=Xc(''')
one('weaponOverride:d,lookMotion:Y.busy?null:D});','weaponOverride:d,lookMotion:Y.busy?null:canoa&&It.row!==2?{...D,pose:canoa.pose}:D});')
one('testRumbo:()=>','testCanoaAnimacion:()=>Qt&&Bi().id==="c"?canoaEscena:null,testRumbo:()=>')
dst.write_bytes(s.encode())

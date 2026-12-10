from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-familias-sombra-v2','newen-prueba-giro-combate')
one('function Mo(t=0){','''function rumboDeAtaque(target){
 if(!target)return null;
 const p=target.sp.position,k=ut.matrixWorld.elements,x=p.x-W.x,z=p.z-W.z;
 const right=x*k[0]+z*k[2],depth=x*k[8]+z*k[10],h=Math.abs(right),v=Math.abs(depth);
 if(Math.hypot(h,v)<.06)return null;
 const face=h>.05?(right<0?-1:1):vt.face;
 const view=v>h*1.68?(depth<0?"espalda":"frente"):
            v>h*.48?(depth<0?"diagonal posterior":"diagonal frontal"):"perfil";
 return {face,view};
}
function Mo(t=0){''')
a=s.index('if(si=pA,i){let g=i.sp.position')
b=s.index('if(A)return Mt=',a)
old=s[a:b]
one(old,'''const aim=!eA&&!it&&!_i?rumboDeAtaque(i):null;
if(si=pA,aim){
 if(vt.face!==aim.face){vt.changes++;vt.turn=1;}
 vt.face=St=It.side=aim.face;vt.view=aim.view;
}else '''+old)
one('Mt={move:e,slot:t,target:i,castFace:St,','Mt={move:e,slot:t,target:i,castFace:St,newenAim:aim,')
one('CB(vt,j,z,t,{locked:pe.mode==="up"||pe.mode==="down",idleFace:It.side,onFoot:false,softHorse:pe.mode==="ride"&&caballoPulido(Bi())}),(!eA&&!it&&!_i)&&(St=vt.face,It.side=St,It.rear=rumboDetras(vt.view));', '''CB(vt,j,z,t,{locked:!!Mt?.newenAim||pe.mode==="up"||pe.mode==="down",idleFace:It.side,onFoot:false,softHorse:!Mt?.newenAim&&pe.mode==="ride"&&caballoPulido(Bi())});
 if(!eA&&!it&&!_i){
  const aim=Mt?.newenAim;
  if(aim){vt.face=aim.face;vt.view=aim.view;}
  St=vt.face;It.side=St;It.rear=rumboDetras(vt.view);
 }''')
one('testRumboInput:(dx,dz)=>','''testRumboAtaque:(id,side,depth)=>{
 const foe=Jt.find(a=>a.n.id===id);if(!foe?.hp)return false;
 const k=ut.matrixWorld.elements,p=foe.sp.position,len=Math.hypot(k[8],k[10])||1;
 const x=p.x-side*k[0]-depth*k[8]/len,z=p.z-side*k[2]-depth*k[10]/len;
 W.set(x,yA(x,z),z);qt.set(0,0,0);at.x=at.y=0;
 vt.face=side<0?1:-1;vt.view=depth<0?"frente":"espalda";St=vt.face;
 return true;
 },testRumboInput:(dx,dz)=>''')
out.write_bytes(s.encode())

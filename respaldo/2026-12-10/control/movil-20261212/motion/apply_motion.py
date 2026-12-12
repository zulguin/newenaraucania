"""Apply isolated touch, camera and ground-motion fixes to an existing .373 derivative."""
from pathlib import Path
import sys
src,dst=map(Path,sys.argv[1:])
s=src.read_text()
def change(old,new):
 global s
 if s.count(old)!=1: raise ValueError((old[:135],s.count(old)))
 s=s.replace(old,new,1)
def splice(start,end,value):
 global s
 if s.count(start)!=1: raise ValueError(start)
 i=s.index(start);j=s.index(end,i)
 s=s[:i]+value+s[j:]
splice('var Zo=q("joystick"),rk=Zo.firstElementChild;', 'function lk(t=1)', '''var Zo=q("joystick"),rk=Zo.firstElementChild;
let contactoJoystick=null, nervioX=0,nervioZ=0,dibujoJoyX=0,dibujoJoyZ=0;
function Ek(t){
 const p=contactoJoystick;if(!p||t.pointerId!==p.id)return;
 let x=(t.clientX-p.x)/p.radio,z=(t.clientY-p.z)/p.radio,m=Math.hypot(x,z);
 // Una zona neutra evita que la posición en reposo produzca avance accidental.
 const fuerza=Math.min(1,Math.max(0,(m-.14)/.86));
 x=m?x/m*fuerza:0;z=m?z/m*fuerza:0;
 if(!fuerza||Math.hypot(x-nervioX,z-nervioZ)>.045){nervioX=x;nervioZ=z;}
}
function Bp(t){
 const p=contactoJoystick;if(!p||(t?.pointerId!=null&&t.pointerId!==p.id))return;
 contactoJoystick=null;nervioX=nervioZ=at.x=at.y=dibujoJoyX=dibujoJoyZ=0;
 rk.style.transform="";
 if(Zo.hasPointerCapture(p.id))Zo.releasePointerCapture(p.id);
}
function suavizaJoystick(dt){
 const p=contactoJoystick;if(!p)return;
 if(p.escena!==us||p.ancho!==document.documentElement.clientWidth){Bp();return;}
 const k=-Math.expm1(-26*dt);
 at.x+=(nervioX-at.x)*k;at.y+=(nervioZ-at.y)*k;
 if(Math.hypot(at.x,at.y)<.018&&Math.hypot(nervioX,nervioZ)<.018)at.x=at.y=0;
 const x=Math.round(at.x*p.radio*.875*2)/2,z=Math.round(at.y*p.radio*.875*2)/2;
 if(x!==dibujoJoyX||z!==dibujoJoyZ){
  dibujoJoyX=x;dibujoJoyZ=z;rk.style.transform="translate3d("+x+"px,"+z+"px,0)";
 }
}
Zo.onpointerdown=t=>{
 if(contactoJoystick||(t.pointerType==="mouse"&&t.button!==0))return;
 const box=Zo.getBoundingClientRect();
 contactoJoystick={id:t.pointerId,x:box.left+box.width/2,z:box.top+box.height/2,radio:Math.max(19,Math.min(box.width,box.height)*.35),escena:us,ancho:document.documentElement.clientWidth};
 Zo.setPointerCapture(t.pointerId);Ek(t);
};
Zo.onpointermove=Ek;Zo.onpointerup=Bp;Zo.onpointercancel=Bp;Zo.onlostpointercapture=Bp;
addEventListener("blur",()=>Bp());
document.addEventListener("visibilitychange",()=>{if(document.hidden)Bp();});
''')
change('function aplicarPlanos(pos,look){', 'function aplicarPlanos(pos,look,dirigido){')
change(' if(!planoActual){\n  if(parcelaRelieve', ' if(dirigido){planoActual=null;return;}\n if(!planoActual){\n  if(parcelaRelieve')
change('return;eA?.guest||(pA+=t),UI+=t,it&&hK()', 'return;suavizaJoystick(t);eA?.guest||(pA+=t),UI+=t,it&&hK()')
change('let r=xE(W.x,W.z),E=st.some(Y=>Math.hypot(Y.x-W.x,Y.z-W.z)<4.65),l=ar.some(Y=>Math.hypot(Y.x-W.x,Y.z-W.z)<Y.r-.38);if(eA)hk(W);else if(!it&&!E&&!l&&!(Qt&&Bi().id==="c"&&zI(W.x,W.z,.3))&&r.d>2.95){let Y=2.95/r.d;W.x=r.x+(W.x-r.x)*Y,W.z=r.z+(W.z-r.z)*Y}', 'if(eA)hk(W);else if(!it)encauzaMovimiento(s,n,t,Qt&&Bi().id==="c");')
change('function LE(t,A=!0)', '''function rutaContiene(x,z,barca,r){
 return st.some(o=>(o.x-x)**2+(o.z-z)**2<4.65**2)
 ||ar.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r-.38)**2)||(barca&&zI(x,z,.3))||(r||xE(x,z)).d<=2.95;
}
function encauzaMovimiento(x,z,dt,barca){
 const a=W.x,b=W.z,r=xE(a,b);
 if(rutaContiene(a,b,barca,r))return;
 const paso=Math.hypot(a-x,b-z);
 const nx=(a-r.x)/r.d,nz=(b-r.z)/r.d;
 let u=r.x+nx*2.95,v=r.z+nz*2.95;
 // Al salir de una plaza amplia, no saltar hasta el camino lejano. Busca
 // el último punto legal de este paso y no acumules empuje contra el borde.
 if(paso>1e-5&&Math.hypot(u-x,v-z)>paso*1.04&&rutaContiene(x,z,barca)){
  let lo=0,hi=1;
  for(let j=0;j<6;j++){
   const m=(lo+hi)*.5;
   if(rutaContiene(x+(a-x)*m,z+(b-z)*m,barca))lo=m;else hi=m;
  }
  u=x+(a-x)*lo;v=z+(b-z)*lo;
 }
 W.x=u;W.z=v;
 if(dt>0&&Math.hypot(u-x,v-z)<=paso*1.08+.001)qt.set((u-x)/dt,0,(v-z)/dt);
}
function LE(t,A=!0)''')
change('let MA=vi?.state(),Z=MA&&MA.time>=0&&MA.time<4.8?', 'let MA=vi?.state(),Z=MA&&MA.time>=0&&MA.time<4.8?')
change('if(!Z)aplicarPlanos(Kg,Hn);ut.position.lerp(Kg,Math.min(1,t*(Z?7:6))),ni.lerp(Hn,Math.min(1,t*7)),ut.lookAt(ni)', '''if(!Z)aplicarPlanos(Kg,Hn,a>.10||Math.hypot(W.x-s,W.z-n)>.006||jt.busy);
 // El punto de mira y la cámara acompañan el mismo avance sobre suelo.
 if(!Z&&!eA&&!it&&Math.hypot(W.x-s,W.z-n)<Math.max(.6,10*t*1.8)){
  ut.position.x+=W.x-s;ut.position.z+=W.z-n;ni.x+=W.x-s;ni.z+=W.z-n;
 }
 const seguir=-Math.expm1(-6.6*t), planoEspecial=!!(Z||eA||it);
 ut.position.lerp(Kg,planoEspecial?Math.min(1,t*(Z?7:6)):seguir),ni.lerp(Hn,planoEspecial?Math.min(1,t*7):seguir),ut.lookAt(ni)''')
dst.write_text(s)

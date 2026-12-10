from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa='--qa' in sys.argv[3:]
if not qa: assert sha256(raw).hexdigest()==(Path(__file__).with_name("base.sha").read_text().strip())
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('function CE(t){',Path(__file__).with_name("poderes.js").read_text()+'\nfunction CE(t){')
one('["n257Frost","Aliento de Escarcha","ice","boca",[4,16,27,46]]]', '''["n257Frost","Aliento de Escarcha","ice","boca",[4,16,27,46]],["arena-puma","Garra eléctrica","thunder","patas",[4,12,20,41]],["arena-dragon","Aliento espectral","ice","boca",[4,15,32,51]],["arena-caballo","Cabalgata fantasma","earth","pezuñas",[4,12,36,53]]]''')
one('function Dg(t,{low:A=!1}={}){let e=Ug(t),','function Dg(t,{low:A=!1}={}){let e=espectralFx[t?.id]||Ug(t),')
one('if(!Qt||ge||jt.busy||Mt||pA<zE||Te','if(!Qt||eA||ge||jt.busy||Mt||pA<zE||Te')
one('h={x:g,y:yA(g,M)+(E?.2:.88),z:M};return ge=JB(t,e,h,{low:tt<40}),ge&&(ge.combatTarget=i,zE=pA+5),','''h={x:g,y:yA(g,M)+(E?.2:.88),z:M},esp=espectralCast(t,r);
 if(esp){const reach=esp.spec.kind==="dragon"?esp.spec.range*.82:esp.spec.kind==="puma"?2.25:4.0;
  h.x=W.x+esp.dx*reach;h.z=W.z+esp.dz*reach;h.y=yA(h.x,h.z)+(esp.spec.kind==="dragon"?1.05:.18);
 }return ge=JB(t,e,h,{low:tt<40}),ge&&(ge.combatTarget=esp?null:i,ge.espectral=esp,zE=pA+(esp?.spec.cd||5)),''')
one('for(let i of TB(ge,t,wS())){if((i.phase','''for(let i of TB(ge,t,wS())){
 if(ge.espectral?.spec.kind==="caballo"&&i.phase==="lanzamiento")espectralCarrera(ge.espectral);
 if(ge.espectral&&i.phase==="impacto"){if(ge.espectral.spec.kind==="caballo")i.point={x:W.x,y:yA(W.x,W.z)+.14,z:W.z};espectralImpacto(ge.espectral);}
 if((i.phase''')
one('W.addScaledVector(qt,t);if(eA&&!eA.guest)','espectralGalopePaso(t)||W.addScaledVector(qt,t);if(eA&&!eA.guest)')
one('pR(t),AK(),YK(t),','pR(t),espectralTick(),AK(),YK(t),')
one('if(Y.beast){(!it||!At?.done||Y.hp===0)&&aK(Y,rA,t)','if(espectralEstados.has(Y)&&Y.hp>0){marcaMarcaSuelo(Y,Y.sp.visible);vn(Y,Y.sp.visible);continue}if(Y.beast){(!it||!At?.done||Y.hp===0)&&aK(Y,rA,t)')
one('function uR(){if(ht){','function uR(){espectralLimpia();if(ht){')
if qa:
 one('testArenaPrizes:(op,arg)=>{','''testEspectral:(op)=>{
 if(op==="setup"){
  const candidates=Jt.filter(u=>u.sp&&!u.n.boss&&!u.human);
  if(candidates.length<2)return null;
  const v=wS(),dx=v.right.x*St,dz=v.right.z*St;
  for(const [i,u] of candidates.slice(0,2).entries()){
   const l=i===0?2.40:-2.4,x=W.x+dx*l,z=W.z+dz*l;
   u.sp.position.set(x,yA(x,z),z);u.hp=u.maxHp=12;u.eligible=true;u.quest=null;u.clock=0;u.phase=false;
  }
  window.espectralTarget=candidates.slice(0,2);zE=pA-1;qt.set(0,0,0);at.x=at.y=0;
 }
 return {power:CE(Bi())?.name,state:espectralUltimo,cracks:espectralGrietas.length,pos:[W.x,W.z],targets:window.espectralTarget?.map(u=>({hp:u.hp,stunned:espectralEstados.has(u),label:espectralEstados.get(u)?.label.visible??false})),tick:pA};
 },testArenaPrizes:(op,arg)=>{''')
out.write_bytes(s.encode())

#!/usr/bin/env python3
"""Ancla los aros a los hombros del sprite en vez de dejarlos al costado."""
import argparse,hashlib
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("base",type=Path);p.add_argument("out",type=Path)
a=p.parse_args()
raw=a.base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="f45f2ab2f187992402dfe8319f6d3f6a3b4503cba7015d9b6b5fe17ee0bcf9f3","Base distinta a la copia verificada"
s=raw.decode();del raw
def one(old,new):
 global s
 assert s.count(old)==1,(old[:100],s.count(old))
 s=s.replace(old,new,1)
one('function bc(t,A,e,{low:i=!1,face:a=1,angle:o="game",mounted:s=!1,back:n=!1}={})', '''let newenAuraLast=null;
function newenAuraAnchor(A,e,i,a,o,s,n){
 const face=a<0?-1:1;
 const native=ta.heroes[A],f=V=>Math.round(V*2)/2;
 let width=105,torsoX=128,shoulder=108;
 const armor=o.armor==="ancestral"||!o.armor&&Pi;
 const best=armor&&native?.variant?"variant":o.armor==="base"?"base":armor||s.armor?"gear":"base";
 const art=native&&al(native[best]);
 if(Xo(A)&&art?.naturalWidth){
  width=vo*art.width/art.height;
  const Q=s.weapon&&!o.pirateWeapon?native.weapon||(A==="m_f"?de.names[A]?.weapon:null):null;
  const rig=Wp(A,Q,best,width,vo,e,i,f(n?.pose??i),e===1?f(n?.gait??i):0,e===1?Math.round((n?.speed??0)/3)*3:0,!!o.mounted);
  const ref=Wp(A,Q,best,width,vo,0,0,0,0,0,!!o.mounted);
  const [x,y]=rig.point(...rig.shoulder),[nx]=ref.point(...ref.shoulder);
  torsoX+=face*(x-nx)*.94;shoulder=Ja+y;
 }else{
  const cols=de.cols||8;
  const atlas=de.classes[A],pose=atlas?.[e*cols+i],rest=atlas?.[0],scale=320/de.h;
  if(pose?.shoulder&&rest?.shoulder){
   torsoX+=face*(pose.shoulder[0]-rest.shoulder[0])*scale*.86;
   shoulder=302+(pose.shoulder[1]-de.foot[1])*scale;
  }
 }
 const front=o.angle==="front",back=o.angle==="back",axial=front||back,diagonal=o.angle?.startsWith("diagonal");
 const away=o.angle==="left"?-1:o.angle==="right"?1:-face;
 const spread=Math.max(58,Math.min(72,width*.53+9));
 return {x:torsoX+(axial?(front?away*15:0):away*spread*(diagonal?.82:1)),
         y:Math.max(93,Math.min(146,shoulder+15)),spread,away,axial,diagonal,shoulder,torsoX};
}
function bc(t,A,e,{low:i=!1,face:a=1,angle:o="game",mounted:s=!1,anchor:n=null}={})''')
one('let E=e!=="ember",l=a<0?-1:1,g=o==="left"?-1:o==="right"?1:-l,M=o==="left"||o==="right",h=o==="front"?0:g*.56,p=E?s?30:40:38,I=128+g*(n?86:76),m=s?158:181;if(t.save(),t.translate(I,m),t.rotate(.16*g),t.lineCap="round",E)',
'''let E=e!=="ember",g=n?.away??(a<0?1:-1),M=o==="left"||o==="right",
 h=n?.axial?0:g*(n?.diagonal?.31:.46),p=s?28:34,
 I=n?.x??128+g*50,m=(n?.y??123)+Math.sin(A*2.8)*(s?1.8:3.2);
 newenAuraLast={x:I,y:m,torsoX:n?.torsoX??128,shoulder:n?.shoulder??104,side:g,angle:o,mounted:s,color:e};
 if(t.save(),t.translate(I,m),t.rotate((n?.axial?0:.09)*g),t.lineCap="round",E)''')
one('let c=o==="front"?25:M?13.5:18.5+2*Math.cos(A*.9)', 'let c=n?.axial?(o==="back"?53:42):M?15.5:n?.diagonal?27.5:23.5+1.5*Math.cos(A*.9)')
one('const width=o==="front"?24:M?14:19,height=s?27:37,k=-(A*2.7)%(Math.PI*2);','const width=n?.axial?(o==="back"?53:42):M?15:n?.diagonal?27:23,height=s?28:34,k=-(A*2.7)%(Math.PI*2);')
one('r==="all"&&bc(t,n,M.aura,{low:o,face:i,angle:M.angle,mounted:a,back:p.back||h.back}),','(r==="all"||r==="back")&&M.aura&&bc(t,n,M.aura,{low:o,face:i,angle:M.angle,mounted:a,anchor:newenAuraAnchor(le,A,e,i,{...M,mounted:a},h,g)}),')
one('weaponOverride:r="",lookMotion:E=null}){if(!Ci)return null;','weaponOverride:r="",lookMotion:E=null,angle:newenAngle="game"}){if(!Ci)return null;')
one('Ye.aura?Math.floor(n*(s?9:15)):0].join("/")','Ye.aura?Math.floor(n*(s?9:15)):0,Ye.aura?newenAngle:""].join("/")')
one('posture:g,lookMotion:E};Ca.clearRect','posture:g,lookMotion:E,options:{angle:newenAngle}};Ca.clearRect')
one('g?(bc(Ca,n,Ye.aura,{low:s,face:e,mounted:!0,back:h||ii.back}),xn(Ca,{...m,layer:"back"})','g?(xn(Ca,{...m,layer:"back"})')
one('seat:LA,posture:F.stance==="stand"?null:nA,mounted:!0,','seat:LA,posture:F.stance==="stand"?null:nA,mounted:!0,angle:vt.view==="espalda"?"back":vt.view==="frente"?"front":vt.view?.startsWith("diagonal")?"diagonal":"game",')
# QA observers are limited to the existing test URL. They do not affect player storage.
one('testWardrobeCosmetics:card=>IK(card),', '''testAuraPlacement:()=>newenAuraLast?{...newenAuraLast}:null,
testAuraSheet:(t,face,row,mounted,angle)=>{
 const tex=Xc({row,col:row===2?5:row===1?3:1,face,mounted,seat:mounted,posture:mounted?{progress:1,face,knee:18,boot:18,bend:12,short:10,spread:14}:null,low:true,t,angle});
 return tex?.image?.toDataURL("image/png");
},testWardrobeCosmetics:card=>IK(card),''')
with a.out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(a.out.read_bytes()).hexdigest())

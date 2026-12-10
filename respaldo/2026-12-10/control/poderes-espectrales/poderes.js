// These powers only run in mounted PvE. Never grant tickets or apply effects in an arena.
const espectralPoder={
 "arena-puma":{name:"Garra eléctrica",kind:"puma",range:3.0,cone:.52,damage:1,hold:1.10,cd:6,color:0x8efcf5},
 "arena-dragon":{name:"Aliento espectral",kind:"dragon",range:7.1,cone:.63,damage:2,hold:1.65,cd:8,color:0x93eaff},
 "arena-caballo":{name:"Cabalgata fantasma",kind:"caballo",range:5.0,cone:.60,damage:2,hold:1.30,cd:8,color:0xc0dcff}
};
const espectralFx={
 "arena-puma":{signature:"Garra eléctrica",type:"arcana",color:0x8efcf5,shape:"fork",size:1.86,up:1.18},
 "arena-dragon":{signature:"Aliento espectral",type:"agua",color:0x93eaff,shape:"cone",size:2.63,up:1.4},
 "arena-caballo":{signature:"Cabalgata fantasma",type:"metal",color:0xc0dcff,shape:"surco",size:2.30,up:1.65}
};
const espectralEstados=new Map(),espectralGrietas=[];
let espectralGalope=null,espectralEco=null,espectralUltimo=null;
function espectralCast(m,r){
 const spec=espectralPoder[m.id];if(!spec||eA||!Qt)return null;
 const len=Math.hypot(r.x,r.z)||1,dx=r.x/len,dz=r.z/len;
 return {spec,dx,dz,x:W.x,z:W.z,hits:new Set()};
}
function espectralGalopePaso(dt){
 const c=espectralGalope;
 if(!c||!Qt||eA||c.zone!==JA||!ge||pA>=c.until){espectralGalope=null;return false;}
 // Movement flows through the normal path, map and house colliders immediately after this.
 qt.set(c.dx*11,0,c.dz*11);W.addScaledVector(qt,dt);return true;
}
function espectralCarrera(c){espectralGalope={...c,zone:JA,until:pA+.38};}
function espectralMarca(u,c){
 if(!u.hp)return;
 const end=pA+c.spec.hold*(u.n.boss?.62:1),old=espectralEstados.get(u);
 if(old){old.until=Math.max(end,old.until);return;}
 const text=c.spec.kind==="dragon"?"❄ Congelado y aturdido":"✴ Aturdido";
 const label=Pg(text,c.spec.color,c.spec.kind==="dragon"?3.38:2.04);te.add(label);
 const ring=new ot(new pi(.82,1,22),new Ht({color:c.spec.color,side:yt,transparent:true,opacity:.77,depthWrite:false,toneMapped:false}));
 ring.rotation.x=-Math.PI/2;ring.scale.setScalar(c.spec.kind==="dragon"?1.06:.65);te.add(ring);
 espectralEstados.set(u,{until:end,label,ring});espectralColoca(u,label,ring);
}
function espectralColoca(u,label,ring){
 const v=u.sp.position;label.position.set(v.x,v.y+Math.min(4.5,Math.max(1.7,u.sp.scale.y*.75)),v.z);
 ring.position.set(v.x,yA(v.x,v.z)+.12,v.z);
}
function espectralQuita(u,mark){
 te.remove(mark.label,mark.ring);mark.label.material.map?.dispose();mark.label.material.dispose();mark.ring.geometry.dispose();mark.ring.material.dispose();espectralEstados.delete(u);
}
function espectralAfectados(c,second){
 const {spec,dx,dz,x,z}=c,arr=[];
 for(const u of Jt){
  if(!u.hp||u.eligible===false||u===zi)continue;
  const v=u.sp.position,X=v.x-x,Z=v.z-z,fr=X*dx+Z*dz,side=Math.abs(X*dz-Z*dx);
  if(spec.kind==="caballo"){
   const traveled=Math.hypot(W.x-x,W.z-z);
   if(fr<-.18||fr>traveled+1.25||side>1.18||!traveled)continue;
  }else{
   if(Math.hypot(X,Z)>spec.range||fr<.06||side>fr*spec.cone+.46)continue;
  }
  if(second&&!c.hits.has(u))continue;
  const hp=u.hp;
  for(let hit=0;hit<(second?1:spec.damage)&&u.hp>0;hit++){
   if(!ZE(u,{quiet:true})||u.hp===hp&&hit===0)break;
  }
  if(u.hp>=hp)continue;
  c.hits.add(u);arr.push(u);espectralMarca(u,c);
  if(Rt.state().on){
   const shape=spec.kind==="puma"?"fork":spec.kind==="dragon"?"column":"surco";
   Rt.burst(espectralFx[Bi().id].type,v.x,v.y+.55,v.z,second?1.03:1.33,.84,spec.color,shape,St);
  }
 }
 return arr;
}
function espectralAbreSuelo(c){
 const {x,z,dx,dz}=c,d=Math.min(4.15,Math.hypot(W.x-x,W.z-z));if(d<.45||!Rt.state().on)return;
 const list=[],light=[];
 for(const side of [-1,1]){
  const p=[];
  for(let j=0;j<7;j++){
   const t=j/6,scaled=.12+t*d,off=side*(.14+t*.76)+(j%2?.24:-.12);
   const X=x+dx*scaled-dz*off,Z=z+dz*scaled+dx*off;
   p.push(new b(X,yA(X,Z)+.14,Z));
  }
  for(let j=1;j<p.length;j++){
   const a=p[j-1],bA=p[j],q=.11-(j/7)*.035;
   list.push(a.x-dz*q,a.y,a.z+dx*q,a.x+dz*q,a.y,a.z-dx*q,bA.x,bA.y,bA.z);
  }
  light.push(new Yo(new Yt().setFromPoints(p),new Do({color:c.spec.color,transparent:true,opacity:.96,depthWrite:false,toneMapped:false})));
 }
 const fissure=new ot(new Yt().setAttribute("position",new Dt(list,3)),new Ht({color:0x17202a,side:yt,transparent:true,opacity:.94,depthWrite:false,toneMapped:false}));
 for(const o of [fissure,...light]){te.add(o);espectralGrietas.push({o,end:pA+1.85});}
}
function espectralImpacto(c){
 const arrived=espectralAfectados(c,false);
 if(c.spec.kind==="puma"&&arrived.length)espectralEco={c,at:pA+.15,zone:JA};
 if(c.spec.kind==="caballo")espectralAbreSuelo(c);
 espectralUltimo={kind:c.spec.kind,hits:arrived.length,x:c.x,z:c.z,end:[W.x,W.z],echo:0};
 if(arrived.length)q("message").textContent=c.spec.name+" · "+(c.spec.kind==="dragon"?"Congela y aturde":"Aturde");
}
function espectralTick(){
 if(espectralEco&&pA>=espectralEco.at){
  const {c,zone}=espectralEco;espectralEco=null;
  if(zone===JA&&Qt&&!eA){const hit=espectralAfectados(c,true);if(espectralUltimo?.kind==="puma")espectralUltimo.echo=hit.length;}
 }
 for(const [u,e] of espectralEstados)if(!u.hp||pA>=e.until)espectralQuita(u,e);else espectralColoca(u,e.label,e.ring);
 for(let i=espectralGrietas.length-1;i>=0;i--){
  const {o,end}=espectralGrietas[i];if(pA>=end){te.remove(o);o.geometry.dispose();o.material.dispose();espectralGrietas.splice(i,1);}
  else o.material.opacity=Math.min(.94,(end-pA)*1.8);
 }
}
function espectralLimpia(){
 espectralEco=espectralGalope=null;
 for(const [u,e] of espectralEstados)espectralQuita(u,e);
 for(const {o} of espectralGrietas){te.remove(o);o.geometry.dispose();o.material.dispose();}
 espectralGrietas.length=0;
}

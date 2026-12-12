// Viajera Estelar — private encounter integrated with Newen's world, combat and mount APIs.
const estelarId='tabla-viajera-estelar', estelarNombre='Viajera Estelar';
const estelarSitios={america:['rio-bajo','Chile · Ribera','primero-el-pan'],europe:['campana','Europa · Camino de la Campana',null]};
const estelarColores={lluvia:0xffbf61,cometa:0x62e5ff,constelacion:0xe79aff};
const estelarNombres={lluvia:'Lluvia de estrellas',cometa:'Patinazo de cometa',constelacion:'Corona de constelaciones'};
const estelarNormal=['lluvia','cometa','constelacion'];
const estelarMonturaNombre='Estrella Errante';
let estelarTextura=null,estelarBoard=null,estelarChispa=null,estelarUltimaEstela=-10;
const estelarArte='newen_viajera_atlas',estelarTabla='newen_estrella_tabla';
function estelarHabilitaMenu(){
 const box=q('estelarRastro');
 const mostrar=estelarSitios[JA]&&!it&&!eA&&!_i;
 if(box)box.hidden=!mostrar;
 if(mostrar)box.textContent='✦ Rastro estelar · '+estelarSitios[JA][1].split(' · ')[1];
}
async function estelarSigue(){
 const sitio=estelarSitios[JA]; if(!sitio||it||eA||_i)return;
 const ancla=estelarNodo();
 if(!ancla)return;
 const sector=JA, ruta=gt?.id??sitio[2], hero=Ot;
 wa(false);
 if(await co(sector,ruta,ancla.id,true,hero))q('message').textContent='Seguiste el rastro de la Viajera Estelar.';
}
function estelarNodo(){
 const cfg=estelarSitios[JA]; if(!cfg)return null;
 return st.find(v=>v.id===cfg[0])||st.find(v=>v.kind==='junction')||st[1];
}
async function estelarAparece(ticket){
 const sitio=estelarSitios[JA],scene=ht,nodo=estelarNodo();if(!sitio||!nodo||it||eA||_i)return;
 let tex,board;
 try{[tex,board]=await Promise.all([Lg(estelarArte),Lg(estelarTabla)]);}catch(e){console.warn('Arte de la Viajera no disponible',e);return;}
 if(ticket!==us||scene!==ht)return;
 let P=null,best=-1e6;
 for(const r of [4,4.7,5.5,6.25])for(let i=0;i<32;i++){
  const a=i*Math.PI/16, x=nodo.x+r*Math.cos(a), z=nodo.z+r*Math.sin(a);
  if(!rutaContiene(x,z,false)||or.some(v=>Math.hypot(v.x-x,v.z-z)<2.5))continue;
  const nearest=st.filter(v=>v.bestiary||v.boss).reduce((m,v)=>Math.min(m,Math.hypot(v.x-x,v.z-z)),99);
  const score=Math.min(nearest,12)*3-xE(x,z).d*1.3+Math.sin(a)*.12;
  if(score>best){best=score;P={x,z};}
 }
 if(!P){const p=xE(nodo.x+3.5,nodo.z-2);P={x:p.x,z:p.z};}
 const h=dA.progress().level, hp=Math.max(38,Math.min(82,Math.round(32+h*.48)));
 const foe=Ar({id:'jefa-viajera-'+JA,label:estelarNombre,kind:'hunt',profile:'arcana',x:P.x-1.35,z:P.z,boss:true,skipHint:true},tex,[estelarArte,4,1,351,0xcfb2ff]);
 Object.assign(foe,{estelar:true,type:'arcana',hp,maxHp:hp,beast:{asset:estelarArte,cols:4,rows:1,foot:351,name:estelarNombre},spawnX:P.x,spawnZ:P.z,estelarNext:[],estelarLast:null,eligible:true,clock:0});
 foe.sp.scale.x*=.91;foe.sp.scale.y*=.91;
 foe.tabla=new Vt(new wt({map:board,transparent:true,alphaTest:.105,toneMapped:false,depthWrite:false}));
 foe.tabla.scale.set(2.88,1.58,1);foe.tabla.center.set(.5,.38);foe.tabla.visible=false;ht.add(foe.tabla);
 estelarBoard=board; estelarTextura=tex;
}
function estelarOrden(t,phase){
 if(t.estelarFase!==phase){t.estelarNext=[];t.estelarFase=phase;}
 if(!t.estelarNext.length){
  const a=estelarNormal.slice();
  for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  if(a[0]===t.estelarLast)[a[0],a[1]]=[a[1],a[0]];
  t.estelarNext=a;
 }
 return t.estelarLast=t.estelarNext.shift();
}
function estelarPlan(t,k,phase){
 const O={x:t.sp.position.x,z:t.sp.position.z}, dx=W.x-O.x,dz=W.z-O.z,d=Math.hypot(dx,dz),u=d>.02?dx/d:1,v=d>.02?dz/d:0;
 const P=(a,b)=>({x:O.x+a*u-b*v,z:O.z+a*v+b*u}),center=P(Math.min(6.1,Math.max(1.3,d)),0);
 let zones, move=null;
 if(k==='lluvia'){
  zones=[marDisc(center,1.1,.93,1),marDisc(P(Math.min(5.8,d)-.4,-1.72),.96,1.22,2),marDisc(P(Math.min(5.8,d)+.45,1.74),.98,1.49,3)];
  if(phase===2)zones.push(marDisc(P(Math.min(5.8,d)+1.1,-1.62),.96,1.72,4));
 }else if(k==='cometa'){
  const rango=Math.min(d+1.35,6.65), dest=P(rango,0);
  let alcance=.0;
  for(let j=.35;j<=rango;j+=.35){const punto=P(j,0);if(!rutaContiene(punto.x,punto.z,false)||Math.hypot(punto.x-t.spawnX,punto.z-t.spawnZ)>6.4||or.some(v=>Math.hypot(v.x-punto.x,v.z-punto.z)<.95))break;alcance=j;}
  move=P(alcance,0);
  zones=[marCarril(P,.65,rango,.0,.8,1.05,1)];
  if(phase===2)zones.push(marDisc(dest,1.33,1.36,2));
 }else{
  const R=2.88,r=1.29,C=O;
  zones=[{shape:'band',center:C,width:R,outline:xc(C.x,C.z,R,40),inner:xc(C.x,C.z,r,40),at:1.16,beat:1,impacts:p=>{const d=Math.hypot(p.x-C.x,p.z-C.z);return d>r&&d<=R;}}];
  if(phase===2)zones.push(marDisc(center,1.13,1.53,2));
 }
 zones.forEach(z=>z.scale=1);
 return {estelar:k,phase,fx:'arcana',shape:k==='cometa'?'lane':k==='lluvia'?'disc':'band',color:estelarColores[k],accent:k==='lluvia'?0xffe4a8:k==='cometa'?0xa9f6ff:0xfad2ff,caption:estelarNombres[k],avoid:'',origin:O,end:P(7,0),center:zones[0].center,zones,move,windup:zones[0].at,rest:phase===2?.86:1.12};
}
function estelarBrillo(){
 if(estelarChispa)return estelarChispa;
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 const g=x.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#ffffffee');g.addColorStop(.16,'#ffffff78');g.addColorStop(.50,'#ffffff39');g.addColorStop(1,'#ffffff00');
 x.fillStyle=g;x.fillRect(0,0,128,128);
 x.fillStyle='#fff';x.shadowBlur=9;x.shadowColor='#fff';x.beginPath();
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2===0?45:18;const p=64+r*Math.cos(a),q=64+r*Math.sin(a);i?x.lineTo(p,q):x.moveTo(p,q);}
 x.closePath();x.fill();
 estelarChispa=new ce(c);estelarChispa.colorSpace=Ut;return estelarChispa;
}
const estelarFX=[];
function estelarFXCrea(x,y,z,color,kind,t=0){
 const countLimit=tt<40?14:27;if(estelarFX.length>=countLimit)return;
 const s=new Vt(new wt({map:estelarBrillo(),color,transparent:true,toneMapped:false,depthWrite:false,blending:2}));
 s.position.set(x,y,z);s.renderOrder=5;ht.add(s);
 estelarFX.push({s,x,y,z,scene:ht,p:pA+t,kind,id:estelarFX.length,angle:Math.random()*6.28});
}
function estelarFXPaso(dt){
 if(Qt&&Bi().id===estelarId&&jt.showMount&&pA-estelarUltimaEstela>(qt.length()>.4?.065:.17)&&Rt.state().on){
  estelarUltimaEstela=pA; const v=qt.length(),dir=v>.03?1/v:0;
  estelarFXCrea(W.x-qt.x*dir*.86,W.y+.45,W.z-qt.z*dir*.86,(Math.round(pA*17)%2)?0xffdb84:0x7cd9ff,'trail');
 }
 for(let i=estelarFX.length-1;i>=0;i--){
  const o=estelarFX[i],a=pA-o.p,l=o.kind==='shower'?.72:o.kind==='trail'?.52:.66;
  if(o.scene!==ht||a>l||a<-.85){o.s.removeFromParent();o.s.material.dispose();estelarFX.splice(i,1);continue;}
  o.s.visible=a>=0;if(a<0)continue;
  const f=a/l;const wave=Math.sin(o.angle), co=Math.cos(o.angle);
  if(o.kind==='shower')o.s.position.set(o.x+.67*(1-f),o.y+4.35*(1-f)**1.25,o.z+.3*(1-f));
  else o.s.position.set(o.x+wave*f*.62,o.y+f*.82,o.z+co*f*.62);
  const r=o.kind==='shower'?.62+f*.65:o.kind==='trail'?.35*(1-f)+.11:.81+f*.36;
  o.s.scale.set(r,r,1);o.s.material.opacity=o.kind==='shower'?.93*(1-f*.70):.95*(1-f);o.s.material.rotation=o.angle+f*.9;
 }
}
function estelarImpacto(t,plan,zone){
 if(!Rt.state().on)return;
 const {x,z}=zone.center,kind=plan.estelar,color=plan.color;
 if(kind==='lluvia'){
  for(const [dx,dz] of [[0,0],[.38,.26],[-.52,.24],[.19,-.48]]){const P={x:x+dx,z:z+dz};estelarFXCrea(P.x,yA(P.x,P.z)+.16,P.z,color,'pulse');}
 }else if(kind==='constelacion'&&zone.inner){
  for(let i=0;i<(tt<40?5:10);i++){const a=Math.PI*i/(tt<40?2.5:5),X=x+2.1*Math.cos(a),Z=z+2.1*Math.sin(a);estelarFXCrea(X,yA(X,Z)+.28,Z,color,'pulse');}
 }else{
  for(let i=0;i<6;i++){const p=zone.direction?{x:zone.direction[0].x+(zone.direction[1].x-zone.direction[0].x)*i/5,z:zone.direction[0].z+(zone.direction[1].z-zone.direction[0].z)*i/5}:{x:x+Math.cos(i*1.047)*.74,z:z+Math.sin(i*1.047)*.74};estelarFXCrea(p.x,yA(p.x,p.z)+.35,p.z,color,'pulse',i*.016);}
 }
 ct.impact('arcana',x,z,tt<40?4:8);No(x,z,color,kind==='constelacion'?2.85:1.2);
}
function estelarPaso(t,dist,dt){
 const sp=t.sp,o=sp.position;
 if(t.hp<=0){t.tabla.visible=false;return;}
 t.hit=Math.max(0,t.hit-dt);
 if(dist>10.6){
  if(t.warning)ee(t);
  if(t.estelarDesliz){t.estelarDesliz=null;sp.position.set(t.spawnX,yA(t.spawnX,t.spawnZ),t.spawnZ);}
  t.tabla.visible=false;t.phase=false;t.clock=0;t.estelarFace=0;return;
 }
 const phase=t.hp<=t.maxHp*.49?2:1;
 const prev=t.warning;
 if(t.warning||t.phase||dist<7.1)_S(t,dt,()=>{
  let plan=estelarPlan(t,estelarOrden(t,phase),phase);
  t.estelarFace=rumboPantallaEntre(o,W,t.estelarFace||1);
  // Let the render hook read the exact attack start, independent of the hit frame.
  if(Rt.state().on&&plan.estelar==='lluvia'){
   for(const z of plan.zones)estelarFXCrea(z.center.x,yA(z.center.x,z.center.z)+.19,z.center.z,plan.color,'shower',z.at-.6);
  }
  Si.cue('hex','release',pA,{pan:t.estelarFace*.20});
  return plan;
 },false);
 const active=t.warning,processed=prev||active;
 if(processed){
  const plan=processed.plan;
  for(const z of processed.zones)if(z.done&&!z.estelarFX){
   z.estelarFX=true;estelarImpacto(t,plan,z);
   if(plan.estelar==='cometa'&&z.beat===1&&plan.move&&fA>0)t.estelarDesliz={x:o.x,z:o.z,to:plan.move,at:pA,last:pA-.1};
  }
 }
 const d=t.estelarDesliz, slide=d&&(pA-d.at)<.43;
 if(d){
  const f=Math.min(1,(pA-d.at)/.42);
  const X=d.x+(d.to.x-d.x)*f,Z=d.z+(d.to.z-d.z)*f;
  sp.position.set(X,yA(X,Z),Z);
  if(Rt.state().on&&pA-d.last>.055){d.last=pA;estelarFXCrea(X,yA(X,Z)+.44,Z,0xa0edff,'trail');}
  if(f>=1)t.estelarDesliz=null;
 }
 const age=active?t.clock-active.started:0, col=slide?3:active?(age>=active.plan.windup-.13?2:1):0;
 const face=(active||slide)?(t.estelarFace||1):rumboPantallaEntre(o,W,t.estelarFace||1);
 qE(t,sp,t.m,t.d,col,0,face,col===2?3:0);
 sp.material.rotation=slide?-.035*face:col===2?-.038*face:Math.sin(pA*2.2)*.006;
 const hover=slide?.53+Math.sin((pA-d.at)*10)*.13:0;
 sp.position.y+=hover;
 sp.material.opacity=1;
 t.tabla.visible=!!slide&&sp.visible;
 if(slide){
  t.tabla.position.set(o.x,o.y-.43,o.z+.019);
  t.tabla.material.rotation=-face*.055;
 }
}
function estelarVence(t){
 ee(t);t.down=pA;t.tabla.visible=false;t.estelarDesliz=null;
 const id=estelarId, eraNueva=!dA.unlocked(id);
 const fresh=dA.award([{id,name:estelarMonturaNombre,kind:'montura'}]);
 Ya(fresh);rh();
 Ie(eraNueva&&dA.unlocked(id)?'Victoria · Montura obtenida: '+estelarMonturaNombre:'Victoria · '+estelarNombre);
 return true;
}

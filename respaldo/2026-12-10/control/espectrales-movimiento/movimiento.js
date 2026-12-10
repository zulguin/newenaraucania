// Pose layers are visual only; combat timing, hit boxes and collision stay authoritative.
const espeNeutral={phase:"reposo",roll:0,x:1,y:1,lift:0,brace:0};
let espePoseActual=espeNeutral,espeUltimaFase="";
const espeCapas=[],espeReducido=window.matchMedia("(prefers-reduced-motion: reduce)");
function espeSuave(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);}
function espePose(m,cast,face,view){
 if(!espectralPoder[m.id]||!cast?.espectral)return espeNeutral;
 const {time,profile:p}=cast,a=time<p.release,b=time>=p.impact,g=cast.espectral.spec.kind;
 const phase=a?"preparación":b?"recuperación":"impacto";
 const wind=espeSuave(time/Math.max(.04,p.release)),strike=espeSuave((time-p.release)/Math.max(.04,p.impact-p.release)),back=1-espeSuave((time-p.impact)/Math.max(.04,p.end-p.impact));
 const q=a?wind:b?back:1,side=(view==="frente"||view==="espalda")?.42:view.startsWith("diagonal")?.78:1;
 if(g==="puma"){
  const j=a?0:b?back:Math.sin(strike*Math.PI*.60);
  return{phase,roll:face*side*(a?.12*wind:-.16*j),x:a?1-.06*q:1+.13*j,y:a?1-.105*q:1+.055*j,lift:a?-.07*q:.16*j,brace:a?.38*q:.78*j};
 }
 if(g==="dragon"){
  const flare=a?0:b?back:Math.sin(strike*Math.PI*.8+.12);
  return{phase,roll:face*side*(a?.065*wind:-.075*flare),x:a?1-.018*q:1+.07*flare,y:a?1+.065*q:1+.048*flare,lift:a?.12*q:.14*flare,brace:a?.48*q:.66*flare};
 }
 return{phase,roll:face*side*(a?.17*wind:b?-.09*back:-.12),x:a?1-.036*q:1+.11*q,y:a?1+.09*q:1-.04*q,lift:a?.13*q:b?.11*back:.22+Math.sin(strike*6.283)*.10,brace:a?.35*q:.81*q};
}
function espeLayer(points,color,opacity,life,kind="stroke",wide=.038){
 const v=[];
 for(let i=1;i<points.length;i++){
  const [x,y,z]=points[i-1],[X,Y,Z]=points[i],ox=X-x,oz=Z-z,len=Math.hypot(ox,oz)||1;
  const kx=wide*(-oz/len),kz=wide*ox/len;
  v.push(x-kx,y,z-kz,x+kx,y,z+kz,X-kx,Y,Z-kz,X-kx,Y,Z-kz,x+kx,y,z+kz,X+kx,Y,Z+kz);
 }
 const o=new ot(new Yt().setAttribute("position",new Dt(v,3)),new Ht({color,transparent:true,opacity,side:yt,depthWrite:false,toneMapped:false}));
 o.renderOrder=1;te.add(o);espeCapas.push({o,start:pA,life,opacity,kind});
}
function espeChispa(c,hit=false){
 if(espeReducido.matches||!Rt.state().on)return;
 const {x,z,dx,dz}=c,base=hit?1.25:.66;
 for(let k=0;k<3;k++){
  const pts=[];
  for(let j=0;j<7;j++){
   const t=j/6,fr=base+t*1.34+(j%2?.11:-.055),side=(k-1)*.27+.54*Math.sin((t-.43)*2.5);
   const X=x+dx*fr-dz*side,Z=z+dz*fr+dx*side;
   pts.push([X,yA(X,Z)+.78+.31*Math.sin(t*Math.PI)+.11*k,Z]);
  }
  espeLayer(pts,k===1?0xf0ffff:0x71fff1,.94,hit?.25:.23,"garra",.078);
 }
}
function espeAliento(c,event){
 if(espeReducido.matches||!Rt.state().on)return;
 const {dx,dz}=c,o=event.origin,target=event.target;if(!o||!target)return;
 let dd=Math.hypot(target.x-o.x,target.z-o.z);
 if(dd<.35)return;
 for(let k=-2;k<=2;k++){
  const pts=[];
  for(let j=0;j<=8;j++){
   const u=j/8,side=(k*.39+.16*Math.sin(u*9+k))*u;
   pts.push([o.x+(target.x-o.x)*u-dz*side,o.y+(target.y-o.y)*u+.22*Math.sin(u*Math.PI+k),o.z+(target.z-o.z)*u+dx*side]);
  }
  espeLayer(pts,k===0?0xe8faff:0x8beaff,k===0?.84:.58,.36,"aliento",k===0?.125:.082);
 }
}
function espeEstela(m,cast){
 if(espeReducido.matches||!Rt.state().on||m.id!=="arena-caballo"||!cast?.espectral||cast.time<cast.profile.release||cast.time>cast.profile.impact||!VA.material.map)return;
 const frame=Math.floor((cast.time-cast.profile.release)/.095);
 if(frame>3||cast.espeEcho===frame)return;cast.espeEcho=frame;
 const o=new Vt(new wt({map:VA.material.map,color:0x92c8ff,opacity:.39,transparent:true,depthWrite:false,toneMapped:false,alphaTest:.035,rotation:VA.material.rotation}));
 o.position.copy(VA.position);o.position.x-=cast.espectral.dx*.36;o.position.z-=cast.espectral.dz*.36;
 o.center.copy(VA.center);o.scale.copy(VA.scale);o.renderOrder=-1;
 te.add(o);espeCapas.push({o,start:pA,life:.32,opacity:.39,kind:"estela"});
}
function espeEvento(c,event){
 if(c.spec.kind==="puma"&&event.phase==="lanzamiento")espeChispa(c);
 if(c.spec.kind==="puma"&&event.phase==="impacto")espeChispa(c,true);
 if(c.spec.kind==="dragon"&&event.phase==="lanzamiento")espeAliento(c,event);
}
function espeAnimTick(){
 for(let i=espeCapas.length-1;i>=0;i--){
  const e=espeCapas[i],t=(pA-e.start)/e.life;
  if(t>=1||!Rt.state().on){te.remove(e.o);if(e.kind!=="estela")e.o.geometry.dispose();e.o.material.dispose();espeCapas.splice(i,1);}
  else e.o.material.opacity=e.opacity*(1-espeSuave(t));
 }
}
function espeAnimLimpia(){
 for(const e of espeCapas){te.remove(e.o);if(e.kind!=="estela")e.o.geometry.dispose();e.o.material.dispose();}
 espeCapas.length=0;espePoseActual=espeNeutral;
}

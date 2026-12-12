function estelarSitioDePaso(t,p,minPlayer=.77){
 return Math.hypot(p.x-t.spawnX,p.z-t.spawnZ)<=6.25 &&
        Math.hypot(p.x-W.x,p.z-W.z)>=minPlayer &&
        rutaContiene(p.x,p.z,false) &&
        or.every(v=>Math.hypot(v.x-p.x,v.z-p.z)>=1.05);
}
function estelarArcoSeguro(t,from,to,bend=0,minPlayer=.77){
 const dx=to.x-from.x,dz=to.z-from.z,d=Math.hypot(dx,dz)||1;
 for(let f=.1;f<=1.001;f+=.1){
  const h=Math.sin(f*Math.PI)*bend;
  if(!estelarSitioDePaso(t,{x:from.x+dx*f-dz/d*h,z:from.z+dz*f+dx/d*h},minPlayer))return false;
 }
 return true;
}
function estelarBuscaLateral(t,phase){
 const from={x:t.sp.position.x,z:t.sp.position.z}, dx=W.x-from.x,dz=W.z-from.z,
  n=Math.hypot(dx,dz)||1, side=t.estelarUltimoLado===1?-1:1;
 if(n<1.05||n>6.8)return null;
 for(const sign of [side,-side])
 for(const l of (phase===2?[2.10,1.64,1.19]:[1.58,1.15]))
 for(const depth of [-.24,.14]){
  const to={x:from.x-dz/n*sign*l+dx/n*depth,z:from.z+dx/n*sign*l+dz/n*depth},
    bend=.14*sign;
  if(!estelarArcoSeguro(t,from,to,bend)||Math.hypot(to.x-W.x,to.z-W.z)>7.0)continue;
  t.estelarUltimoLado=sign;
  return {from,to,bend,at:pA,len:.40,last:-1};
 }
 return null;
}
function estelarBuscaCaida(t,point){
 const O={x:t.sp.position.x,z:t.sp.position.z};
 for(const r of [0,.45,.9,1.35])
 for(let i=0;i<(r?12:1);i++){
  const a=i*Math.PI/6,to={x:point.x+r*Math.cos(a),z:point.z+r*Math.sin(a)};
  // The landing is allowed at the player's locked position, if that floor is legal.
  if(Math.hypot(to.x-O.x,to.z-O.z)>=1.15 && estelarSitioDePaso(t,to,0) && estelarArcoSeguro(t,O,to,0,0))return to;
 }
 return null;
}
function estelarDibujaArco(m,f){
 const dx=m.to.x-m.from.x,dz=m.to.z-m.from.z,d=Math.hypot(dx,dz)||1,h=Math.sin(f*Math.PI)*(m.bend||0);
 return {x:m.from.x+dx*f-dz/d*h,z:m.from.z+dz*f+dx/d*h};
}
function estelarChispeaPaso(m,point,kind){
 if(!Rt.state().on||pA-m.last<.075)return;
 m.last=pA;
 estelarFXCrea(point.x,yA(point.x,point.z)+.38,point.z,kind==='paso'?0xbfa2fd:0xffb4ee,'trail');
}
function estelarTrazaMovimiento(t,plan,age){
 if(!plan?.vuelo||age<plan.vuelo.launch)return 0;
 const m=plan.vuelo, a=Math.min(1,(age-m.launch)/(plan.windup-m.launch)), v=estelarDibujaArco(m,a);
 if(!m.launched){
  m.launched=true;
  globalThis.newenEstelarMovimientoCue?.('despegue',(t.estelarFace||1)*.24);
 }
 t.sp.position.set(v.x,yA(v.x,v.z),v.z);
 estelarChispeaPaso(m,v,'salto');
 if(t.estelarCaptura)t.estelarCaptura={kind:'salto',a,x:v.x,z:v.z};
 return Math.sin(a*Math.PI)*m.alt;
}

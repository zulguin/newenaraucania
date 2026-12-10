from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:]);s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-fx-claros','newen-prueba-sabueso-acecho')
one('patterns:i===2&&species==="lord"?','patterns:i===4&&species==="sello"?["sabueso-salto","infernal-runa"]:i===2&&species==="lord"?')
one('  "infernal-sello":di(','''  "sabueso-salto":di("lane","Salto del sabueso",0xefbe7c,3.8,.69,.96,11,"earth"),
  "infernal-sello":di(''')
one('function aK(t,A,e){','''function esSabueso(t){return t?.topo?.i===4&&t.topo.species==="sello";}
function rodeaSabueso(t,dt,dist){
 if(!esSabueso(t)||dist>5.1||dist<.55||(t.sabuesoRodeo||0)>=.58)return false;
 const p=t.sp.position,dx=p.x-W.x,dz=p.z-W.z,d=Math.hypot(dx,dz)||1;
 const sign=t.topo.id==="mini-oeste"?-1:1,angle=Math.atan2(dz,dx)+sign*dt*1.34;
 const rad=Math.max(1.35,d-dt*.56),x=W.x+rad*Math.cos(angle),z=W.z+rad*Math.sin(angle);
 t.sabuesoRodeo=(t.sabuesoRodeo||0)+dt;
 if(Math.hypot(x-t.spawnX,z-t.spawnZ)>3.15)return false;
 t.stride+=Math.hypot(x-p.x,z-p.z);p.set(x,yA(x,z),z);
 t.sabuesoFlancos=(t.sabuesoFlancos||0)+1;
 return true;
}
function saltoSabueso(t,plan){
 if(!esSabueso(t)||plan?.kind!=="sabueso-salto"||!t.warning)return 0;
 const u=be.clamp((t.clock-(plan.windup-.235))/.235,0,1);
 if(u<=0)return 0;
 const o=plan.outline[0],v=plan.outline[3],p=t.sp.position;
 const x=(o.x+v.x)*.5,z=(o.z+v.z)*.5;
 p.x=x+(plan.end.x-x)*u;p.z=z+(plan.end.z-z)*u;p.y=yA(p.x,p.z);
 t.sabuesoSalto=u;
 return Math.sin(Math.PI*u)*.74;
}
function aK(t,A,e){''')
one('let r=!1;if(t.hp>0){let M=t.warning?.plan||t.lastPlan,h=t.pirate?', 'let r=!1,alturaSabueso=0;if(t.hp>0){let M=t.warning?.plan||t.lastPlan,h=t.pirate?')
one('ground:yA,low:tt<40}:null;if(t.warning&&(Me.advance','ground:yA,low:tt<40}:null;alturaSabueso=saltoSabueso(t,M);if(t.warning&&(Me.advance')
one('if(M.impacts(W)&&(fA=Math.max(it&&At?.auto?1:0,fA-(t.siege?', '''const acierta=M.impacts(W);
 if(esSabueso(t)){
   t.sabuesoRodeo=0;t.sabuesoSalto=0;
   t.sabuesoExpuesto=M.kind==="sabueso-salto"&&!acierta;
   if(t.sabuesoExpuesto){M.rest=1.55;q("message").textContent="¡Esquivaste el salto! El sabueso quedó expuesto.";}
 }
 if(acierta&&(fA=Math.max(it&&At?.auto?1:0,fA-(t.siege?''')
one('if(marcaFlanco(t,e)){r=true;}else if(!m&&p<','if(rodeaSabueso(t,e,p)||marcaFlanco(t,e)){r=true;}else if(!m&&p<')
one(' qE(t,t.sp,t.m,t.d,g,a.pose[l],facing,l)',''' if(alturaSabueso>.015){l=2;g=0;}
 if(esSabueso(t)&&t.sabuesoExpuesto&&t.phase&&t.hp>0) {
  l=2;g=3;
  if(!t.sabuesoTexto){t.sabuesoTexto=Pg("¡Expuesto!",0xffe6a5,2.45);ht.add(t.sabuesoTexto);}
  t.sabuesoTexto.visible=true;t.sabuesoTexto.position.set(o.x,yA(o.x,o.z)+1.65,o.z);
 }else if(t.sabuesoTexto)t.sabuesoTexto.visible=false;
 qE(t,t.sp,t.m,t.d,g,a.pose[l],facing,l);
 if(alturaSabueso>.015)t.sp.position.y+=alturaSabueso;''')
one('A.kind==="infernal-sello"||A.kind==="infernal-runa"','A.kind==="infernal-sello"||A.kind==="infernal-runa"||A.kind==="sabueso-salto"')
one('const start=A.outline[0],p=A.end,','const start=A.shape==="lane"?mix(A.outline[0],A.outline[3],.5):A.outline[0],p=A.end,')
one('testRumboInput:(dx,dz)=>','''testSabueso:id=>{
 const t=Jt.find(x=>x.n.id===id);
 if(!esSabueso(t))return null;
 const w=t.warning?.plan,o=t.sp.position,v=w?.end??o,dx=v.x-o.x,dz=v.z-o.z,n=Math.hypot(dx,dz)||1;
 return {foe:t.hp,x:W.x,z:W.z,enemy:[o.x,o.z],radius:Math.hypot(o.x-t.spawnX,o.z-t.spawnZ),
 kind:w?.kind,inside:w?!!w.impacts(W):false,clock:t.clock,air:o.y-yA(o.x,o.z),
 flanks:t.sabuesoFlancos||0,phase:t.phase,exposed:!!(t.phase&&t.sabuesoExpuesto),hp:fA,text:!!t.sabuesoTexto?.visible,
 side:[-dz/n,dx/n]};
 },testRumboInput:(dx,dz)=>''')
out.write_bytes(s.encode())

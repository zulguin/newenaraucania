from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:]);s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-sabueso-acecho','newen-prueba-vitral-altar')
one('return t?.topo?.i===4&&t.topo.species==="sello";','return !!(t?.sabuesoInvocado||t?.topo?.i===4&&t.topo.species==="sello");')
one('const sign=t.topo.id==="mini-oeste"?-1:1,','const sign=t.topo?.id==="mini-oeste"?-1:1,')
one('function aK(t,A,e){','''function altarPrepara(boss,assets){
 const base=boss.sp.position,model=topoModel("sello",4),asset=model.asset;
 const x=base.x-2.3,z=base.z-.95;
 const node={id:"vitral-sabueso-del-altar",label:"Sabueso del altar",kind:"ambush",profile:"sabueso-salto",x:x-1.35,z};
 const guard=Ar(node,assets[asset],[asset,model.cols,model.rows,model.foot,0xefbe7c]);
 guard.sp.scale.multiplyScalar(1.38);guard.sp.material.toneMapped=false;
 Object.assign(guard,{vitralOwner:boss,sabuesoInvocado:true,eligible:false,hp:0,maxHp:5,beast:{...model,name:node.label},
  type:node.profile,spawnX:x,spawnZ:z,stride:0,turn:0,heading:1});
 const seal=new ot(XR.clone(),new Ht({color:0xecc584,transparent:true,opacity:.72,side:yt,depthWrite:false,toneMapped:false}));
 seal.rotation.x=-Math.PI/2;seal.renderOrder=3;seal.position.set(x,yA(x,z)+.14,z);seal.visible=false;ht.add(seal);
 const text=Pg("El altar se enciende",0xffedbd,3.5);text.position.set(x,yA(x,z)+1.22,z);text.visible=false;ht.add(text);
 boss.vitralAltar={guard,seal,text,x,z,at:null,count:0,phase:"reposo",pause:false};
}
function altarLimpia(boss){
 const v=boss.vitralAltar;if(!v)return;
 ee(v.guard);v.guard.eligible=false;v.guard.hp=0;v.guard.sp.visible=false;
 if(v.guard.sabuesoTexto)v.guard.sabuesoTexto.visible=false;
 v.seal.visible=v.text.visible=false;v.pause=false;v.phase="cerrado";
}
function altarReintento(boss){
 if(!boss?.vitralAltar)return;
 altarLimpia(boss);
 const v=boss.vitralAltar,g=v.guard;
 Object.assign(v,{at:null,enterAt:null,count:0,phase:"reposo"});
 Object.assign(g,{turn:0,clock:0,phase:false,lastPlan:null,sabuesoRodeo:0,sabuesoExpuesto:false,newenDrawCommitted:null});
 boss.hp=boss.maxHp;boss.turn=0;boss.clock=0;boss.phase=false;boss.lastPlan=null;ee(boss);
 boss.sp.position.set(boss.spawnX,yA(boss.spawnX,boss.spawnZ),boss.spawnZ);
}
function altarActualiza(boss){
 const v=boss.vitralAltar;if(!v)return false;
 if(boss.hp<=0){altarLimpia(boss);return false;}
 if(v.at===null&&boss.hp<=boss.maxHp/2&&!boss.warning){
  v.at=pA;v.count++;v.phase="aviso";v.pause=true;v.seal.visible=v.text.visible=true;
  q("message").textContent="El Demonio del Vitral Roto enciende el altar.";
 }
 if(v.phase==="aviso"){
  v.seal.scale.setScalar(1.05+.24*Math.sin((pA-v.at)*8));
  if(pA-v.at>=1.05){
   v.phase="entrada";v.enterAt=pA;v.text.visible=false;
   const g=v.guard;g.sp.position.set(v.x,yA(v.x,v.z),v.z);g.hp=g.maxHp;g.eligible=true;g.sp.visible=true;
   const dx=W.x-v.x,dz=W.z-v.z,d=Math.hypot(dx,dz)||1;
   const run=Math.min(5.2,Math.max(.6,d-1.95));v.entryTo=[v.x+dx/d*run,v.z+dz/d*run];
   q("message").textContent="El sabueso sale del costado del altar.";
  }
 }
 if(v.phase==="entrada"){
  const g=v.guard,u=Math.min(1,(pA-v.enterAt)/.78),x=v.x+(v.entryTo[0]-v.x)*u,z=v.z+(v.entryTo[1]-v.z)*u;
  g.stride+=Math.hypot(x-g.sp.position.x,z-g.sp.position.z);g.sp.position.set(x,yA(x,z),z);
  if(u>=1){g.spawnX=x;g.spawnZ=z;v.seal.visible=false;v.phase="turno del sabueso";}
 }
 if(v.pause&&v.enterAt!=null&&((v.guard.turn>0&&(v.guard.clock>=.55||!v.guard.phase))||!v.guard.hp||pA-v.enterAt>6.6)){
  v.pause=false;v.phase="alternan";v.seal.visible=false;
 }
 return v.pause||!!v.guard.warning;
}
function aK(t,A,e){''')
one('let r=!1,alturaSabueso=0;if(t.hp>0)', 'const pausaVitral=altarActualiza(t);let r=!1,alturaSabueso=0;if(t.hp>0)')
one('if(rodeaSabueso(t,e,p)||marcaFlanco(t,e)){r=true;}else if(!m&&p<','''if(t.sabuesoInvocado&&t.vitralOwner.vitralAltar.phase==="entrada"){r=true;}
 else if(pausaVitral||t.sabuesoInvocado&&t.vitralOwner.warning){/* Finish a committed attack only. */}else if(rodeaSabueso(t,e,p)||marcaFlanco(t,e)){r=true;}else if(!m&&p<''')
one('}else if(i.bestiary||t.siege||t.chaloActor){let c=','}else if(i.bestiary||t.siege||t.chaloActor||t.sabuesoInvocado){let c=')
one('ee(t),q("message").textContent="Te venci', 'ee(t),altarReintento(t.vitralOwner||t),q("message").textContent="Te venci')
one('if(t.topo){ee(t);t.down=pA;_e.add(t.n.id);return topoGift(t.topo)}','''if(t.sabuesoInvocado){ee(t);t.down=pA;if(t.sabuesoTexto)t.sabuesoTexto.visible=false;return!0;}
 if(t.topo){if(t.vitralAltar)altarLimpia(t);ee(t);t.down=pA;_e.add(t.n.id);return topoGift(t.topo)}''')
one('eligible:Lo().level>=tr.gate,spawnX:unit.sp.position.x,spawnZ:unit.sp.position.z,turn:0,stride:0,heading:1});\n continue;', '''eligible:Lo().level>=tr.gate,spawnX:unit.sp.position.x,spawnZ:unit.sp.position.z,turn:0,stride:0,heading:1});
 if(tr.i===4&&tr.boss)altarPrepara(unit,t);
 continue;''')
one('testRumboInput:(dx,dz)=>','''testAltarVitral:()=>{
 const b=Jt.find(t=>t.vitralAltar),v=b?.vitralAltar,g=v?.guard;
 if(!v)return null;
 return {boss:b.hp,max:b.maxHp,bossWarning:!!b.warning,state:v.phase,count:v.count,at:v.at,paused:v.pause,
  altar:v.seal.visible,exit:[v.x,v.z],guard:[g.sp.position.x,g.sp.position.z],guardHp:g.hp,guardVisible:g.sp.visible,
  hero:[W.x,W.z],spawn:[g.spawnX,g.spawnZ],guardClock:g.clock,guardPhase:g.phase,flank:g.sabuesoRodeo,guardWarning:g.warning?.plan?.kind??null,guardTurn:g.turn,foes:Jt.filter(t=>t.sabuesoInvocado).length};
 },testRumboInput:(dx,dz)=>''')
out.write_bytes(s.encode())

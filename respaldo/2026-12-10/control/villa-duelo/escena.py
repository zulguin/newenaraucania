import sys
from pathlib import Path
s=Path(sys.argv[1]).read_text()
at='testCasaSculta:async'
assert s.count(at)==1
s=s.replace(at,'''testVillaPelea:async op=>{
 if(op==="arrancar"){
   usarCasaSculta=true;ai="french_f";
   if(!await co("europe",null,null,false)||!casaRelieve)return null;
   AI({weapon:true,skin:false,armor:false,back:false});Oo();
   const enemies=Jt.filter(t=>t.sp&&!t.human&&!t.n.boss&&t.hp>0);
   const foe=enemies.find(t=>/ladron/i.test(t.d?.[0]||""))||enemies.find(t=>t.n?.kind==="hunt")||enemies[0];
   const village=parcelaRelieve;const house=casaRelieve;if(!foe||!village)return {found:enemies.map(x=>[x.n.label,x.d?.[0]])};
   const x=house.x,z=house.z;
   const ground=(x,z)=>yA(x,z);
   for(const enemy of Jt)if(enemy!==foe)enemy.eligible=false;
   foe.eligible=true;foe.quest=null;foe.hp=foe.maxHp=14;foe.clock=.15;foe.phase=false;foe.hit=0;foe.spawnX=x+.95;foe.spawnZ=z+4.1;
   foe.sp.position.set(foe.spawnX,ground(foe.spawnX,foe.spawnZ),foe.spawnZ);
   W.set(x-4.25,ground(x-4.25,z+3.7),z+3.7);qt.set(0,0,0);oe.clear();at.x=at.y=0;fA=100;qo();
   ut.position.copy(W).add(new b(-3,7.25,8.55));ni.copy(W).add(new b(.6,.95,-1.55));ut.lookAt(ni);
   const painter=await sB("french_h",{weapon:true,skin:false});if(!painter)return null;
   window.villaDemo={foe,x,z,village,painter};LE(0,false);Si.drain();
 }
 const d=window.villaDemo;if(!d)return null;
 if(op==="render"||op==="arrancar"){
  const f=d.foe, mat=f.sp.material,aim=f.warning||f.phase;
  const row=aim?2:0,col=aim?Math.min(7,Math.max(1,Math.floor(f.clock*7)%8)):Math.floor(pA*4)%8;
  const side=rumboPantallaEntre(f.sp.position,W,-1);
  d.painter.draw({row,col,face:side,low:false,t:pA,weaponOverride:"",kind:"blade"});
  mat.map=d.painter.texture;mat.opacity=1;mat.rotation=f.hit>0?side*Math.min(.12,f.hit*.34):0;
  f.sp.center.set(.5,.058);f.sp.scale.set(4.5,2.8,1);
  ho.render(te,ut);if(op==="render")return;
 }
 return {key:JA,villa:d.village.label,enemy:d.foe.n.label,enemyArt:d.foe.d?.[0],foeHp:d.foe.hp,hp:fA,t:pA,
  x:W.x,z:W.z,fx:d.foe.sp.position.x,fz:d.foe.sp.position.z,
  scene:[d.x,d.z],phase:d.foe.phase,clock:d.foe.clock,warn:!!d.foe.warning,
  cast:Be?.phase||null,hit:Be?.hits||0,house:casaRelieve.source,
  inArena:!!eA,nearTown:ar.some(n=>Math.hypot(W.x-n.x,W.z-n.z)<n.r+.6)};
 },testCasaSculta:async''',1)
Path(sys.argv[2]).write_text(s)

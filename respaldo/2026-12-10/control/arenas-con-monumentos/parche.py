from pathlib import Path
import sys
src,dst=sys.argv[1:3]
s=Path(src).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('function arenaBioStart(a){',(Path(__file__).parent/'patio.js').read_text()+'\nfunction arenaBioStart(a){')
one(' if(k==="magia")arenaRayoStart(a);',' patioConstruir(a);\n if(k==="magia")arenaRayoStart(a);')
one('function arenaBioTick(a){\n arenaRayoTick(a);','function arenaBioTick(a){\n if(a.patio?.water)a.patio.water.value=arenaBioReduced.matches||tt<35||!Rt.state().on?0:pA;\n arenaRayoTick(a);')
one(' for(const [dx,dz,r] of layouts[a.config.layout]){',' for(const [dx,dz,r] of (a.config.size===1?(a.config.layout===1?[]:[[-a.rx*.60,1.9,.83],[a.rx*.60,-1.9,.83]]):a.config.size===3?[[-a.rx*.44,-a.rz*.57,1.03],[a.rx*.44,a.rz*.57,1.03]]:[[-a.rx*.20,-a.rz*.63,1.06],[a.rx*.20,a.rz*.63,1.06],[-a.rx*.62,a.rz*.26,1.03],[a.rx*.62,-a.rz*.26,1.03]])){')
one('"Campana del espejo","Daña y ralentiza", "slow",0,-.11','"Campana del espejo","Daña y ralentiza", "slow",0,-.41')
if "--qa" in sys.argv:
 one("var da=false;window.NewenWorldTour=", "var da=true;window.NewenWorldTour=")
 one("testSoundEvents:()=>Si.drain()",'''testPatio:(op)=>{
 const a=eA;if(!a?.patio)return null;
 const player=a.me.sp.position,rival=a.units.find(u=>u.team!==a.me.team).sp.position;
 const {name,center,posts,mesh,triangles}=a.patio;
 const set=(p,x,z)=>p.set(a.x+x,yA(a.x+x,a.z+z),a.z+z);
 if(op==="cover"){
  const [x,z,r]=center;
  const from={x:x-r-.6,z},to={x:x+r+.6,z},q={x,z:z+.02};
  const touch=arenaCoverBetween(a,from,to)?.feature===name;
  arenaCoverWalk(a,q,from.x,from.z);
  return {touch,walk:Math.hypot(q.x-x,q.z-z)>=r+.249,visible:mesh.visible};
 }
 if(op==="block"||op==="flank"){
  const [,z,r]=center,zz=op==="flank"?z-a.z+r+.35:z-a.z;
  set(player,-2.02,zz);set(rival,2.02,zz); const initial=a.units.find(u=>u.team!==a.me.team).hp;
  q("attack").disabled=false;
  const fire=mk(a.me,a.units.find(u=>u.team!==a.me.team),0);
  return {fire,from:initial,to:a.units.find(u=>u.team!==a.me.team).hp};
 }
 if(op==="campana"){
  const m=a.mechanism;
  player.set(m.x,yA(m.x,m.z),m.z);
  rival.set(m.x+1.10,yA(m.x+1.10,m.z),m.z);
  const before=a.units.find(u=>u.team!==a.me.team).hp;
  const yes=arenaPull(a,a.me);pA=m.alarm+.001;arenaMechanismTick(a,0);
  return {yes,before,after:a.units.find(u=>u.team!==a.me.team).hp,own:a.me.hp};
 }
 if(op==="gate"){
  const go=a.rebounds[0];
  player.set(go.x,yA(go.x,go.z),go.z);const yes=arenaPull(a,a.me);
  for(let i=0;i<38;i++){pA+=1/60;arenaMoveRebound(a,a.me);}
  return {yes,distance:Math.hypot(player.x-go.toX,player.z-go.toZ),end:!a.me.rebound};
 }
 if(op==="bolt"){
  const u=a.rayo;u.idx=0;u.until=pA+.01;
  const [x,z]=arenaRayoCenter(a,u);
  player.set(x,yA(x,z),z);rival.set(x+.23,yA(x+.23,z),z);
  pA+=.018;arenaRayoTick(a);
  return {hp:[a.me.hp,a.units.find(t=>t.team!==a.me.team).hp],hits:u.affected};
 }
 if(op==="timeout"){a.deadline=performance.now()-1;arenaTimeEnd(a);return {reason:a.reason,outcome:a.outcome};}
 if(op==="wide"){
  const y=yA(a.x,a.z);ut.position.set(a.x+.2,y+(a.config.size===1?10.1:14.6),a.z+(a.config.size===1?11.3:16.7));
  ni.set(a.x,y+.64,a.z-.15);ut.lookAt(ni);ut.updateMatrixWorld();ho.render(te,ut);
 }
 if(op==="fixture"){const z=a.config.size===1?2.98:3.6;set(player,-2.5,z);set(rival,2.5,z);LE(0,true);}
 return {name,center,posts,triangles,draws:ho.info.render.calls,count:a.cover.length,obstacles:a.cover.map(c=>[c.x,c.z,c.r]),spawns:a.units.map(u=>[u.sp.position.x,u.sp.position.z]),
  zone:a.bioma[1],range:[a.x,a.z,a.rx,a.rz],mechanism:[a.mechanism.d[3],a.mechanism.x,a.mechanism.z],
  gates:a.rebounds.map(r=>[r.x,r.z]),clock:arenaRoundNow(a),rayo:a.rayo?.slots.length||0};
 },testSoundEvents:()=>Si.drain()''')
Path(dst).write_text(s)

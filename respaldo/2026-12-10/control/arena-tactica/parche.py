from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:]);b=src.read_bytes()
assert sha256(b).hexdigest()=="ed6a1c5809c350d65e259ceb2b1e7857f524150fe1b7c8e12827321b9e9560a8"
s=b.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('const arenaSec=120;',Path(__file__).with_name('tactica.js').read_text()+'\nconst arenaSec=120;')
one('n.deadline=performance.now()+arenaSec*1e3,arenaAddMechanism(n),','n.deadline=performance.now()+arenaSec*1e3,arenaTacSetup(n),arenaAddMechanism(n),')
one('let before=A.hp;A.hp=Math.max(0,A.hp-(CK[e]||10))','if(arenaBlockReal(eA,t,A))return!1;let before=A.hp;A.hp=Math.max(0,A.hp-(CK[e]||10))')
one('W.addScaledVector(qt,t);if(casaRelieve','W.addScaledVector(qt,t);if(eA&&!eA.guest){arenaMoveRebound(eA,eA.me);arenaCoverWalk(eA,W,s,n);}if(casaRelieve')
one('if(s&&!A.pending)if(A.mode==="remote")','if(s&&!A.pending&&!A.rebound)if(A.mode==="remote")')
one('pA>A.next&&pA>=A.time[I]&&p<c&&','arenaBotFlank(e,A,s)?void 0:pA>A.next&&pA>=A.time[I]&&p<c&&')
one('a&&!A.pending&&!e.guest&&(i.addScaledVector(A.velocity,t*(A.arenaSlowUntil>pA?.50:1)),hk(i,.28));','if(a&&!e.guest){let ax=i.x,az=i.z;if(A.rebound)arenaMoveRebound(e,A);else if(!A.pending)i.addScaledVector(A.velocity,t*(A.arenaSlowUntil>pA?.50:1));arenaCoverWalk(e,i,ax,az);hk(i,.28);}')
one('if(eA&&(fA<=0||eA.awaiting||eA.outcome))','if(eA&&(fA<=0||eA.awaiting||eA.outcome||eA.me.rebound))')
one('const m=a?.mechanism;\n if(!m','const m=a?.mechanism,r=who?arenaClosestRebound(a,who):null;\n if(r)return arenaRebound(a,who,r);\n if(!m')
one('const near=Math.hypot(a.me.sp.position.x-m.x,a.me.sp.position.z-m.z)<=2.55;','const r=arenaClosestRebound(a,a.me);\n const near=r||Math.hypot(a.me.sp.position.x-m.x,a.me.sp.position.z-m.z)<=2.55;')
one('const use=near&&!a.outcome&&a.me.hp>0;','const use=!!near&&!a.outcome&&a.me.hp>0;')
one('const off=a.awaiting||!!m.alarm||pA<m.ready;','const off=a.awaiting||(r?!!a.me.rebound||pA<(a.reboundUntil||0):!!m.alarm||pA<m.ready);')
one('const bt="Activar "+label;','const bt=r?"Usar paso del espejo":"Activar "+label;')
one('let txt=a.outcome?"":m.alarm?','let txt=a.outcome?"":!m.alarm&&performance.now()<(a.coverToast||0)?"Ataque bloqueado por cobertura":performance.now()<(a.reboundToast||0)?"Paso lateral · sin daño":r?"Paso del espejo · cambia de flanco":m.alarm?')
one('v.x+=x/n*2.25;v.z+=z/n*2.25;hk(v,.35);','''const from={x:v.x,z:v.z},end={x:v.x+x/n*2.25,z:v.z+z/n*2.25};
    if(!arenaCoverBetween(a,from,end)){v.x=end.x;v.z=end.z;}
    arenaCoverWalk(a,v,from.x,from.z);hk(v,.35);''')
one('reason:t.reason,mechanism:','reason:t.reason,reboundUntil:t.reboundUntil||0,mechanism:')
one('A.reason=t.reason==="time"?"time":null;','A.reason=t.reason==="time"?"time":null;if(Number.isFinite(t.reboundUntil))A.reboundUntil=t.reboundUntil;')
one('testArenaLab:(op)=>{','''testArenaTactic:(op)=>{
 const a=eA;if(!da||!a?.cover?.length||a.guest)return null;
 const rival=a.units.find(u=>u!==a.me);
 if(op==="blocked"||op==="flank"){
  const p=a.cover[0],z=p.z+(op==="flank"?-2.15:0);
  const apply=(v,x,z)=>v.set(x,yA(x,z),z);
  apply(W,p.x-1.78,z);apply(rival.sp.position,p.x+1.78,z);
  rival.mode="remote";rival.velocity.set(0,0,0);rival.pending=null;
  qt.set(0,0,0);Mt=null;Ys.fill(0);si=pA-3;St=1;
 }
 if(op==="gate"){
  const g=a.rebounds[0];if(!g)return null;
  W.set(g.x,yA(g.x,g.z),g.z);qt.set(0,0,0);
 }
 if(op==="walk"){
  const p=a.cover[0];W.set(p.x-1.4,yA(p.x-1.4,p.z),p.z);
  qt.set(0,0,0);at.x=1;at.y=0;
 }
 if(op==="stop")at.x=at.y=0;
 if(op==="draw"){Gp();ho.render(te,ut);}
 return {pHp:fA,enemy:rival.hp,blocked:a.coverBlocks||0,obstacle:arenaCoverBetween(a,W,rival.sp.position)!==null,
 pos:[W.x,W.z],target:a.rebounds[0]?[a.rebounds[0].toX,a.rebounds[0].toZ]:null,
 toast:q("arenaFieldStatus").textContent,rebound:!!a.me.rebound,stone:[a.cover[0].x,a.cover[0].z,a.cover[0].r]};
 },testArenaLab:(op)=>{''')
out.write_bytes(s.encode())

import sys,hashlib
from pathlib import Path
src,dst=map(Path,sys.argv[1:])
b=src.read_bytes()
assert hashlib.sha256(b).hexdigest()=='a1a34aafe44ad2e368f95ec6f18c894d73e5013ab4300cbcc28fa5ce934ffb3a'
s=b.decode()
def one(x,y):
 global s
 assert s.count(x)==1,(x,s.count(x))
 s=s.replace(x,y,1)
one('#practiceHud button{pointer-events:auto;', '''#arenaClock{float:right;font-weight:900;font-variant-numeric:tabular-nums;font-size:15px;letter-spacing:.08em;color:#fff5db}
#arenaClock.urgent{color:#ffb6a1}
#arenaFieldStatus{font-size:10px;color:#f0d294;min-height:13px}
#arenaUse{position:fixed;bottom:max(17vh,54px);right:max(14px,env(safe-area-inset-right));z-index:14;background:#251905;color:#fff1bf;border:1px solid #ffe1a4;padding:9px;pointer-events:auto;font-size:12px}
#arenaUse[disabled]{opacity:.62}
#curtain[data-arena-variant] #regionCoverImage{object-position:var(--arena-crop,50%) 45%}
#curtain[data-arena-variant="1"]{--arena-crop:64%;--load-gold:#dab2ff}
#curtain[data-arena-variant="3"]{--arena-crop:78%;--load-gold:#ffd59a}
#curtain[data-arena-variant="4"]{--arena-crop:24%;--load-gold:#bdeaff}
#curtain[data-arena-variant="5"]{--arena-crop:69%;--load-gold:#ffb093}
#curtain[data-arena-variant="6"]{--arena-crop:25%;--load-gold:#f5da9e}
#curtain[data-arena-variant="7"]{--arena-crop:72%;--load-gold:#a9f6f9}
#curtain[data-arena-variant="8"]{--arena-crop:22%;--load-gold:#f7b397}
#practiceHud button{pointer-events:auto;''')
one('<small id="practiceModeLabel">ARENA · 2.5D</small>','''<small id="practiceModeLabel">ARENA · 2.5D</small><span id="arenaClock" aria-label="Tiempo restante">2:00</span>''')
one('<div class="practiceSub"><span id="practiceResult"','''<div id="arenaFieldStatus"></div>
 <div class="practiceSub"><span id="practiceResult"''')
one('</section>\n<script>Object.assign(window.__newenTourArt,{"best_pacha_kuyen"','</section><button id="arenaUse" type="button" hidden>Activar mecanismo</button>\n<script>Object.assign(window.__newenTourArt,{"best_pacha_kuyen"')
one('function LR(t,A){let e=q("regionCover")','function LR(t,A){if(arenaLoading(t,A))return;let e=q("regionCover")')
one('l&&await new Promise(u=>setTimeout(u,Math.max(0,850-(performance.now()-g))))','(l||arenaCover&&!da)&&await new Promise(u=>setTimeout(u,Math.max(0,(l?850:650)-(performance.now()-g))))')
one('function BK(t,A){let e=mK[A],i=Gi.get(e.base)','function BK(t,A){let d=arenaSpec(t,A),e={...mK[A],base:d[0],accent:d[8]},i=Gi.get(e.base)')
one('function Ik(t){if(!(!eA||eA.outcome)){eA.winner=t,eA.outcome=t===eA.me.team?"win":"loss";','function Ik(t){if(!(!eA||eA.outcome)){eA.finalClock=arenaRoundNow(eA);eA.winner=t,eA.outcome=t==="draw"?"draw":t===eA.me.team?"win":"loss";')
one('eA.outcome==="win"?"Victoria en la arena":"Derrota en la arena"','''(eA.reason==="time"?"Tiempo agotado · ":"")+(eA.outcome==="win"?"Victoria":eA.outcome==="draw"?"Empate":"Derrota")''')
one('function arenaImpactPaint(a){',Path(__file__).with_name('sistema.js').read_text()+'\nfunction arenaImpactPaint(a){')
one('ck(eA),eA=null,ai=e.player,!await co(xi,null,"boss",!0,A.role)','ck(eA),eA=null,ai=e.player,arenaCover={d:arenaSpec(e.size,e.layout),size:e.size,layout:e.layout,name:up(e.size,e.layout),exit:false},!await co(xi,null,"boss",!0,A.role)')
one('eA=n,uK(n,a.t),q("practiceModeLabel")','eA=n,n.deadline=performance.now()+arenaSec*1e3,arenaAddMechanism(n),uK(n,a.t),q("practiceModeLabel")')
one('finally{ui=!1}}async function Zg','finally{arenaCover=null;ui=!1}}async function Zg')
one('async function Zg(){let t=eA;if(!t||ui)return!1;ui=!0,eA=null,ck(t),','async function Zg(){let t=eA;if(!t||ui)return!1;const {size,layout}=t.config;arenaCover={d:arenaSpec(size,layout),size,layout,name:up(size,layout),exit:true};q("arenaUse").hidden=true;ui=!0,eA=null,ck(t),')
one('finally{ui=!1}}function Gp(){if(!eA)return;arenaImpactPaint(eA);','finally{arenaCover=null;ui=!1}}function Gp(){if(!eA)return;arenaImpactPaint(eA);arenaExtraHud(eA);')
one('q("practiceExit").onclick=()=>{Zg()};let t={start:jg','q("practiceExit").onclick=()=>{Zg()};q("arenaUse").onclick=arenaPress;let t={start:jg')
one('function LE(t,A=!0){if(!Qi','function LE(t,A=!0){if(eA&&!eA.guest&&arenaTimeEnd(eA)){Gp();return;}if(!Qi')
one('function Mo(t=0){if(eA&&','function Mo(t=0){if(eA&&!eA.guest&&arenaTimeEnd(eA))return!1;if(eA&&')
one(')*jt.moveFactor,s=W.x,n=W.z;',')*jt.moveFactor*(eA?.me.arenaSlowUntil>pA?.50:1),s=W.x,n=W.z;')
one('i.addScaledVector(A.velocity,t),hk(i,.28)','i.addScaledVector(A.velocity,t*(A.arenaSlowUntil>pA?.50:1)),hk(i,.28)')
one('A.guest||(A.me.hp=fA);for(let e of A.units)','A.guest||(A.me.hp=fA);arenaMechanismTick(A);for(let e of A.units)')
one('if(!Number.isSafeInteger(A.seq)||A.seq<0||A.seq<=i.input.seq)return!1;i.input.seq=A.seq}let a=','if(!Number.isSafeInteger(A.seq)||A.seq<0||A.seq<=i.input.seq)return!1;i.input.seq=A.seq}if(A.use===true)arenaPull(e,i);let a=')
one('at:pA,winner:t.winner,outcome:t.outcome,actors:', '''at:pA,winner:t.winner,outcome:t.outcome,remaining:t.outcome?t.finalClock:arenaRoundNow(t),reason:t.reason,mechanism:t.mechanism?{ready:t.mechanism.ready,alarm:t.mechanism.alarm,flash:t.mechanism.flash,affected:t.mechanism.affected}:null,actors:''')
one('A.lastApplied=t.at,pA=t.at,A.awaiting=!1;for(let i of t.actors)', '''A.lastApplied=t.at,pA=t.at,A.awaiting=!1;
 if(Number.isFinite(t.remaining))A.remaining=Math.min(arenaSec,Math.max(0,t.remaining));
 A.reason=t.reason==="time"?"time":null;
 if(A.mechanism&&t.mechanism)for(const k of ["ready","alarm","flash","affected"])if(Number.isFinite(t.mechanism[k]))A.mechanism[k]=t.mechanism[k];
 for(let i of t.actors)''')
one('(t.winner==="a"||t.winner==="b")&&Ik(t.winner)','["a","b","draw"].includes(t.winner)&&Ik(t.winner)')
one('...G.slot===void 0?{}:{slot:G.slot},seq:G.seq','...G.slot===void 0?{}:{slot:G.slot},use:G.use===true,seq:G.seq')
one('y.slot===void 0&&L-(u.sent||0)<46','y.use!==true&&y.slot===void 0&&L-(u.sent||0)<46')
one('dz:Jg(y.dz),...y.slot===void 0?{}:{slot:y.slot}','dz:Jg(y.dz),use:y.use===true,...y.slot===void 0?{}:{slot:y.slot}')
one('testAltarVitral:()=>{','''testArenaLab:(op)=>{
 const a=eA,m=a?.mechanism;if(!m||!da||a.guest)return null;
 if(op==="near"||op==="stage"){
   W.set(m.x+.1,yA(m.x+.1,m.z),m.z);
   qt.set(0,0,0);
   if(op==="stage"){
    const foe=a.units.find(x=>x.team!==a.me.team&&x.hp>0);
    foe.sp.position.set(m.x+2.25,yA(m.x+2.25,m.z),m.z+.12);foe.velocity.set(0,0,0);foe.next=pA+2.5;foe.mode="remote";
   }
 }
 if(op==="release"){const f=a.units.find(x=>x.team!==a.me.team);f.mode="bot";f.next=pA+.12;}
 if(op==="time")a.deadline=performance.now()-5;
 if(op==="reset"){for(const u of a.units)u.hp=100;fA=100;}
 if(op==="screen"){arenaExtraHud(a);ho.render(te,ut);}
 const f=a.units.find(x=>x.team!==a.me.team),v=f.sp.position;
 return {type:m.d[5],name:m.d[3],ready:m.ready,alarm:m.alarm,flash:m.flash,affected:m.affected,shape:m.warning.visible,
  outcome:a.outcome,reason:a.reason,sequence:m.sequence,live:a.units.map(x=>[x.id,x.hp]),seconds:arenaRoundNow(a),foe:[v.x,v.z],slow:(f.arenaSlowUntil||0)>pA,mPosition:[m.x,m.z]};
 },testAltarVitral:()=>{''')
dst.write_bytes(s.encode())

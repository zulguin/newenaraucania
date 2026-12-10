from pathlib import Path
import sys, hashlib
src,dst=map(Path,sys.argv[1:]); b=src.read_bytes()
assert hashlib.sha256(b).hexdigest()=="851d8633200a95ab451c09835b856b0136aaa275bb59cf5be511e340fcc971b4"
s=b.decode()
def one(x,y):
 global s
 assert s.count(x)==1,(x,s.count(x))
 s=s.replace(x,y,1)
one('.practiceSub{','''#arenaImpact{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:4px;height:19px;overflow:hidden}
#arenaImpact span{align-self:center;justify-self:stretch;padding:1px 4px;border-radius:4px;border:1px solid currentColor;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(9px,1.7vw,12px);font-weight:700;text-align:center;background:#12232b;line-height:1.15}
#arenaImpact [hidden]{visibility:hidden;display:block!important}
#arenaHitIn{color:#ffdbc9}#arenaHitOut{color:#effff5}
.practiceSub{''')
one(' <div class="practiceSub"><span id="practiceResult"', ''' <div id="arenaImpact" aria-hidden="true"><span id="arenaHitIn" hidden></span><span id="arenaHitOut" hidden></span></div>
 <div class="practiceSub"><span id="practiceResult"''')
one('function mk(t,A,e){','''// Presentation only: report confirmed HP loss, not the cast animation.
function arenaMarca(a,t,A,loss){
 if(!a||!Number.isFinite(loss)||loss<=0)return;
 const key=A===a.me?"received":t===a.me?"dealt":null;
 if(!key)return;
 const view=a.impactUI??(a.impactUI={});
 const old=view[key],now=performance.now();
 view[key]={until:now+900,amount:loss+(old&&old.until>now?old.amount:0)};
}
function arenaImpactPaint(a){
 const now=performance.now();
 for(const [key,id,copy] of [["received","arenaHitIn","! Recibiste"],["dealt","arenaHitOut","✓ Acertaste"]]){
  const mark=a.impactUI?.[key],el=q(id),visible=!!mark&&now<mark.until;
  if(el.hidden===visible)el.hidden=!visible;
  if(visible){const label=copy+" "+Math.round(mark.amount);if(el.textContent!==label)el.textContent=label;}
 }
}
function mk(t,A,e){''')
one('A.hp=Math.max(0,A.hp-(CK[e]||10)),A.hit=.19','let before=A.hp;A.hp=Math.max(0,A.hp-(CK[e]||10)),arenaMarca(eA,t,A,before-A.hp),A.hit=.19')
one('function Gp(){if(!eA)return;let t=eA.me','function Gp(){if(!eA)return;arenaImpactPaint(eA);let t=eA.me')
# In a 1v1, attribute positive confirmed damage received from host by each seat only.
# In group replicas don't guess who delivered a hit: still indicate the user's own HP loss.
one('r=a.hp;a.hp=i.hp,a.hit=i.hp<r?.19:a.hit','r=a.hp;if(A.firstSnapshot===!0&&i.hp<r){const src=a===A.me?null:A.config.size===1?A.me:null;arenaMarca(A,src,a,r-i.hp);}a.hp=i.hp,a.hit=i.hp<r?.19:a.hit')
dst.write_bytes(s.encode())

from pathlib import Path
from hashlib import sha256
import sys

p,out=map(Path,sys.argv[1:])
b=p.read_bytes()
assert sha256(b).hexdigest()=="8c4b706494eca7522a17052a2b489f85af7e10010a3aa1e14d9fcdeae8c3125c"
s=b.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)

once('#bossCastBar{display:block;height:100%;transform-origin:left;background:#ffd383}', '''#bossCastBar{display:block;height:100%;transform-origin:left;background:#ffd383}
#bossReadout[data-newen-alert] #bossTell{display:grid;grid-template-columns:22px minmax(0,1fr);align-items:center;column-gap:5px;color:#f8f5e9}
#bossReadout[data-newen-alert] #bossTell svg{display:block;width:18px;height:18px;margin:0}
#bossReadout[data-newen-alert] #bossTell b{display:block;font-size:clamp(10px,1.6vw,14px);line-height:1.14;color:#fff}
#bossReadout[data-newen-alert] #bossTell small{display:block;color:#e0d8ce;margin-top:2px;font-size:clamp(8px,1.1vw,11px)}
#bossReadout[data-newen-alert] #bossCastTrack{position:relative;height:6px;margin-top:5px;background:#2d3034;border:1px solid #9b9388}
#bossReadout[data-newen-alert] #bossCastTrack::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 calc(25% - 1px),#26262a calc(25% - 1px) 25%)}
#bossReadout[data-newen-alert] #bossCastBar{background:#f8f3e5}''')
once('''function _R(t){let A=q("bossReadout"),e=q("bossCastTrack");if(e.hidden=!t?.warning,t?.warning){let E=t.warning,l=E.zones?.find(g=>!g.done)?.at??E.plan.windup??Ss[t.type]?.windup??1;q("bossCastBar").style.transform="scaleX("+Math.min(1,Math.max(0,(t.clock-(E.started??(t.beast?0:.24)))/l))+")"}''',
'''function _R(t){let A=q("bossReadout"),e=q("bossCastTrack");
const plan=t?.warning?.plan,vitral=t?.beast?.source==="newen/familias-sombra"&&
 (plan?.kind==="infernal-sello"||plan?.kind==="infernal-runa");
const cue=vitral?(plan.shape==="disc"?"anillo":"abanico"):null;
if(cue){if(A.getAttribute("data-newen-alert")!==cue)A.setAttribute("data-newen-alert",cue);}
else if(A.hasAttribute("data-newen-alert"))A.removeAttribute("data-newen-alert");
if(e.hidden=!t?.warning,t?.warning){
 let E=t.warning,l=E.zones?.find(g=>!g.done)?.at??E.plan.windup??Ss[t.type]?.windup??1;
 const passed=Math.min(1,Math.max(0,(t.clock-(E.started??(t.beast?0:.24)))/Math.max(.001,l)));
 q("bossCastBar").style.transform="scaleX("+(vitral?1-passed:passed)+")";
}''')
once('s].join("|");if(n===kI)return;kI=n,q("bossName")','s,cue].join("|");if(n===kI)return;kI=n,q("bossName")')
once('let r=q("bossTell");if(r.textContent=s,a&&s)', '''let r=q("bossTell");
if(cue){
 const icon=document.createElement("span"),caption=document.createElement("span");
 icon.setAttribute("aria-hidden","true");
 icon.innerHTML=cue==="anillo"
 ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>'
 :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21 4 6q8-6 16 0Z"/><path d="M9 10l3 3 3-3"/></svg>';
 const action=document.createElement("b"),label=document.createElement("small");
 action.textContent=cue==="anillo"?"Sal del círculo":"Esquiva al costado";
 label.textContent=cue==="anillo"?"Explosión":"Barrido";caption.append(action,label);r.replaceChildren(icon,caption);
}else if(r.textContent=s,a&&s)''')
out.write_bytes(s.encode())

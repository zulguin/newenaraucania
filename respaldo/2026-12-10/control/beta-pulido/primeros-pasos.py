from pathlib import Path
import hashlib,sys
src=Path(sys.argv[1]);dest=Path(sys.argv[2]);raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="6b02d3592dd57b7e2a30f4e2564474475802f59a2514027443260a5c550d3c9b"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
one('function yp({storage:t=null,available:A=()=>!0,doc:e=document}={})', 'function yp({storage:t=null,available:A=()=>!0,context:scene=()=>null,doc:e=document}={})')
one('let i=(j,z,H)=>{let y=e.createElement(j);', 'let paused=false,nextUpdate=0;let i=(j,z,H)=>{let y=e.createElement(j);')
one('m=i("button","newenGuideHelp","Gu\\xEDa");E.setAttribute', 'm=i("button","newenGuideHelp","Gu\\xEDa"),pause=i("button","newenGuideEnd newenGuidePause","Minimizar"),cue=i("p","newenGuideCue");pause.type="button";cue.hidden=true;E.setAttribute')
one('c.append(M,h),l.append(g,c,I),E.append(l,p)', 'c.append(M,h,cue),l.append(g,c,I),E.append(l,pause,p)')
one('function U(j){let z=xs[a];E.hidden=!j,m.hidden=!n||j,m.setAttribute("aria-expanded",String(j)),B(j?z.target:"")}', 
'''function U(j){let z=xs[a];E.hidden=!j,m.hidden=!n||j,m.textContent=paused?"Retomar guía":"Guía",m.setAttribute("aria-label",paused?"Retomar guía de controles":"Abrir guía de controles"),m.setAttribute("aria-expanded",String(j)),B(j?z.target:"")}
function detalle(now=performance.now()){
 if(!n||!o||xs[a].key!=="interact"){cue.hidden=true;return;}
 if(now<nextUpdate&&!cue.hidden)return;
 nextUpdate=now+160;
 const spot=scene();
 const line=spot?.near?"Ya puedes pulsar Interactuar.":spot?.label?"Busca: "+spot.label:"Acércate a un personaje o puesto del poblado.";
 if(cue.textContent!==line)cue.textContent=line;
 cue.hidden=false;
}''')
one('I.textContent=j.key==="done"?"Listo":"Saltar",E.classList.remove("newenGuideArrive")','I.textContent=j.key==="done"?"Listo":"Saltar",pause.hidden=j.key==="done",E.classList.remove("newenGuideArrive")')
one('U(n&&o)}function S(){let j=!!A();n!==j&&(n=j,U(n&&o))}',
    'U(n&&o),detalle()}function S(){let j=!!A();n!==j&&(n=j,U(n&&o)),detalle()}')
one('function D(){return S(),n?(a=0,o=!0,C(),!0):!1}function G(){k(a===3?"done":"skipped"),o=!1,U(!1)}',
    'function D(){return S(),n?(paused||(a=0),paused=false,o=!0,C(),!0):!1}function G(){k(a===3?"done":"skipped"),paused=false,o=!1,U(!1)}function guardarPaso(){paused=true;o=false;U(false);detalle()}')
one('return m.addEventListener("click",D),I.addEventListener("click",G),{start:u', 'return m.addEventListener("click",D),I.addEventListener("click",G),pause.addEventListener("click",guardarPaso),{start:u')
one('state:()=>({open:o,allowed:n,step:xs[a].key})','state:()=>({open:o,allowed:n,step:xs[a].key,paused})')
one('ir=yp({storage:$i,available:','''ir=yp({storage:$i,context:()=>{
 const step=Re(), active=LS()?.id||step?.node;
 const valid=o=>o&&["npc","village","portal"].includes(o.kind);
 const target=active&&st.find(o=>o.id===active&&valid(o));
 const market=or.reduce((r,o)=>!r||Math.hypot(W.x-o.x,W.z-o.z)<Math.hypot(W.x-r.x,W.z-r.z)?o:r,null);
 return {near:!!market&&Math.hypot(W.x-market.x,W.z-market.z)<=BR||valid(Zt),label:target?.label||market?.name||null};
},available:''')
one('.newenGuideWords p{margin:3px 0 0;font-size:11px;line-height:1.24;color:#fff4e5}', '''.newenGuideWords p{margin:3px 0 0;font-size:11px;line-height:1.24;color:#fff4e5}
.newenGuideWords .newenGuideCue{font-weight:700;color:#fff1b6;margin-top:5px}
.newenGuidePause{margin:5px 0 0 38px;color:#e5efed}
.newenGuidePause[hidden],.newenGuideCue[hidden]{display:none!important}
@media(pointer:coarse){.newenGuidePause,.newenGuideHelp,.newenGuideEnd{min-height:36px}}''')
dest.write_bytes(s.encode())

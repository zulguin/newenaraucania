/* Optional Europe PvE commissions; independent of the Pacto campaign. */
(function(root){
'use strict';
const E=root.Newen18213Europe, S=root.Newen18218Story;
if(!E||!S||root.Newen18253EuropaMisiones)return;
const key='newen18253Commissions';
const missions=[
 {id:'despensa',town:'english',min:1,title:'La despensa de Mara',brief:'Las familias del granero necesitan carne para el invierno. Lleva un ciervo y dos faisanes.', tasks:[['hunt','ciervo',1],['hunt','faisan',2]],coin:18,food:2},
 {id:'carros',town:'spanish',min:4,title:'Carros sin peaje',brief:'Inés quiere que vuelvan los carros del abasto. Despeja las calzadas de tres salteadores.',tasks:[['hunt','ladron',3]],coin:39,food:2},
 {id:'corrales',town:'italian',min:8,title:'Tras la cerca del olivar',brief:'Los jabalíes están arruinando los olivos. Aparta dos del camino y reúne dos pavos de corral escapados.',tasks:[['hunt','jabali',2],['hunt','pavo',2]],coin:54,food:3},
 {id:'carga',town:'spanish',min:14,title:'La carga sin dueño',brief:'Pregunta a la vigía y derrota al cabecilla de la Cueva del Contrabando. Vuelve con Inés para registrar la carga.',tasks:[['visit','vigia',1],['cave','contrabando',1]],coin:80,food:3},
 {id:'posta',town:'dutch',min:20,title:'La posta de los tres caminos',brief:'Hendrik necesita confirmar que sus mensajeros pueden cruzar las rutas. Habla con los delegados de Francia e Italia y derrota a cuatro bandidos.',tasks:[['visit','french',1],['visit','italian',1],['hunt','ladron',4]],coin:115,food:4},
 {id:'gruta',town:'french',min:27,title:'La última guardia de Éloïse',brief:'Coordina con el guardacaminos, vence al jefe de la Gruta del Peaje y neutraliza a tres bandidos para asegurar el retorno.',tasks:[['visit','guia',1],['cave','peaje',1],['hunt','ladron',3]],coin:145,food:5},
 {id:'pacto',town:'french',min:34,title:'Las cinco villas',brief:'Tras la firma del Pacto, enlaza los cinco consejos en una ronda de avisos y mantén la ruta libre de cinco salteadores.',signed:true,tasks:[['visit','english',1],['visit','spanish',1],['visit','dutch',1],['visit','italian',1],['hunt','ladron',5]],coin:190,food:6}
];
const names={ciervo:'Ciervos',faisan:'Faisanes',ladron:'Bandidos',jabali:'Jabalíes',pavo:'Pavos de corral'};
const own=Object.prototype.hasOwnProperty;
const known=missions.map(m=>m.id);
const towns=Object.fromEntries(S.npcs().map(n=>[n.id,n]));
const cave=()=>root.Newen18218EuropeCaves;
const isSolo=()=>typeof room==='undefined'||!room;
const hero=()=>P&&gw===4&&E.faction(P)&&!E.excursion()&&isSolo();
const surface=()=>hero()&&E.surface()&&!cave()?.active?.()&&!root.Newen18212Rose?.active?.()&&!root.Newen1875Subsoil?.active?.();
const playable=()=>surface()&&ov.hidden&&!newenMenuPaused();
function local(){let found=null,best=96;for(const n of Object.values(towns)){const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<best){best=d;found=n;}}return found;}
function status(id){const o=P?.[key];return o&&own.call(o,id)&&o[id]&&typeof o[id]==='object'?o[id]:null;}
function eligible(m){return P.lvl>=m.min&&(!m.signed||S.progress()?.finished);}
function count(m,type,id){return Math.max(0,Number(status(m.id)?.counts?.[type+':'+id])||0);}
function complete(m){return !!status(m.id)&&m.tasks.every(([type,id,goal])=>count(m,type,id)>=goal);}
function next(m){const t=m.tasks.find(([type,id,n])=>count(m,type,id)<n);if(!t)return towns[m.town];
 const [type,id]=t;if(type==='visit')return towns[id];if(type==='cave')return cave()?.sites?.()?.[id];
 return (root.Newen18218Hunt?.locations?.(id)||[]).reduce((a,b)=>!a||Math.hypot(P.x-b.x,P.y-b.y)<Math.hypot(P.x-a.x,P.y-a.y)?b:a,null);
}
function record(type,id){
 let changed=false;
 for(const m of missions){const q=status(m.id);if(!q||q.claimed)continue;
  const t=m.tasks.find(a=>a[0]===type&&a[1]===id);if(!t||count(m,type,id)>=t[2])continue;
  q.counts??={};q.counts[type+':'+id]=count(m,type,id)+1;changed=true;
 }
 if(changed)save();return changed;
}
root.addEventListener('newen:europe-hunt',e=>{if(surface()&&state==='play')record('hunt',e.detail?.species);});
root.addEventListener('newen:europe-cave',e=>{if(hero()&&cave()?.active?.()&&cave()?.stats?.()?.id===e.detail?.id)record('cave',e.detail.id);});
const mode='europe-commissions';
const style=document.createElement('style');
style.textContent=`
#newenEuropaEncargos{position:fixed;z-index:53;right:max(10px,env(safe-area-inset-right));top:max(115px,16dvh);min-height:44px;max-width:44vw;border-radius:9px;padding:5px 9px;border:1px solid #cca571;background:#253a35;color:#fff0c4;font:700 12px system-ui;touch-action:manipulation}
#newenEuropaBoard{position:fixed;inset:0;z-index:2147482710;display:grid;place-items:center;background:#111b18c5;color:#f4ead5;padding:13px;font:14px/1.36 system-ui}#newenEuropaEncargos[hidden],#newenEuropaBoard[hidden]{display:none!important}
#newenEuropaBoard section{width:min(510px,100%);max-height:calc(100dvh - 28px);overflow:auto;box-sizing:border-box;padding:13px;border:1px solid #bca46a;border-radius:13px;background:#28352f}
#newenEuropaBoard h2{margin:.1em 0;font-size:22px}#newenEuropaBoard h3{margin:.15em 0;color:#f8dfae;font-size:16px}
#newenEuropaBoard p{margin:6px 0}#newenEuropaBoard article{padding:8px 0;border-top:1px solid #ffffff2b}#newenEuropaBoard button{min-height:44px;padding:4px 9px;border-radius:8px;border:1px solid #ad9a71;background:#3a4b3d;color:#fff2cc;font:700 13px system-ui;touch-action:manipulation}#newenEuropaBoard ul{padding-left:24px;margin:6px 0}#newenEuropaBoard nav{display:flex;gap:7px;padding:8px 0;flex-wrap:wrap}#newenEuropaBoard button[aria-pressed=true]{background:#7c6336}
@media(max-height:490px){#newenEuropaEncargos{top:82px}}`;
document.head.append(style);
const button=document.createElement('button'), board=document.createElement('div');
button.id='newenEuropaEncargos';button.type='button';button.textContent='Encargos PvE';button.hidden=true;
board.id='newenEuropaBoard';board.hidden=true;
document.body.append(button,board);
let tab='local',focus=null;
function render(){
 const n=local(), active=missions.filter(m=>status(m.id)&&!status(m.id).claimed);
 const list=tab==='active'?active:missions.filter(m=>m.town===n?.id);
 const visitNeeded=n&&active.some(m=>m.tasks.some(([t,id,g])=>t==='visit'&&id===n.id&&count(m,t,id)<g));
 let body=visitNeeded?'<p><button type="button" data-cmd="visit">Hablar: confirmar el paso</button></p>':'';
 if(!list.length)body+='<p>'+(tab==='active'?'No tienes encargos activos.':'Acércate a un delegado o guía para consultar encargos y registrar visitas.')+'</p>';
 for(const m of list){const q=status(m.id),dst=q&&!q.claimed?next(m):null;
  let b='<h3>'+m.title+'</h3><p>'+m.brief+'</p><p><small>Nv '+m.min+' · '+m.coin+' monedas · '+m.food+' raciones</small></p>';
  if(q?.claimed)b+='<p><strong>✓ Entregado</strong></p>';
  else if(q){
   b+='<ul>'+m.tasks.map(([t,id,g])=>'<li>'+ (names[id]||towns[id]?.name||cave()?.sites?.()?.[id]?.name||'Objetivo')+' · '+count(m,t,id)+'/'+g+'</li>').join('')+'</ul>';
   if(dst)b+='<p><b>'+(complete(m)?'Entrega:':'Destino:')+'</b> '+(dst.land||dst.name||'zona marcada en el mapa')+(dst.land&&dst.name?' · '+dst.name:'')+'</p>';
   if(complete(m)&&n?.id===m.town)b+='<button type="button" data-cmd="claim" data-id="'+m.id+'">Entregar encargo</button>';
  }else if(eligible(m))b+='<button type="button" data-cmd="accept" data-id="'+m.id+'">Aceptar encargo</button>';
  else b+='<p>Requiere nivel '+m.min+(m.signed?' y terminar el Pacto de Europa':'')+'.</p>';
  body+='<article>'+b+'</article>';
 }
 board.innerHTML='<section role="dialog" aria-modal="true" aria-label="Encargos de Europa"><h2>Encargos de Europa</h2><p>'+ (n?.name||'Diario de expedición')+' · Misiones opcionales</p><nav><button type="button" data-cmd="local" aria-pressed="'+(tab==='local')+'">En este lugar</button><button type="button" data-cmd="active" aria-pressed="'+(tab==='active')+'">Activos ('+active.length+')</button><button type="button" data-cmd="close">Volver</button></nav>'+body+'</section>';
}
function close(){board.hidden=true;if(state===mode)state='play';focus?.focus?.();focus=null;}
function open(){if(!playable()||state!=='play')return false;focus=document.activeElement;auto=false;tab=local()?'local':'active';state=mode;board.hidden=false;render();board.querySelector('button')?.focus({preventScroll:true});return true;}
function act(cmd,id){
 if(!surface()||state!==mode||board.hidden)return false;
 const n=local(), m=known.includes(id)?missions.find(x=>x.id===id):null;
 if(cmd==='visit'&&n)return record('visit',n.id);
 if(!m||n?.id!==m.town)return false;
 if(cmd==='accept'&&eligible(m)&&!status(id)){P[key]??={};P[key][id]={counts:{},claimed:false};save();return true;}
 if(cmd==='claim'&&complete(m)&&!status(id).claimed){
  status(id).claimed=true;P.cu=(P.cu||0)+m.coin;inv.carne=(inv.carne||0)+m.food;
  save();say('✦ '+m.title+' completado','#ffdd91');return true;
 }return false;
}
button.addEventListener('click',open);
board.addEventListener('click',e=>{const b=e.target.closest('button[data-cmd]');if(e.target===board||b?.dataset.cmd==='close')return close();if(!b)return;
 const {cmd,id}=b.dataset;
 if(cmd==='active'||cmd==='local')tab=cmd;else if(!act(cmd,id))return;
 render();board.querySelector('button[aria-pressed=true]')?.focus({preventScroll:true});
});
root.addEventListener('keydown',e=>{if(board.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
 if(e.key==='Tab'){const a=[...board.querySelectorAll('button')],i=a.indexOf(document.activeElement);if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===a.length-1){e.preventDefault();(e.shiftKey?a.at(-1):a[0])?.focus();}}},true);
const old=update;update=function(){
 const r=old.apply(this,arguments);
 if(!board.hidden&&(!surface()||state!==mode))close();
 button.hidden=!(playable()&&state==='play');
 return r;
};
const map=E.map;E.map=function(c,w,h){
 const r=map.apply(this,arguments);
 if(!r||!surface())return r;
 const m=missions.find(q=>status(q.id)&&!status(q.id).claimed), d=m&&next(m);
 if(d&&Number.isFinite(d.x)&&Number.isFinite(d.y)){
  c.save();c.fillStyle='#85ead6';c.strokeStyle='#193f35';c.lineWidth=1;const x=d.x*w/5600,y=d.y*h/3200;c.beginPath();c.moveTo(x,y-4);c.lineTo(x+4,y);c.lineTo(x,y+4);c.lineTo(x-4,y);c.closePath();c.fill();c.stroke();c.restore();
 }
 return r;
};
root.Newen18253EuropaMisiones={open, list:()=>JSON.parse(JSON.stringify(missions)), progress:()=>JSON.parse(JSON.stringify(P?.[key]||{}))};
})(window);

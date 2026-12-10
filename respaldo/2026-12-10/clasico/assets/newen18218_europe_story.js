/* Europa: cadenas locales PvE. Facciones, progreso y recompensas guardados por personaje. */
(function(root){'use strict';
if(root.Newen18218Story)return;
const E=root.Newen18213Europe;
if(!E)return;
const TITLE='Guardián del Pacto', WORLD=4, SEALS=['english','spanish','dutch','italian'];
const regions={
 english:{name:'Mara de la Corona',role:'Encargada del granero',color:'#7b93ba',note:'El rey cobra por el grano y equipa barcos mientras nuestras mesas se vacían.'},
 spanish:{name:'Inés de Castilla',role:'Escribana municipal',color:'#dba778',note:'La Corona quiere pagar sus expediciones con impuestos sobre la próxima cosecha.'},
 french:{name:'Éloïse del Lirio',role:'Delegada de las villas',color:'#c2a1e6',note:'Las cinco coronas compiten por cruzar el mar. Sus pueblos no tienen por qué obedecer.'},
 dutch:{name:'Hendrik del Molino',role:'Maestro del puerto',color:'#eab16d',note:'El Consejo nos obliga a apartar carga y barcos para una expedición que nadie votó.'},
 italian:{name:'Giulia del Olivo',role:'Guardiana del registro',color:'#b5c681',note:'La corte se queda con la ganancia; nuestras familias pagan con aceite y trigo.'}
};
const chapters=[
 {name:'Primero, el pan',min:1,end:4,coins:25,hunt:{faisan:1,ciervo:1},steps:['Acepta el encargo y ve al coto marcado en el mapa.','Acércate a un faisán y a un ciervo. Pulsa Ataque cuando estés al lado. Puedes atacar sin un arma.','Cuando el diario diga «Listo para entregar», vuelve a quien te dio el encargo.'],intro:'Ayuda al granero de tu villa: caza un faisán y un ciervo en el coto cercano.',after:'Con provisiones propias, la villa ya no tiene que pedirle grano a la Corona.'},
 {name:'El peaje del rey',min:4,end:8,coins:55,hunt:{ladron:2},steps:['Sigue el rumbo del diario hasta el desvío marcado. Los bandidos aparecen desde nivel 4.','Enfrenta a dos bandidos, de uno en uno. Sal de la zona marcada cuando preparen un golpe.','Vuelve a tu villa para entregar el encargo.'],intro:'Dos bandidos bloquean los carros de comida. Véncelos para abrir el paso.',after:'Los salteadores llevaban una orden de cobro con un sello real. Alguien los protegía.'},
 {name:'Graneros para la Unión',min:8,end:14,coins:75,hunt:{pavo:1,jabali:1},steps:['Regresa al coto cercano y empieza por el pavo escapado.','Cuando el jabalí anuncie una embestida, esquiva hacia un costado antes de atacar.','Vuelve a tu villa con las provisiones.'],intro:'Consigue provisiones para la reunión: un pavo escapado y un jabalí del coto.',after:'Tenemos víveres para reunir a las villas. Ahora necesitamos pruebas de quién financia la expedición.'},
 {name:'Los libros del contrabando',min:14,end:20,coins:110,cave:'contrabando',intro:'En la Cueva del Contrabando guardan el registro de pagos. Derrota a su cabecilla para recuperar el libro y llévalo a tu villa.',after:'El libro demuestra que los peajes pagaban barcos para ocupar territorios al otro lado del mar.'},
 {name:'Cuatro sellos, ninguna corona',min:20,end:27,coins:140,seals:true,france:true,intro:'Consigue el respaldo de los consejos de Inglaterra, España, Países Bajos e Italia. Después lleva los cuatro sellos a Éloïse en Francia.',after:'Las villas firman el acuerdo. Solo queda cortar la ruta por donde sale el dinero de las coronas.'},
 {name:'El último peaje',min:27,end:34,coins:185,cave:'peaje',france:true,intro:'En la Gruta del Peaje esconden la segunda caja y las órdenes de embarque. Derrota al jefe de la gruta y vuelve a Francia.',after:'Ya tenemos las órdenes. Los reyes aún pueden reclamar la carga, pero ya no pueden hacerlo en secreto.'},
 {name:'El Pacto de Europa',min:34,end:40,coins:250,hunt:{ladron:5},france:true,intro:'Los últimos salteadores realistas esperan en las calzadas. Vence a cinco y vuelve al Lirio: los consejos fundarán la Unión del Pacto y negarán barcos y fondos para nuevas conquistas.',after:'Los cinco consejos firman: ningún puerto, barco ni fondo de la Unión sostendrá expediciones de conquista. Las galerías siguen abiertas a los exploradores. Tras firmar el Pacto, puedes viajar como delegado a la Costa de la Resistencia, sin abrir una campaña de conquista.'}
];
const animalNames={ciervo:'Ciervos',faisan:'Faisanes',jabali:'Jabalíes',pavo:'Pavos de corral',ladron:'Bandidos'};
const npcOffsets={english:[27,-27],spanish:[31,-24],french:[44,-25],dutch:[36,-25],italian:[35,-25]};
const npcs=Object.fromEntries(Object.entries(E.towns()).map(([k,z])=>[k,{...regions[k],id:k,x:z.x+npcOffsets[k][0],y:z.y+npcOffsets[k][1],land:z.land,t:'europeStoryNpc'}]));
Object.assign(npcs,{
 vigia:{id:'vigia',name:'Alba, vigía del camino',role:'Guardia de los arrieros',color:'#c7a572',note:'A los carros que cruzan sin pagar les quitan el trigo. Vi a los ladrones esconder las cuentas en esta cueva.',x:1835,y:1946,t:'europeStoryNpc',cave:'contrabando'},
 guia:{id:'guia',name:'Mathis, guardacaminos',role:'Explorador del Pacto',color:'#8eb8b4',note:'Los ballesteros tienen la orden de embarque. Quiero recuperar ese papel antes de que la Corona lo destruya.',x:3198,y:1030,t:'europeStoryNpc',cave:'peaje'}
});
const key='newen18218Pact';
const royalSite={id:'royal347',name:'Encuentro con la familia real',role:'Familia real de España',x:2760,y:1562,t:'europeStoryNpc'};
npcs[royalSite.id]=royalSite;
const capeName='Capa del Pacto',royalArt={};
for(const [id,src] of Object.entries({rey:'assets/castillo18267/rey.webp',reina:'assets/castillo18267/reina.webp',victoria:'assets/princesa18212.webp?v=18212'})){
 const art=new Image();art.decoding='async';art.src=src;royalArt[id]=art;
}
const capeOwned=()=>[P?.a,...(P?.bag||[]),...(P?.newen243Inbox||[])].some(i=>i?.n347Cape==='pacto');
function claimCape(q){
 if(!q?.capeAccepted||q.capeGranted)return false;
 if(!capeOwned())addStack({n:capeName,s:'a',k:'capa',type:'back',g:0,b:2,rg:0,lvl:1,qty:1,origin:'pacto-europa-inicio',n347Cape:'pacto'},false);
 q.capeGranted=true;return true;
}
function royalMarkup(q,diary=false){
 if(q?.capeGranted)return '<p>Victoria: Ya tienes la Capa del Pacto. Se equipa en <b>Mochila › Espalda</b>, en lugar del aro o las alas.</p>';
 if(diary)return '<p><b>Capa del Pacto · misión inicial</b><br>Reúnete con el rey, la reina y Victoria al este de la Villa del Lirio. '+compass(P,royalSite)+'</p>';
 return q?.capeAccepted
 ? '<p>Reina: La capa es para los viajeros de las cinco villas.</p><p>Victoria: ¡Toma! Que te abrigue en el camino.</p>'
 : '<p>Rey de España: Bienvenido al cruce de las cinco villas. No importa de cuál vengas: todas tienen un lugar aquí.</p><p>Reina: Victoria tiene algo para tu viaje.</p>';
}
function drawRoyals(c,px,py){
 c.save();try{
 c.fillStyle='#3d302e88';c.beginPath();c.ellipse(px,py+5,89,23,0,0,Math.PI*2);c.fill();
 for(const [id,dx,dy,h,face] of [['rey',-44,-8,86,1],['reina',42,-8,85,-1],['victoria',0,11,57,1]]){
  const im=royalArt[id];if(!im?.complete||!im.naturalWidth)continue;
  c.save();c.translate(px+dx,py+dy);c.scale(face,1);
  c.fillStyle='#17112383';c.beginPath();c.ellipse(0,1,h*.23,4,0,0,Math.PI*2);c.fill();
  if(id==='victoria'){const tile=im.naturalWidth/4;c.drawImage(im,0,0,tile,tile,-h/2,-h,h,h);}
  else{const w=h*im.naturalWidth/im.naturalHeight;c.drawImage(im,-w/2,-h,w,h);}
  c.restore();
 }
 const q=progress();c.textAlign='center';c.font='bold 12px system-ui';c.lineWidth=3;c.strokeStyle='#24171a';c.fillStyle='#ffe7ac';const label=q?.capeGranted?'Familia real de España':'!  Familia real de España';
 c.strokeText(label,px,py-104);c.fillText(label,px,py-104);
 }finally{c.restore();}
}

const faction=()=>P&&E.faction(P);
const surface=()=>E.surface()&&!root.Newen18212Rose?.active?.()&&!root.Newen1875Subsoil?.active?.()&&!root.Newen18218EuropeCaves?.active?.();
const live=()=>surface()&&P&&faction()&&!E.excursion()&&!room;
const fresh=()=>({step:0,accepted:false,hunt:{},seals:{},caves:{},finished:false});
function progress(create=false){
 if(!P)return null;
 if(!P[key]&&create)P[key]=fresh();
 const q=P[key];if(!q)return null;
 return q;
}
function stage(q){return q?chapters[q.step]:chapters[0];}
function speaker(q){return stage(q)?.france?'french':faction();}
const done=(q,a)=>q&&a&&q.accepted&&(!a.hunt||Object.entries(a.hunt).every(([k,n])=>(q.hunt[k]||0)>=n))&&(!a.cave||!!q.caves[a.cave])&&(!a.seals||SEALS.every(k=>q.seals[k]));
const near=()=>{let n=null,best=94;for(const a of Object.values(npcs)){const d=Math.hypot(a.x-P.x,a.y-P.y);if(d<best){n=a;best=d;}}return n;};
function nextSite(q){
 const a=stage(q);
 if(!a||!q?.accepted||done(q,a))return npcs[speaker(q)||'french'];
 if(a.cave)return root.Newen18218EuropeCaves?.sites?.()?.[a.cave];
 if(a.seals)return npcs[SEALS.find(k=>!q.seals[k])||'french'];
 const hunt=root.Newen18218Hunt;if(!hunt)return null;
 const k=Object.keys(a.hunt||{}).find(k=>(q.hunt[k]||0)<a.hunt[k]);
 const arr=hunt.locations?.(k)||[];
 // Starter destinations should not switch villages as the player takes a detour.
 if(a.steps){const local=arr.find(z=>z.id===faction());if(local)return local;}
 return arr.reduce((best,z)=>!best||Math.hypot(z.x-P.x,z.y-P.y)<Math.hypot(best.x-P.x,best.y-P.y)?z:best,null);
}
function compass(here,dest){
 if(!here||!dest)return '';
 const dx=dest.x-here.x,dy=dest.y-here.y;
 if(Math.hypot(dx,dy)<60)return 'Estás cerca.';
 const list=['este','sureste','sur','suroeste','oeste','noroeste','norte','noreste'];
 const dir=list[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
 return 'Ve hacia el '+dir+' y busca la marca dorada en el mapa.';
}
const style=document.createElement('style');
style.textContent=`
#newenEuropeSpeak,#newenEuropeDiary{position:fixed;z-index:52;min-height:34px;padding:7px 11px;border:1px solid #bdab76;border-radius:8px;background:#242620;color:#ffedbd;font:700 12px system-ui;touch-action:manipulation}
#newenEuropeSpeak{left:50%;transform:translateX(-50%);bottom:max(207px,25dvh);max-width:min(300px,85vw)}
#newenEuropeDiary{left:max(10px,env(safe-area-inset-left));top:max(116px,16dvh)}
#newenEuropePact[hidden],#newenEuropeSpeak[hidden],#newenEuropeDiary[hidden]{display:none!important}
#newenEuropePact{position:fixed;inset:0;z-index:2147482700;display:grid;place-items:center;background:#101614b7;padding:11px;color:#f4ead5;font:14px/1.46 system-ui}
#newenEuropePact section{width:min(545px,100%);max-height:calc(100dvh - 28px);overflow:auto;box-sizing:border-box;padding:15px;border:1px solid #b9a575;border-radius:14px;background:#252d28;box-shadow:0 12px 45px #0008}
#newenEuropePact small{color:#e5c38a;font-weight:700}#newenEuropePact h2{font-size:22px;line-height:1.12;margin:7px 0 8px;color:#fff0c4}#newenEuropePact p{margin:7px 0}#newenEuropePact ul{margin:7px 0;padding-left:22px}
#newenEuropePact footer{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:7px;margin-top:12px}#newenEuropePact button{padding:8px 12px;border:1px solid #bda574;border-radius:7px;background:#454a35;color:#fff0c5;font:700 13px system-ui;touch-action:manipulation}
#newenEuropePact button[data-quest-close]{background:#252b28}
@media(max-height:490px){#newenEuropeSpeak{bottom:70px}#newenEuropeDiary{top:82px}}
`;
document.head.append(style);
function button(id,text){const b=document.createElement('button');b.type='button';b.id=id;b.hidden=true;b.textContent=text;document.body.append(b);return b;}
const interact=button('newenEuropeSpeak','Hablar'),diary=button('newenEuropeDiary','📜 Pacto de Europa');
const curtain=document.createElement('div');curtain.id='newenEuropePact';curtain.hidden=true;document.body.append(curtain);
let selected=null,lastFocus=null;
function close(){
 if(curtain.hidden)return;
 curtain.hidden=true;selected=null;if(state==='europe-pact')state='play';lastFocus?.focus?.();
}
function open(id=null){
 if(!live()||!(state==='play'||state==='europe-pact')||!ov.hidden||id&&near()?.id!==id)return false;
 if(curtain.hidden)lastFocus=document.activeElement;
 auto=false;selected=id;state='europe-pact';curtain.hidden=false;render();
 curtain.querySelector('button')?.focus({preventScroll:true});return true;
}
function act(kind){
 if(!live()||state!=='europe-pact'||!selected||near()?.id!==selected)return false;
 const q=progress(true),a=stage(q);
 if(selected===royalSite.id){
  if(kind==='cape-edit'&&!q.capeGranted&&!q.capeAccepted){q.capeAccepted=true;save();render();return true;}
  if(kind==='cape-claim'&&claimCape(q)){save();say('Recibiste la '+capeName+' · Mochila › Espalda','#ffdd91');render();return true;}
  return false;
 }
 if(kind==='mount348'&&selected===faction()){
  const v=window.Newen348ColonialMounts?.grant(P);if(!v)return false;
  newenW2MountUI();save();say('🐎 Montura desbloqueada: '+v.name,'#d7eab6');render('Ya puedes equipar tu montura desde el menú Monturas.');return true;
 }
 if(!a)return false;
 if(kind==='accept'&&(selected===speaker(q)||(a.cave&&npcs[selected]?.cave===a.cave))&&!q.accepted&&P.lvl>=a.min){
  q.accepted=true;save();render();return true;
 }
 if(kind==='seal'&&a.seals&&q.accepted&&SEALS.includes(selected)&&!q.seals[selected]){
  q.seals[selected]=true;save();render();return true;
 }
 if(kind==='claim'&&selected===speaker(q)&&done(q,a)){
  q.accepted=false;q.step++;q.hunt={};q.caves={};q.seals={};
  if(q.step>=chapters.length){
   q.finished=true;P.tl=Array.isArray(P.tl)?P.tl:[];if(!P.tl.includes(TITLE))P.tl.push(TITLE);
  }
  P.cu=(P.cu||0)+a.coins;P.qd=(P.qd||0)+1;
  const n=xpTo(a.end);if(n>0)gainXp(n,'mission');
  P.hp=maxHp();inv.carne=(inv.carne||0)+2;
  save();say(q.finished?'✦ Título obtenido: '+TITLE:'✦ '+a.name+' completada','#ffdd91');
  render(a.after);return true;
 }
 return false;
}
function xpTo(target){
 if(P.lvl>=target)return 0;
 let total=0;for(let l=P.lvl;l<target;l++)total+=need(l);
 total-=Math.max(0,Number(P.xp)||0);
 const bonus=P.scrolls?.xp2?.t>0?2:1;
 return Math.max(0,Math.ceil(Math.max(1,total)/(.75*bonus)));
}
function render(last=''){
 const q=progress(),a=stage(q),n=npcs[selected],dest=nextSite(q);
 if(selected===royalSite.id){
  let actions=q?.capeGranted?'':q?.capeAccepted?'<button type="button" data-pact-act="cape-claim">Recibir la Capa del Pacto</button>':'<button type="button" data-pact-act="cape-edit">Aceptar el saludo de la Corona</button>';
  curtain.innerHTML='<section role="dialog" aria-modal="true" aria-label="El saludo de la Corona"><small>REY, REINA Y VICTORIA · MISIÓN INICIAL</small><h2>El saludo de la Corona</h2>'+royalMarkup(q)+'<footer><button type="button" data-quest-close>Volver</button>'+actions+'</footer></section>';return;
 }
 const loc=(dest?.land||dest?.name)?'<p><b>Destino:</b> '+(dest.land||dest.name)+(dest.land&&dest.name?' · '+dest.name:'')+'</p>'+(a?.steps?'<p>'+compass(P,dest)+'</p>':''):'';
 let body='',actions='';
 if(last)body+='<p><b>✓</b> '+last+'</p>';
 if(n&&!last)body+='<p class="n334-line">«'+n.note+'»</p>';
 if(!a)body+='<p>La Unión del Pacto se fundó. Ganaste el título <b>Guardián del Pacto</b>. A nivel 40 puedes embarcar hacia la Costa de la Resistencia para sus campos de batalla voluntarios. La campaña de ultramar sigue cerrada.</p>';
 else{
  body+='<p>'+a.intro+'</p>';
  if(a.steps&&!done(q,a))body+='<ol>'+a.steps.map(line=>'<li>'+line+'</li>').join('')+'</ol>';
  if(q?.accepted){
   const l=[];
   for(const [k,goal] of Object.entries(a.hunt||{}))l.push(animalNames[k]+' · '+Math.min(q.hunt[k]||0,goal)+'/'+goal+(q.hunt[k]>=goal?' ✓':''));
   if(a.cave)l.push(q.caves[a.cave]?'✓ Cueva despejada':'Enfrenta al jefe de la cueva');
   if(a.seals)for(const k of SEALS)l.push((q.seals[k]?'✓ ':'○ ')+npcs[k].land);
   if(l.length)body+='<ul>'+l.map(s=>'<li>'+s+'</li>').join('')+'</ul>';
   body+=done(q,a)?'<p><b>✓ Listo para entregar.</b> Vuelve a hablar con '+npcs[speaker(q)].name+'.</p>'+(a.steps?loc:''):loc;
   if(a.seals&&n&&SEALS.includes(selected)&&!q.seals[selected])actions+='<button type="button" data-pact-act="seal">Pedir sello a su consejo</button>';
   if(n&&selected===speaker(q)&&done(q,a))actions+='<button type="button" data-pact-act="claim">Entregar misión</button>';
  }else{
   body+=loc;
   if(n&&(selected===speaker(q)||(a.cave&&n.cave===a.cave)))actions+=P.lvl>=a.min?'<button type="button" data-pact-act="accept">Aceptar misión</button>':'<p>Requiere nivel '+a.min+'.</p>';
  }
  body+='<p><small>Nv '+a.min+'–'+a.end+' · '+a.coins+' monedas y experiencia al entregar</small></p>';
 }
 const stable=window.Newen348ColonialMounts,myMount=stable?.info(P);
 if(myMount&&(selected===faction()||!selected)){
  const owned=stable.has(P,myMount.id);
  body+='<p><b>Establo de '+myMount.land+' · '+myMount.name+'</b><br>'+myMount.note+'<br><small>Reputación: '+stable.rep(P)+'/'+stable.need+' · Desde nivel 4'+(owned?' · Desbloqueada':'')+'. Gana reputación con los encargos iniciales.</small></p>';
  if(selected===faction()&&!owned&&P.lvl>=4&&stable.rep(P)>=stable.need)actions+='<button type="button" data-pact-act="mount348">Desbloquear montura</button>';
 }
 if(!selected&&!q?.capeGranted)body+=royalMarkup(q,true);
 curtain.innerHTML='<section role="dialog" aria-modal="true" aria-label="El Pacto de Europa"><small>'+(n?n.name+' · '+n.role:'DIARIO DE EUROPA')+(a?' · Capítulo '+((q?.step||0)+1)+'/'+chapters.length:'')+'</small><h2>'+(a?a.name:'El Pacto está firmado')+'</h2>'+body+'<footer><button type="button" data-quest-close>Volver</button>'+actions+'</footer></section>';
}
curtain.addEventListener('click',e=>{if(e.target===curtain||e.target.closest('[data-quest-close]'))close();else{const cmd=e.target.closest('[data-pact-act]');if(cmd)act(cmd.dataset.pactAct);}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!curtain.hidden){e.stopImmediatePropagation();e.preventDefault();close();}},true);
interact.onclick=()=>{const n=live()&&near();if(n)open(n.id);};
diary.onclick=()=>open();
addEventListener('newen:europe-hunt',e=>{
 if(!live())return;
 const q=progress(),a=stage(q),k=e.detail?.species,amount=a?.hunt?.[k];
 if(!q?.accepted||!Number.isInteger(amount)||(q.hunt[k]||0)>=amount)return;
 q.hunt[k]=(q.hunt[k]||0)+1;say(animalNames[k]+' '+q.hunt[k]+'/'+amount,'#f9dda3');save();
});
addEventListener('newen:europe-cave',e=>{
 const q=progress(),a=stage(q),id=e.detail?.id;
 if(!P||!faction()||gw!==WORLD||room||!q?.accepted||!a?.cave||id!==a.cave||q.caves[id])return;
 // Only the named genuine encounter emits this event; stage must be active.
 q.caves[id]=true;say('✓ Prueba recuperada. Vuelve con la persona que te dio el encargo.','#f9dda3');save();
});
const gen0=gen;gen=function(){const r=gen0.apply(this,arguments);if(surface()&&!E.excursion())for(const a of Object.values(npcs))ent.push(a);return r;};
const draw0=drawEnt;
drawEnt=function(a){
 if(a?.t!=='europeStoryNpc')return draw0.apply(this,arguments);
 if(!surface())return;
 const c=x,px=a.x-cam.x,py=a.y-cam.y;const col=a.color;
 if(a.id===royalSite.id){if(live()&&px>-155&&py>-120&&px<W+155&&py<H+130)drawRoyals(c,px,py);return;}
 c.save();root.Newen18123HD?.upright(c,px);
 c.fillStyle='#26222161';c.beginPath();c.ellipse(px+6,py+3,19,6,-.12,0,Math.PI*2);c.fill();
 let art=false,refined=false;
 c.save();c.translate(px,py);
 try{refined=!!root.Newen18219Towns?.paintCivilian?.(c,a.id,T);}finally{c.restore();}
 art=refined;
 try{if(!art&&!a.cave&&root.Newen62?.colonial){c.save();c.translate(px,py);c.scale(.57,.57);
   try{const id=(a.id==='spanish'?'spanish':a.id)+'_'+(['french','spanish','italian'].includes(a.id)?'f':'h');art=!!root.Newen62.colonial(c,id,'idle',(Math.floor(T/16)%4+.4)/4);}finally{c.restore();}
 }}catch{}
 if(!art){
 c.translate(px,py);c.strokeStyle='#241d1a';c.lineWidth=2;
 const shape=(fill,p)=>{c.fillStyle=fill;c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fill();c.stroke();};
 shape('#394537',[[-10,-23],[8,-23],[10,-2],[3,0],[0,-13],[-4,0],[-11,-1]]);
 shape(col,[[-15,-37],[-10,-47],[8,-47],[15,-36],[12,-26],[8,-24],[10,-17],[-10,-17],[-7,-26],[-13,-27]]);
 shape('#d5ab8a',[[-7,-54],[9,-55],[9,-46],[4,-42],[-3,-42],[-8,-49]]);
 shape('#544637',[[-11,-52],[-7,-62],[6,-62],[12,-56],[12,-53]]);
 c.fillStyle='#e7bd75';c.fillRect(-9,-26,19,2);c.fillStyle='#f1d7a7';c.fillRect(5,-35,10,6);c.translate(-px,-py);
 }
 const q=progress(),s=stage(q),mark=live()&&s&&(speaker(q)===a.id||s.cave&&a.cave===s.cave||s.seals&&q?.accepted&&!q.seals[a.id]);
 const top=refined?124:74;
 c.font='bold 11px system-ui';c.textAlign='center';c.strokeStyle='#232620';c.lineWidth=3;c.strokeText(a.name,px,py-top);c.fillStyle='#fff1c1';c.fillText(a.name,px,py-top);
 if(mark){const glyph=done(q,s)?'✓':q?.accepted?'◆':'!';c.font='bold 16px system-ui';c.strokeText(glyph,px,py-top-15);c.fillStyle=done(q,s)?'#b4ec9b':'#ffe395';c.fillText(glyph,px,py-top-15);}
 c.restore();
};
const oldMap=E.map;E.map=function(c,w,h){const r=oldMap.apply(this,arguments);if(r&&live()){
 const q=progress(),a=stage(q),f=a?nextSite(q):null;
 if(!q?.capeGranted){const xx=royalSite.x*w/5600,yy=royalSite.y*h/3200;c.save();c.fillStyle='#e29dff';c.translate(xx,yy);c.rotate(Math.PI/4);c.fillRect(-3,-3,6,6);c.restore();}
 if(f){c.fillStyle='#fff0a1';c.strokeStyle='#3a231e';c.lineWidth=1;c.beginPath();c.arc(f.x*w/5600,f.y*h/3200,3.6,0,Math.PI*2);c.fill();c.stroke();}
 }return r;};
// The campaign remains PvE. Its conclusion unlocks a passage to the existing shared coast, not a conquest chapter.
function coastPass(){return !!(P&&faction()&&Number(P.lvl)>=40&&progress()?.finished);}
const world0=worldGo;worldGo=function(to){
 if(P?.newen18218Campaign&&gw===WORLD&&Number(to)!==WORLD&&(Number(to)!==3||!coastPass())){
  if(state!=='europe-pact')state='play';
  say('Completa el Pacto y llega al nivel 40 para viajar a la Costa de la Resistencia.','#ffd88e');return false;
 }
 return world0.apply(this,arguments);
};
const old=update;update=function(){
 const r=old.apply(this,arguments),zone=live(),visible=zone&&state==='play'&&ov.hidden&&!newenMenuPaused();
 if(!curtain.hidden&&(!zone||state!=='europe-pact'))close();
 const n=visible&&near();
 interact.hidden=!n;diary.hidden=!visible;
 if(n){const label='Hablar · '+n.name;if(interact.textContent!==label)interact.textContent=label;}
 if(visible&&P.newen18218Campaign){
  const b=document.getElementById('europe18213Travel');
  if(b&&!b.hidden){b.disabled=!coastPass();b.textContent=coastPass()?'Embarcar · Costa de la Resistencia':'Costa de la Resistencia · Pacto y Nv 40';}
 }
 return r;
};
globalThis.Newen18218Story={coastPass,progress:()=>{const q=progress();return q?JSON.parse(JSON.stringify(q)):null;},npcs:()=>Object.values(npcs).map(n=>({...n})),chapterNames:()=>chapters.map(c=>c.name),destination:()=>nextSite(progress()),openDiary:()=>open(),near};
if(state==='start'&&typeof showStart==='function')showStart();
})(window);

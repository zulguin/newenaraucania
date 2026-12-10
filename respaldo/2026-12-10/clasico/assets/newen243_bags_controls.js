/* Newen Survival V243 — Acceso accesible a menú/mapa y 6 mochilas equipables.
 * No se sustituyen los sprites de referencia: los iconos son dibujos SVG originales.
 * Los objetos de partidas antiguas se conservan sin borrarse aunque superen la capacidad inicial. */
(function(){
'use strict';
if(window.newen243Ready)return;
window.newen243Ready=true;
const PREFIX='newen243_bag:';
const BAG_TYPES={
 morral:{name:'Morral de cuero',slots:6,rarity:0,color:'#ae8a56',light:'#e0c59a',drop:'Enemigos comunes'},
 viajera:{name:'Bolsa de viajero',slots:10,rarity:1,color:'#568775',light:'#c4e2b3',drop:'Minijefes'},
 explorador:{name:'Mochila de explorador',slots:14,rarity:2,color:'#577f99',light:'#b6dff0',drop:'Minijefes'},
 guardian:{name:'Mochila del guardián',slots:18,rarity:3,color:'#9a6a43',light:'#ffd5a5',drop:'Jefes'},
 ancestral:{name:'Mochila ancestral',slots:24,rarity:4,color:'#7461ae',light:'#e4c9ff',drop:'Jefes'}
};
const iconCache={};
function bagIcon(type){
 if(type==='camping')return 'assets/newen244_bag_camping.webp';
 type=BAG_TYPES[type]?type:'morral';if(iconCache[type])return iconCache[type];
 const b=BAG_TYPES[type];
 const shape=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 104">
 <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#43342c"/><stop offset="1" stop-color="#15171c"/></linearGradient>
 <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${b.light}"/><stop offset="0.44" stop-color="${b.color}"/><stop offset="1" stop-color="#38271e"/></linearGradient></defs>
 <rect x="2" y="2" width="100" height="100" rx="10" fill="url(#bg)" stroke="${b.light}" stroke-width="3"/>
 <ellipse cx="53" cy="89" rx="34" ry="7" fill="#070607" opacity=".5"/>
 <path d="M32 25 Q52 6 73 24" fill="none" stroke="#d0ad7a" stroke-width="7"/>
 <path d="M30 20 Q52 8 74 20 L83 87 Q55 95 23 87 Z" fill="url(#leather)" stroke="#2c1d18" stroke-width="4"/>
 <path d="M27 38 L24 76 Q54 87 80 76 L77 38" fill="none" stroke="#e2c69c" stroke-width="2" opacity=".6"/>
 <path d="M30 21 Q52 14 73 21 L79 47 Q52 60 25 47 Z" fill="${b.color}" stroke="#30201c" stroke-width="3"/>
 <path d="M52 19 L52 58" stroke="#2c201c" stroke-width="10" opacity=".8"/><path d="M52 18 L52 58" stroke="#e8c795" stroke-width="4" opacity=".75"/>
 <rect x="46" y="45" width="12" height="15" rx="2" fill="#cda653" stroke="#543d22" stroke-width="2"/><rect x="49" y="48" width="6" height="5" fill="#3d3021"/>
 <path d="M30 67 Q52 71 75 67" fill="none" stroke="#edd5a7" stroke-width="2" opacity=".75"/>
 <rect x="31" y="70" width="15" height="16" rx="4" fill="${b.color}" stroke="#332119" stroke-width="2"/><rect x="60" y="70" width="15" height="16" rx="4" fill="${b.color}" stroke="#332119" stroke-width="2"/>
 <path d="M32 73 L46 73 M61 73 L75 73" stroke="#e9ce9a" stroke-width="2"/>
 <text x="92" y="17" text-anchor="end" font-size="11" font-family="sans-serif" font-weight="bold" fill="#fff4dc">+${b.slots}</text></svg>`;
 return iconCache[type]='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(shape);
}
function item(type){
 const b=BAG_TYPES[type]||BAG_TYPES.morral;
 return {n:b.name,s:null,k:'bag_'+type,type:'backpack',bagTier:type,slots:b.slots,g:b.rarity,b:b.slots,lvl:1,qty:1,origin:'drop'};
}
function safeSay(msg,color='#ffe2a1'){try{if(typeof say==='function')say(msg,color)}catch(_){}}
function ensure(){
 if(typeof P==='undefined'||!P)return null;
 if(!Array.isArray(P.newen243Bags))P.newen243Bags=Array(6).fill(null);
 else {P.newen243Bags=P.newen243Bags.slice(0,6);while(P.newen243Bags.length<6)P.newen243Bags.push(null);}
 if(!Array.isArray(P.newen243Inbox))P.newen243Inbox=[];
 if(!Array.isArray(P.bag))P.bag=[];
 return P;
}
function capacity(){const p=ensure();if(!p)return 24;return 24+p.newen243Bags.reduce((sum,b)=>sum+(b?Number(b.slots)||0:0),0);}
function free(){return Math.max(0,capacity()-(P?.bag?.length||0))}
function equippedCount(){return (P?.newen243Bags||[]).filter(Boolean).length}
const originalPortrait=itemPortrait;
itemPortrait=function(it){if(it?.type==='backpack')return bagIcon(it.bagTier);return originalPortrait.apply(this,arguments)};
const oldNormalize=normalizeStacks;
normalizeStacks=function(){window.newen243Migrating=true;try{return oldNormalize.apply(this,arguments)}finally{window.newen243Migrating=false;ensure()}};
const originalStack=addStack;
addStack=function(it,reveal=true){
 const p=ensure();if(!p||!it)return false;
 if(window.newen243Migrating)return originalStack.apply(this,arguments);
 const amount=Math.max(1,Math.floor(Number(it.qty)||1));
 const key=stackKey(it),spaceInStacks=p.bag.filter(x=>stackKey(x)===key).reduce((n,x)=>n+Math.max(0,STACK_MAX-(x.qty||1)),0);
 const needed=Math.ceil(Math.max(0,amount-spaceInStacks)/STACK_MAX);
 if(p.bag.length+needed<=capacity()){
   originalStack.call(this,{...it,qty:amount},reveal);
   return true;
 }
 // Never silently delete a reward, a crafted item or a shop purchase.
 p.newen243Inbox.push({...it,qty:amount});
 safeSay('🎒 Mochila llena: objeto en Recompensas pendientes','#ffda95');
 if(typeof save==='function')save();
 return false;
};
// The forge and special loot paths previously bypassed addStack and ignored any limit.
function equipBagFromInventory(idx,slot){
 const p=ensure();if(!p)return false;
 idx=Number(idx);slot=Number(slot);
 if(!Number.isInteger(idx)||idx<0||idx>=p.bag.length||!Number.isInteger(slot)||slot<0||slot>5)return false;
 const found=p.bag[idx];if(found?.type!=='backpack')return false;
 const old=p.newen243Bags[slot],nextCap=capacity()-(old?.slots||0)+(Number(found.slots)||0);
 const takenAfter=(p.bag.length-(found.qty>1?0:1)+(old?1:0));
 if(takenAfter>nextCap){safeSay('Necesitas liberar espacios antes de cambiar esa mochila','#ffbeaa');return false;}
 const got=takeStack(idx);p.newen243Bags[slot]={...got,qty:1};
 if(old)addStack({...old,qty:1},false);
 if(typeof selectedBagIndex!=='undefined')selectedBagIndex=-1;
 if(typeof save==='function')save();
 safeSay('✓ '+got.n+' equipada: +'+got.slots+' espacios','#bff5cf');
 if(typeof openMainPlayerMenu==='function')openMainPlayerMenu('inv');
 return true;
}
function unequipBag(slot){
 const p=ensure();if(!p)return false;
 slot=Number(slot);const old=p.newen243Bags[slot];if(!old)return false;
 if(p.bag.length+1>capacity()-old.slots){safeSay('Libera inventario antes de quitar la mochila','#ffbeaa');return false;}
 p.newen243Bags[slot]=null;addStack(old,false);
 if(typeof save==='function')save();
 safeSay('Mochila retirada del equipo','#e3ce9f');
 openMainPlayerMenu('inv');return true;
}
function collectPending(idx){
 const p=ensure();idx=Number(idx);if(!p||!Number.isInteger(idx)||idx<0||idx>=p.newen243Inbox.length)return;
 const it=p.newen243Inbox[idx];
 if(p.bag.length>=capacity()&&!p.bag.some(v=>stackKey(v)===stackKey(it)&&(v.qty||1)<STACK_MAX)){
   if(it.type==='backpack'){const empty=p.newen243Bags.findIndex(x=>!x);if(empty>=0){p.newen243Bags[empty]={...it,qty:1};p.newen243Inbox.splice(idx,1);safeSay('Mochila equipada desde recompensas pendientes','#baf5cc');save();openMainPlayerMenu('inv');return;}}
   safeSay('No tienes espacio. Equipa otra mochila o vende un objeto.','#ffcf9a');return;
 }
 p.newen243Inbox.splice(idx,1);addStack(it,false);save();openMainPlayerMenu('inv');
}
function bagSlotsHTML(){
 const p=ensure();if(!p)return '';
 const used=p.bag.length,max=capacity(),inbox=p.newen243Inbox;
 const slots=p.newen243Bags.map((b,i)=>`<div class="n243-slot ${b?'filled':'empty'}">
  <img src="${b?bagIcon(b.bagTier):bagIcon('morral')}" alt="${b?b.n:'Mochila sin equipar'}">
  <strong>${b?b.n:'Ranura '+(i+1)}</strong>
  <small>${b?'+'+b.slots+' espacios':'Libre'}</small>
  ${b?`<button type="button" data-n243-remove="${i}" aria-label="Quitar mochila de ranura ${i+1}">Quitar</button>`:''}
 </div>`).join('');
 return `<section class="n243-bags" aria-label="Mochilas equipadas">
  <div class="n243-head"><strong>🎒 MOCHILAS EQUIPADAS <small>${equippedCount()}/6</small></strong><b class="${used>=max?'full':''}">${used}/${max} espacios</b></div>
  <div class="n243-cap"><span style="width:${Math.min(100,Math.round(used/max*100))}%"></span></div>
  <div class="n243-slots">${slots}</div>
  <p>Selecciona una mochila encontrada en la mochila principal para equiparla en una de las seis ranuras. Tamaños: +6, +10, +14, +18 y +24 espacios.</p>
  ${used>max?`<p class="n243-warning">⚠️ Esta partida antigua tiene ${used-max} objetos por encima de su capacidad. Se conservan todos; equipa mochilas para ampliarla.</p>`:''}
  ${inbox.length?`<div class="n243-inbox"><strong>📦 Recompensas pendientes (${inbox.length})</strong>${inbox.map((b,i)=>`<button type="button" data-n243-claim="${i}">Recoger ${String(b.n||'Objeto').replace(/</g,'&lt;')} ${b.slots?'(+'+b.slots+')':''}</button>`).join('')}</div>`:''}
 </section>`;
}
const originalBagHTML=bagHTML;
bagHTML=function(){
 const p=ensure();if(!p)return originalBagHTML.apply(this,arguments);
 let html=originalBagHTML.apply(this,arguments);
 const sel=(typeof selectedBagIndex!=='undefined')?p.bag[selectedBagIndex]:null;
 if(sel?.type==='backpack'){
   const viable=p.newen243Bags.map((current,i)=>{
    const future=capacity()-(current?.slots||0)+sel.slots;
    const need=p.bag.length-(sel.qty>1?0:1)+(current?1:0);
    return `<button type="button" data-n243-equip="${selectedBagIndex}" data-n243-slot="${i}" ${need>future?'disabled':''}>${current?'Sustituir '+(i+1):'Equipar en ranura '+(i+1)} · +${sel.slots}</button>`;
   }).join('');
   const panel=`<div class="n243-equip"><h3>${sel.n} · +${sel.slots} espacios</h3><p>Una mochila ocupa una ranura de equipo. Puedes llevar hasta 6.</p><div>${viable}</div></div>`;
   html=html.replace(/<div class="rpg-item-detail">[\s\S]*?<\/div><\/div><\/div>/,panel);
 }
 return bagSlotsHTML()+html;
};
// Allow collecting backpacks from corpses as actual visible ground loot.
const oldCollect=collect;
collect=function(d){
 const k=String(d?.k||'');
 if(!k.startsWith(PREFIX))return oldCollect.apply(this,arguments);
 const tier=k.slice(PREFIX.length);if(!BAG_TYPES[tier])return;
 const got=item(tier),p=ensure();if(!p)return;
 addStack(got,false);safeSay('🎒 ¡Botín: '+got.n+' (+'+got.slots+' espacios)!','#ffdc9f');save();
};
const oldKill=onKill;
onKill=function(e){
 if(e&&e.t==='mob'&&e.k!=='llama'&&!e.newen243Dropped&&!e.px&&(!room||isHost)){
   e.newen243Dropped=true;
   const t=Number(e.tier)||0,roll=Math.random();
   let tier=null;
   if(t>=2&&roll<.85)tier=(Math.random()<.25?'ancestral':'guardian');
   else if(t===1&&roll<.52)tier=(Math.random()<.36?'explorador':'viajera');
   else if(t===0&&roll<.085)tier='morral';
   if(tier&&typeof dropAt==='function')dropAt(e,PREFIX+tier,1);
 }
 return oldKill.apply(this,arguments);
};
// On a fresh game, initialise the new saved inventory fields without destroying older saves.
const oldStart=start;start=function(){const result=oldStart.apply(this,arguments);ensure();return result};
const oldLoad=loadGame;loadGame=function(){const result=oldLoad.apply(this,arguments);ensure();return result};
// Reliable, independent controls. The previous in-game Menu button was not visible on desktop.
const actions=document.createElement('div');actions.id='newen243Actions';actions.hidden=true;
actions.innerHTML='<button type="button" id="newen243Menu" aria-label="Abrir menú del personaje">☰ Menú</button>'; // V247: único botón de mapa permanece ARRIBA
document.body.appendChild(actions);
function closeMap(){const el=document.getElementById('newen201Overlay');if(el&&!el.hidden){el.hidden=true;return true;}return false;}
function menu(){if(!P||state!=='play')return;closeMap();if(typeof window.newen250OpenMenu==='function')window.newen250OpenMenu();else if(typeof openMainPlayerMenu==='function')openMainPlayerMenu('inv');}
function map(){if(!P||state!=='play')return;if(typeof window.newen201OpenMap==='function')window.newen201OpenMap();else{const b=document.getElementById('newen124toggle');b?.click();}}
actions.querySelector('#newen243Menu').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();menu()});
// V247: botón duplicado de mapa inferior eliminado.
// Make the existing mini-map header usable by mouse/touch as well (the + retains collapse).
const miniHead=document.querySelector('#newen124map .nm-head strong');if(miniHead){miniHead.style.cursor='pointer';miniHead.title='Abrir mapa completo';miniHead.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();map()},true);}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-n243-equip')){e.preventDefault();e.stopImmediatePropagation();equipBagFromInventory(b.dataset.n243Equip,b.dataset.n243Slot)}
 else if(b.hasAttribute('data-n243-remove')){e.preventDefault();e.stopImmediatePropagation();unequipBag(b.dataset.n243Remove)}
 else if(b.hasAttribute('data-n243-claim')){e.preventDefault();e.stopImmediatePropagation();collectPending(b.dataset.n243Claim)}
},true);
let lastVisible=false;
function refresh(){
 const playing=!!(typeof P!=='undefined'&&P&&state==='play'&&ov.hidden&&!document.body.classList.contains('newen116-cinema'));
 if(playing!==lastVisible){actions.hidden=!playing;lastVisible=playing;}else if(actions.hidden===playing)actions.hidden=!playing;
}
setInterval(refresh,450);
addEventListener('resize',refresh,{passive:true});
refresh();
window.newen243Bags={types:BAG_TYPES,capacity,free,equip:equipBagFromInventory,unequip:unequipBag,collect:collectPending,make:item,portrait:bagIcon,refresh};
})();

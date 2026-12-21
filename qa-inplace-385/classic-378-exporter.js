/* Opt-in, read-only portable export for the exact Newen 2.5D .378 runtime.
   Exports one attested save at a time; no device files, raw storage dump, or network. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Newen378PortableExport=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const FORMAT='newen-classic-378-export-v1', SOURCE='317.18.378';
 const ENTRY='newen25d-entry-v1', EVENTS='newen-25d-rutas-eventos-20261208-v1';
 const APPEARANCE='newen25d-skin-appearance-v1', RECOVERED='newen-25d-recuperado-v1/';
 const ROOT='2.5d', IDS=new Set(['m','n','c','b','s','k','italian','dutch','french','english','spanish'].flatMap(s=>[s+'_h',s+'_f']));
 const HERO=x=>IDS.has(x)?x:null;
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const bag=x=>Array.isArray(x)?x:[];
 const values=x=>obj(x)?Object.values(x):[];
 const str=(x,max=90)=>typeof x==='string'?x.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max):'';
 const uint=(x,d=0)=>Number.isSafeInteger(x)&&x>=0?x:d;
 const json=(s,k)=>{
  let raw;
  try{raw=s?.getItem(k)}catch{return null;}
  if(typeof raw!=='string'||raw.length>2_000_000)return null;
  try{return JSON.parse(raw)}catch{return null;}
 };
 const oldHero=p=>{
  const found=[['newen328Faction','italian'],['newen327Faction','dutch'],['newen326Faction','french'],['newen325Faction','english'],['newen324Faction','spanish']].find(([k,v])=>p?.[k]===v);
  return HERO((found?.[1]??p?.k)+'_'+(p?.sex==='f'?'f':'h'));
 };
 const validEvents=e=>obj(e)&&uint(e.seed,-1)>=0&&Number.isInteger(e.level)&&e.level>=1&&e.level<=100&&uint(e.xp,-1)>=0&&(e.level===100?e.xp===0:e.xp<100+10*(e.level-1));
 const rid=s=>typeof s==='string'&&(s==='legado'||/^h_[a-z0-9_]{1,87}$/i.test(s));
 function rawProfile(storage,id){
  if(id===ROOT){
   const e=json(storage,ENTRY),s=json(storage,EVENTS);
   if(!HERO(e?.hero)||e?.preEntry===true||!validEvents(s))return null;
   // A mismatched bound starter is positive evidence of a hero switch on a shared root.
   // Do not silently assign this shared progression to the new selection.
   if(HERO(s.equipoInicial?.hero)&&s.equipoInicial.hero!==e.hero)return null;
   // Old native saves can predate the starter field. Expose their shared-root origin
   // explicitly to the confirming player; never enumerate additional native heroes.
   return {id,hero:e.hero,nickname:str(e.nickname,50),s,old:null,prefix:'',shared:!HERO(s.equipoInicial?.hero)};
  }
  if(!rid(id))return null;
  const prefix=RECOVERED+id+'/datos/';
  const first=json(storage,RECOVERED+id+'/base');
  if(first?.schema!==1||typeof first.raw!=='string'||first.raw.length>2_000_000||!validEvents(first.events))return null;
  let old;try{old=JSON.parse(first.raw)?.P}catch{return null}
  const hero=oldHero(old);
  if(!obj(old)||uint(old.lvl,0)<1||!hero||first.entry?.hero!==hero)return null;
  const entry=json(storage,prefix+ENTRY);
  const current=json(storage,prefix+EVENTS);
  if((entry&&entry.hero!==hero)||(current&&!validEvents(current)))return null;
  const s=current??first.events;
  if(HERO(s.equipoInicial?.hero)&&s.equipoInicial.hero!==hero)return null;
  return {id,hero,nickname:str(entry?.nickname??old.name,50),s,old,prefix,shared:false};
 }
 function list(storage){
  const ids=[ROOT];let count=0;
  try{for(let i=0;i<storage.length&&count<250;i++){
   const key=storage.key(i);
   if(typeof key!=='string'||!key.startsWith(RECOVERED)||!key.endsWith('/base'))continue;
   const id=key.slice(RECOVERED.length,-5);
   if(rid(id)){ids.push(id);count++;}
  }}catch{}
  return ids.flatMap(id=>{
   const p=rawProfile(storage,id);
   return p?[{id,hero:p.hero,nickname:p.nickname,level:p.s.level,shared:p.shared}]:[];
  });
 }
 function project(storage,id,attestedHero){
  const p=rawProfile(storage,id);
  if(!p||p.hero!==attestedHero)throw new Error('La partida guardada no coincide con el personaje confirmado.');
  const {s,hero,old,prefix}=p, items=new Map(),titles=new Set();
  function addTitle(raw){const label=str(raw);if(label&&titles.size<250)titles.add(label);}
  function add(x){
   if(!obj(x))return;
   const id=str(x.id,150),label=str(x.name,150),kind=str(x.kind,36);
   if(!id||!label||!kind)return;
   if(kind==='título'){addTitle(label);return;}
   if(!items.has(id)&&items.size<850)items.set(id,{id,label,kind});
  }
  for(const x of [...values(s.loot),...values(s.pendingBackpackLoot),...bag(s.bagSlots)].slice(0,1100))add(x);
  if(old){
   for(const t of bag(old.tl).slice(0,250))addTitle(t);
   addTitle(old.title);
  }
  const armor=json(storage,prefix+APPEARANCE);
  const skin=armor?.pirateOutfit==='pirate'?'pirate':armor?.cosmetics?.armor;
  const title=str(json(storage,prefix+'newen25d-inventory-title-v1/'+hero)??old?.title);
  const out={
   hero,level:s.level,xp_in_level:s.xp,nickname:p.nickname,
   coins:uint(s.backpackWallet?.gold,old?uint(old.cu,30):30),
   tonics:uint(s.backpackWallet?.tonics),items:[...items.values()],titles:[...titles],
  };
  if(['ancestral','gear','base','pirate'].includes(skin))out.equipped_skin=skin;
  if(titles.has(title))out.equipped_title=title;
  return out;
 }
 function exportSelected(storage,confirmed){
  if(!obj(confirmed)||typeof confirmed.id!=='string'||!HERO(confirmed.hero))throw new Error('Elige y confirma una partida guardada.');
  return {format:FORMAT,source_version:SOURCE,entries:[project(storage,confirmed.id,confirmed.hero)]};
 }
 // Mount in the source app only, under a verified user-initiated UI control.
 function installMenu(doc,storage,send){
  const anchor=doc.getElementById('entrySaved')||doc.getElementById('entryResume');
  const found=list(storage);
  if(!anchor||!found.length||doc.getElementById('newen-378-portable'))return false;
  const make=(tag,t,parent)=>{const e=doc.createElement(tag);e.textContent=t;parent?.append(e);return e};
  const box=make('details','');box.id='newen-378-portable';
  make('summary','Exportar una partida para Newen 3D',box);
  make('p','Se descarga una copia local. No envía datos ni cambia esta partida.',box);
  const select=make('select','',box);select.setAttribute('aria-label','Personaje guardado');
  for(const p of found){
   const opt=make('option',(p.nickname||p.hero)+' · Nv. '+p.level+(p.shared?' · progreso compartido':''),select);opt.value=p.id;
  }
  const button=make('button','Confirmar y guardar copia',box);button.type='button';
  const status=make('p','',box);status.setAttribute('aria-live','polite');
  button.addEventListener('click',async ev=>{
   if(!ev.isTrusted)return;
   const p=found.find(x=>x.id===select.value);
   try {
    const data=exportSelected(storage,p),payload=JSON.stringify(data,null,2);
    const name='Newen-378-'+p.hero+'.json';
    if(typeof send==='function')await send(name,payload);
    else{
     const win=doc.defaultView,href=win.URL.createObjectURL(new win.Blob([payload],{type:'application/json'}));
     const a=make('a','',box);a.download=name;a.href=href;a.click();a.remove();
     win.setTimeout(()=>win.URL.revokeObjectURL(href),5000);
    }
    status.textContent='Copia preparada. Verifica dónde la guardó tu dispositivo.';
   }catch(e){status.textContent=e?.message||'No se pudo guardar la copia.'}
  });
  anchor.after(box);return true;
 }
 function legacyProgress(storage,id,hero){
  const p=rawProfile(storage,id);
  if(!p||p.hero!==hero)return null;
  const out={};
  if(uint(p.s.story,-1)>=0)out.story=Math.min(p.s.story,100000000);
  if(typeof p.s.chapter==='string')out.chapter=str(p.s.chapter,100);
  // These keys are bound to the attested hero and profile namespace in .378.
  const routes=json(storage,p.prefix+'newen25d-inventory-routes-v1/'+hero);
  if(Array.isArray(routes)){
   const used=new Set();
   out.routes=routes.slice(0,24).flatMap(row=>{
    const id=obj(row)?row.id:null,label=obj(row)?str(row.label,90):'';
    if(typeof id!=='string'||!/^[a-z0-9-]{1,48}\/[a-z0-9-]{1,64}$/.test(id)||!label||used.has(id))return [];
    used.add(id);return [{id,label}];
   });
  }
  const kit=json(storage,p.prefix+'newen-biobio-gear-v1:'+hero);
  const owned=p.s.loot;
  const keys=['lobo-guadana-eclipse','lobo-hacha-magma'];
  out.owned_weapons=keys.filter(key=>obj(owned?.[key])&&owned[key].id===key&&owned[key].kind==='arma');
  if(out.owned_weapons.includes(kit?.weapon))out.active_weapon=kit.weapon;
  out.subsoil_wins=Object.entries(obj(p.s.wins)?p.s.wins:{})
   .filter(([id,w])=>/^topo-[0-5]-(?:oeste|este|mini-oeste|mini-este|jefe)$/.test(id)&&uint(w)>0)
   .map(([id])=>id).slice(0,30);
  out.subsoil_kit={};
  for(const [slot,suffix,kind] of [['armor','traje','equipo'],['back','espalda','espalda'],['weapon','arma','arma']]){
   const id=kit?.[slot];
   if(typeof id==='string'&&new RegExp('^topo-[0-5]-jefe-'+suffix+'$').test(id)&&owned?.[id]?.id===id&&owned[id].kind===kind)out.subsoil_kit[suffix]=id;
  }
  return out;
 }
 return Object.freeze({list,exportSelected,installMenu,legacyProgress});
});

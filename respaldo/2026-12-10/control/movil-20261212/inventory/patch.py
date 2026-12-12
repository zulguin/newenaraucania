#!/usr/bin/env python3
"""Composably patch only 2.5D inventory tabs and their data projection."""
from pathlib import Path
import sys
src,dst=map(Path,sys.argv[1:3])
s=src.read_text()
def once(before,after):
 global s
 assert s.count(before)==1,(before,s.count(before))
 s=s.replace(before,after,1)
css="""
<style id="newen-inventory-readability">
#heroPanel .skinEquipped span[data-wearing=true]{border-color:#78bc91;background:#193329;color:#daf8df}
#heroPanel .skinEquipped span[data-wearing=false]{opacity:.83}
#heroPanel #skinTitleDisplay{color:#ffd792;font-size:12px;display:block;margin-top:.28rem;overflow-wrap:anywhere}
#heroPanel #skinEquippedOffhandRow[hidden],#heroPanel #skinTitleDisplay[hidden]{display:none!important}
#heroPanel .skinCard{min-width:0;max-width:100%}
#heroPanel .skinCard[data-worn=true]{outline:2px solid #83dba8;outline-offset:-2px;background:#193529}
#heroPanel .skinCard[data-locked=true]{opacity:.77}
#heroPanel .skinCardState{display:block;border-radius:.4rem;padding:.19rem .34rem;margin:.1rem 0 .25rem;font-size:10px;font-weight:800;line-height:1.15;color:#e5d5b2;background:#342e22;text-transform:none;letter-spacing:0}
#heroPanel .skinCard[data-worn=true] .skinCardState{background:#24513b;color:#e3ffe9}
#heroPanel .skinCard[data-locked=true] .skinCardState{color:#f1d8a5;background:#392f24}
#heroPanel .skinCardName,.inventoryTitleState,#heroPanel .skinRows strong{overflow-wrap:anywhere}
#heroPanel .inventoryTitleState{padding:.55rem .65rem;border:1px solid #b78e51;border-radius:8px;color:#ffe2aa;background:#302a1d;margin:.35rem 0 .65rem}
#heroPanel .inventoryProgress[data-status=complete]{border-inline-start:3px solid #81c49a}
#heroPanel .inventoryProgress[data-status=complete] small{color:#bcf2c8}
#heroPanel .skinRows li[data-active-title=true]{border:1px solid #81c49a;background:#20372b}
#heroPanel .inventoryTitleButton{min-height:40px}
@media(max-height:550px){#heroPanel .skinCardState{font-size:9px}}
</style>
"""
once('</style></head><body>','</style>'+css+'</head><body>')
once('<span id="skinRankText"></span></div>','<span id="skinRankText"></span><span id="skinTitleDisplay" hidden></span></div>')
once('<span>Espalda <b id="skinEquippedBack"></b></span></div>','<span>Espalda <b id="skinEquippedBack"></b></span><span id="skinEquippedOffhandRow" hidden>Mano secundaria <b id="skinEquippedOffhand"></b></span></div>')
b=s.index('function zQ(');end=':(t.cosmetics.aura||"off")===A.id}';e=s.index(end,b)+len(end)
s=s[:b]+'''function zQ(t,A){
 const bound=t.bioGear?.[A.k==="aura"?"back":A.k];
 if(bound)return false;
 if(A.k==="armor"){
  const actual=t.pirateOutfit?"pirate":t.cosmetics.armor||(t.skin?"ancestral":t.slots.armor?"gear":"base");
  return A.id===actual;
 }
 if(A.k==="weapon")return (t.pirateWeapon||"default")===A.id&&!!t.slots.weapon;
 if(A.k==="back")return !t.cosmetics.aura&&(t.cosmetics.back||(t.skin?"ancestral":t.slots.back?"cape":"none"))===A.id;
 return (t.cosmetics.aura||"off")===A.id;
}
function inventoryWorn(look){
 const name=k=>BIOBIO_GEAR[look.bioGear?.[k]]?.name;
 const armor=look.pirateOutfit?"Atuendo de la Marea Hueca":look.cosmetics.armor||(look.skin?"ancestral":look.slots.armor?"gear":"base");
 const back=look.cosmetics.back||(look.skin?"ancestral":look.slots.back?"cape":"none");
 const aura={river:"Aro de agua",moon:"Luz de Küyen",ember:"Aro de lava",wind:"Aro de viento"};
 return {
  Weapon:[name("weapon")||({"saber":"Sable del Último Fondeo","hook":"Garfio de Amarra Negra","salt-dagger":"Daga de Salmuera"})[look.pirateWeapon]||(look.slots.weapon?"Arma de clase":"Sin arma"),!!(name("weapon")||look.pirateWeapon||look.slots.weapon)],
  Armor:[name("armor")||({base:"Vestimenta base",gear:"Armadura de rango",ancestral:"Vestimenta ancestral"})[armor]||armor,!!(name("armor")||armor!=="base")],
  Back:[name("back")||aura[look.cosmetics.aura]||({none:"Sin accesorio",cape:"Capa de campaña",ancestral:"Alas ancestrales"})[back]||back,!!(name("back")||look.cosmetics.aura||back!=="none")],
  Offhand:[name("offhand")||"",!!name("offhand")]
 };
}
''' + s[e:]
once('unequipBag:E,collectBagLoot:l}){','unequipBag:E,collectBagLoot:l,profile:inventoryProfile,setTitle:inventorySetTitle}){')
once('function j(){return Q==="all"?Wc:Wc.filter(O=>O.k===Q)}','function j(){return Q==="all"?Wc:Wc.filter(O=>O.k===Q)}')
once('for(let f of j()){let X=!!(f.lock&&!O.loot[f.lock]),MA=zQ(O.look,f),Z=kt("button","skinCard");','for(let f of j().slice().sort((a,b)=>Number(!a.lock||!!O.loot[a.lock])-Number(!b.lock||!!O.loot[b.lock])).reverse()){let X=!!(f.lock&&!O.loot[f.lock]),MA=zQ(O.look,f),Z=kt("button","skinCard");')
# Preserve catalog order within sections while bringing equipped and owned ahead.
once('j().slice().sort((a,b)=>Number(!a.lock||!!O.loot[a.lock])-Number(!b.lock||!!O.loot[b.lock])).reverse()','j().slice().sort((a,b)=>((!a.lock||O.loot[a.lock])?(zQ(O.look,a)?0:1):2)-((!b.lock||O.loot[b.lock])?(zQ(O.look,b)?0:1):2))')
b=s.index('let $=kt("span","skinCardName",f.name);')
e=s.index('Z.onclick=()=>z(f)',b)
s=s[:b]+'''let $=kt("span","skinCardName",f.name);
 const status=X?"Por conseguir":MA?(f.k==="armor"?"Equipada":"En uso"):"Disponible";
 Z.dataset.worn=String(MA);Z.dataset.locked=String(X);
 Z.append(Y,$,kt("small","skinCardState",status));
 Z.setAttribute("aria-label",f.name+" · "+status);''' + s[e:]
once('Ct("skinEquip").textContent=MA?"Equipada":X?"Bloqueada":"Equipar skin"','Ct("skinEquip").textContent=MA?"En uso":X?"Por conseguir":"Equipar"')
a='else c==="titles"?x(f,'
i=s.index(a); j=s.index('}for(let[O,f,X]of JQ)',i)
s=s[:i]+'''else if(c==="titles"){
 const profile=inventoryDisplay;
 f.append(kt("h2","skinHeading","Tus títulos"));
 f.append(kt("p","inventoryTitleState",profile.active?"Título activo: «"+profile.active+"»":"Sin título activo"));
 if(!profile.titles.length)f.append(kt("p","skinEmpty","Aún no has obtenido un título."));
 else{
  const rows=kt("ul","skinRows");
  for(const title of profile.titles){
   const li=kt("li"),on=title.name===profile.active;
   li.dataset.activeTitle=String(on);
   li.append(kt("strong",null,title.name),kt("small",null,title.source==="legacy"?"Obtenido en la partida clásica":"Obtenido en 2.5D"));
   const change=kt("button","inventoryTitleButton",on?"Activo":"Elegir");change.type="button";change.disabled=on;
   change.onclick=()=>{inventorySetTitle(title.name);w()};li.append(change);rows.append(li);
  }
  f.append(rows);
  if(profile.active){const off=kt("button","inventoryTitleButton","Quitar título activo");off.type="button";off.onclick=()=>{inventorySetTitle("");w()};f.append(off);}
 }
}else if(c==="achievements"){
 const profile=inventoryDisplay, list=profile.completed;
 f.append(kt("h2","skinHeading","Logros y recorridos"));
 f.append(kt("p","inventoryTitleState",list.length?list.length+" completados":"Aún no hay logros completados registrados"));
 if(list.length){
  const rows=kt("ul","skinRows");
  for(const entry of list){
   const li=kt("li","inventoryProgress");li.dataset.status="complete";
   li.append(kt("strong",null,entry.name),kt("small",null,entry.detail));rows.append(li);
  }
  f.append(rows);
 }
 if(profile.progress.length)x(f,"Progreso clásico guardado",profile.progress,"");
}''' + s[j:]
once('function G(){for(let[O]of JQ)','let inventoryDisplay=null;function G(){const display=inventoryDisplay=inventoryProfile(),badge=Ct("skinTitleDisplay");badge.hidden=!display.active;badge.textContent=display.active?"Título activo: «"+display.active+"»":"";for(let[O]of JQ)')
i=s.index('Ct("skinEquippedWeapon").textContent=f.look.')
j=s.index(';let MA=f.look.id+"/"+f.look.rank;',i)
s=s[:i]+'''Object.entries(inventoryWorn(f.look)).forEach(([key,[label,on]])=>{
 const ele=Ct("skinEquipped"+key);
 if(ele.textContent!==label)ele.textContent=label;
 ele.parentElement.dataset.wearing=String(on);
 if(key==="Offhand")ele.parentElement.hidden=!on;
 })''' + s[j:]
once('Cp=FQ({get:()=>','Cp=FQ({profile:newenInventoryProfile,setTitle:newenInventorySelectTitle,get:()=>')
# Record the verified completion of normal guide routes going forward. Keep keys per hero.
once('function Ti(t){let A=go();FE.add(t.node),Ke++,A&&ve.write(A,Ke),Xi()}','function Ti(t){let A=go();FE.add(t.node),Ke++,A&&ve.write(A,Ke),newenInventoryRememberRoute(),Xi()}')
once('var Cp=null,ek="newen25d-skin-appearance-v1";','''var Cp=null,ek="newen25d-skin-appearance-v1";
const newenLegacyAchievementNames=Object.freeze({
 kill:"Cazador",lvl:"Ascenso Ancestral",camp:"Refugio Firme",wall:"Guardián de los Tótems",forge:"Maestro Herrero",shop:"Mercader Ancestral",quest:"Caminante de Leyendas",chest:"Buscatesoros"
});
const newenInventoryEventLabels=Object.freeze({
 rabbit:"Conejo Lunar",millalobo:"Millalobo",quetz300:"Quetzalcóatl",caicai:"Caicai Vilú",tenten:"Ten-Ten",dragonA:"Bravakar",
 "cerbero-etapa-1":"Cérbero · Etapa I","cerbero-etapa-2":"Cérbero · Etapa II","cerbero-etapa-3":"Cérbero · Etapa III","cerbero-etapa-4":"Cérbero · Etapa IV"
});
function newenInventoryRead(key,fallback){
 try{return JSON.parse($i?.getItem(key)??"null")??fallback}catch{return fallback}
}
function newenInventoryKey(suffix){return "newen25d-inventory-"+suffix+"-v1/"+Pt().id}
function newenInventoryRoute(){
 return !it&&!_i&&!eA&&gt?.id&&typeof gt.label==="string"&&gt.steps?.length>0&&Ke>=gt.steps.length ?
   {id:JA+"/"+gt.id,label:gt.label.slice(0,110)} : null;
}
function newenInventoryRoutes(){
 const routes=newenInventoryRead(newenInventoryKey("routes"),[]);
 return Array.isArray(routes)?routes.filter(x=>typeof x?.id==="string"&&typeof x.label==="string").slice(0,160):[];
}
function newenInventoryRememberRoute(){
 const item=newenInventoryRoute();if(!item||!$i)return;
 const routes=newenInventoryRoutes();
 if(routes.some(x=>x.id===item.id))return;
 try{$i.setItem(newenInventoryKey("routes"),JSON.stringify([item,...routes].slice(0,160)))}catch{}
}
const newenInventoryText=v=>typeof v==="string"?v.trim().slice(0,90):"";
function newenInventoryProfile(){
 const live=Lo();
 let old=null;try{old=NewenRecuperacion.readMenuProfile?.(window.localStorage,window.sessionStorage)??null}catch{}
 const titles=new Map;
 function addTitle(v,source){const name=newenInventoryText(v);if(name&&!titles.has(name))titles.set(name,{name,source});}
 Object.values(live.loot||{}).filter(x=>x?.kind==="título").forEach(x=>addTitle(x.name,"live"));
 if(Array.isArray(old?.tl))old.tl.slice(0,250).forEach(v=>addTitle(v,"legacy"));
 addTitle(old?.title,"legacy");
 const stored=newenInventoryRead(newenInventoryKey("title"),null);
 const requested=typeof stored==="string"?stored:newenInventoryText(old?.title);
 const active=titles.has(requested)?requested:"";
 const completed=[],progress=[];
 const checked=new Set;
 const add=(id,name,detail)=>{if(name&&!checked.has(id)){checked.add(id);completed.push({name,detail});}};
 for(const reward of TE)add("seal/"+reward,reward,"Sello reclamado");
 if(live.loot?.camping_bag||live.chalo?.wins>0)add("chalo","Chalo derrotado",live.loot?.camping_bag?"Completado · Título MOCHILERO":"Completado");
 for(const [id,amount] of Object.entries(live.wins||{})){
  const label=newenInventoryEventLabels[id];
  if(label&&Number.isSafeInteger(amount)&&amount>0)add("win/"+id,label,"Completado · "+amount+(amount===1?" victoria":" victorias"));
 }
 for(const route of [...newenInventoryRoutes(),newenInventoryRoute()].filter(Boolean))add("route/"+route.id,route.label,"Ruta completada");
 for(const [id,label] of Object.entries(newenLegacyAchievementNames)){
  const count=old?.ach?.[id];
  if(Number.isInteger(count)&&count>=5)add("legacy/"+id,label,"Completado en partida clásica · 5/5 etapas");
  else if(Number.isInteger(count)&&count>0)progress.push({name:label,detail:count+"/5 etapas en partida clásica"});
 }
 return {titles:[...titles.values()].sort((a,b)=>Number(b.name===active)-Number(a.name===active)),active,completed,progress};
}
function newenInventorySelectTitle(value){
 if(!$i||typeof value!=="string"||value&&!newenInventoryProfile().titles.some(x=>x.name===value))return false;
 try{$i.setItem(newenInventoryKey("title"),JSON.stringify(value));return true}catch{return false}
}
''')
dst.write_text(s)

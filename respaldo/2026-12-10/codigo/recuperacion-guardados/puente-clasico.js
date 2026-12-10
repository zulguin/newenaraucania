/* Recuperación local por personaje. No sobrescribe guardados anteriores ni envía datos. */
const NewenRecuperacion = (() => {
  const ROOT="newen-25d-recuperado-v1/", ACTIVE="newen-25d-perfil-recuperado-v1";
  const EVENTS="newen-25d-rutas-eventos-20261208-v1", ENTRY="newen25d-entry-v1";
  const valid=id=>typeof id==="string"&&(id==="legado"||/^h_[a-z0-9_]{1,87}$/i.test(id));
  const F=[["newen328Faction","italian"],["newen327Faction","dutch"],["newen326Faction","french"],["newen325Faction","english"],["newen324Faction","spanish"]];
  const origin=new Set(["m","n","c","b","s","k"]);
  const parse=raw=>{ try {return JSON.parse(raw)} catch {return null} };
  const number=(x,otherwise=0)=>Number.isSafeInteger(x)&&x>=0?x:otherwise;
  const summary=(id,raw)=>{
    if(!raw||raw.length>2000000)return null;
    const s=parse(raw),p=s?.P;
    if(!p||!Number.isSafeInteger(p.lvl)||p.lvl<1)return null;
    const faction=F.find(([key,id])=>p[key]===id)?.[1];
    const clazz=faction??(origin.has(p.k)?p.k:null);
    const hero=clazz?(clazz+"_"+(p.sex==="f"?"f":"h")):null;
    return {id,raw,name:typeof p.name==="string"?(p.name.slice(0,50)||"Héroe clásico"):"Héroe clásico",
      hero,oldLevel:p.lvl,oldXP:number(p.xp),level:Math.min(100,p.lvl),
      oldMoney:number(p.cu),itemStacks:Array.isArray(s.inv)?s.inv.length:0};
  };
  const read=(s,k)=>{try{return s?.getItem(k)??null}catch{return null}};
  function slots(s,tab) {
    const ids=new Set();
    const reg=parse(read(s,"newen_characters_v1"));
    if(Array.isArray(reg?.entries))for(const e of reg.entries.slice(0,250))if(valid(e?.id)&&e.id!=="legado")ids.add(e.id);
    const previous=valid(reg?.active)?read(s,"newen_character_v1_"+reg.active):null;
    const legacy=read(s,"newen_survival_v7");
    const found=[];
    for(const id of ids){const state=summary(id,read(s,"newen_character_v1_"+id));if(state)found.push(state);}
    if(legacy&&legacy!==previous&&!found.some(x=>x.raw===legacy)){
      const x=summary("legado",legacy);if(x)found.push(x);
    }
    // The tab may stay on a recovered copy even if original sources later disappear.
    const id=read(tab,ACTIVE);
    if(valid(id)&&!found.some(x=>x.id===id)){
      const x=summary(id,parse(read(s,ROOT+id+"/base"))?.raw); if(x)found.push(x);
    }
    return found;
  }
  function base(s,id){
    if(!valid(id))return null;
    const st=parse(read(s,ROOT+id+"/base"));
    if(st?.schema!==1||!st.events||!st.entry||!summary(id,st.raw)?.hero)return null;
    return st;
  }
  // Classic .355 and 2.5D award the same coin amount for Chalo:
  // 220 + 18 * level. Import the stored integer, never the formatted oro/plata/cobre.
  const bags={morral:["Morral de cuero",6],viajera:["Bolsa de viajero",10],explorador:["Mochila de explorador",14],guardian:["Mochila del guardián",18],ancestral:["Mochila ancestral",24],camping:["Mochila Camping",30]};
  const items=x=>Array.isArray(x)?x:[];
  function economy(state,raw) {
    if(state.classicEconomyVersion===1)return state;
    const old=parse(raw), player=old?.P??{};
    const coin=number(player.cu,null), prev=state.backpackWallet;
    if(coin!==null){
      const earned=number(prev?.gold,30)-30;
      state.backpackWallet={gold:Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,coin+earned)),tonics:number(prev?.tonics)};
    }
    const bagSlots=items(state.bagSlots).slice(0,6);
    while(bagSlots.length<6)bagSlots.push(null);
    const loot={...state.loot}, pending={...state.pendingBackpackLoot};
    const seenOrigins=new Set(), isCamping=()=>[...Object.values(loot),...Object.values(pending),...bagSlots].some(x=>x?.bagTier==="camping");
    let serial=0;
    function bag(item){
      if(item?.type!=="backpack")return null;
      const tier=Object.hasOwn(bags,item.bagTier)?item.bagTier:item.k;
      if(!Object.hasOwn(bags,tier))return null;
      const origin=typeof item.origin==="string"?item.origin:"";
      if((origin&&seenOrigins.has(origin))||(tier==="camping"&&isCamping()))return null;
      if(origin)seenOrigins.add(origin);
      const [name,slots]=bags[tier],id=tier==="camping"?"backpack:camping":"backpack:"+tier+":clasico-"+(++serial);
      return {id,name,kind:"mochila",bagTier:tier,slots};
    }
    const sourceSlots=items(player.newen243Bags).slice(0,6);
    for(const [i,item] of sourceSlots.entries()){
      const x=bag(item);if(!x)continue;
      if(!bagSlots[i])bagSlots[i]=x;
      else pending[x.id]=x;
    }
    for(const item of [...items(player.bag),...items(player.backpacks)].slice(0,300)){
      const x=bag(item);if(!x)continue;
      const capacity=24+bagSlots.reduce((n,b)=>n+number(b?.slots),0);
      const used=Object.values(loot).filter(v=>v?.kind!=="título").length;
      (used<capacity?loot:pending)[x.id]=x;
    }
    for(const item of items(player.newen243Inbox).slice(0,300)){
      const x=bag(item);if(x)pending[x.id]=x;
    }
    if(items(player.tl).includes("MOCHILERO")||player.newen244?.achievement===true)
      loot.camping_bag={id:"camping_bag",name:"MOCHILERO",kind:"título"};
    const fights=number(player.newen244?.defeated);
    if(fights||state.chalo)state.chalo={encounters:Math.max(number(state.chalo?.encounters),number(player.newen244?.encounters)),wins:Math.max(number(state.chalo?.wins),fights)};
    const resources={...state.harvest};
    for(const name of ["madera","piedra","maqui"]){
      const qty=number(old?.inv?.[name]);
      if(qty)resources[name]=Math.min(Number.MAX_SAFE_INTEGER,number(resources[name])+qty);
    }
    return {...state,bagSlots,loot,pendingBackpackLoot:pending,harvest:resources,classicEconomyVersion:1};
  }
  function copy(s,record){
    if(!record?.hero||!valid(record.id))throw Error("Esta clase no tiene equivalencia 2.5D. Puedes descargar el guardado.");
    const pos=ROOT+record.id+"/base";
    if(base(s,record.id))return;
    if(read(s,pos)!==null)throw Error("No sobrescribí una copia recuperada dañada.");
    const maxXp=100+10*(record.level-1);
    const events=economy({seed:5729,level:record.level,xp:record.level===100?0:Math.min(maxXp-1,record.oldXP)},record.raw);
    // The original (inventory, coins, quests, equipment included) is preserved verbatim.
    const data=JSON.stringify({schema:1,raw:record.raw,events,entry:{hero:record.hero,music:true}});
    s.setItem(pos,data);
    if(s.getItem(pos)!==data)throw Error("No pude verificar la copia local.");
  }
  function storage(s,tab){
    const id=read(tab,ACTIVE), first=base(s,id);
    if(!first)return s;
    const prefix=ROOT+id+"/datos/";
    return {
      getItem(k){
        const v=s.getItem(prefix+k);
        if(k===EVENTS){
          const cached=v===null?first.events:parse(v);
          return cached&&Number.isInteger(cached.seed)?JSON.stringify(economy(cached,first.raw)):v;
        }
        if(v!==null)return v;
        if(k===ENTRY)return JSON.stringify(first.entry);
        return null;
      },
      setItem(k,v){s.setItem(prefix+k,v)},
      removeItem(k){s.removeItem(prefix+k)}
    };
  }
  function installMenu(s,tab,doc=document){
    const position=doc.getElementById("entryResume");
    if(!position||!s||!tab)return;
    const options=slots(s,tab), active=read(tab,ACTIVE);
    if(!options.length&&!valid(active))return;
    const panel=doc.createElement("details");
    panel.id="newenClassicRecovery";
    panel.style.cssText="margin:.4rem 0;padding:.4rem .65rem;border:1px solid #9caa8c90;border-radius:8px;background:#192925;color:#fff2d4;font-size:13px";
    const el=(tag,label,parent=panel)=>{const item=doc.createElement(tag);item.textContent=label;parent.append(item);return item};
    const activeBase=base(s,active);
    const current=activeBase?summary(active,activeBase.raw):null;
    el("summary",current?"Copia recuperada: "+current.name:"Recuperar partida clásica");
    const label=el("label","Personaje del juego clásico"); label.htmlFor="classicHero";
    const select=el("select","");select.id="classicHero";
    for(const entry of options){
      const option=el("option",entry.name+" · Nv. "+entry.oldLevel,select);option.value=entry.id;
    }
    if(valid(active)&&options.some(x=>x.id===active))select.value=active;
    const input=(title,id,handler)=>{const b=el("button",title);b.id=id;b.type="button";b.onclick=handler;return b};
    const status=el("p","");status.id="classicRecoveryStatus";status.setAttribute("aria-live","polite");
    function describe(){
      const x=options.find(x=>x.id===select.value);
      status.textContent=x?(x.hero?"La copia carga clase, nivel, XP compatible, monedas, mochilas y materiales compatibles. ":"La clase todavía no se puede cargar en 2.5D. ")+
        "Los demás objetos y las misiones sin equivalencia se conservan en el respaldo clásico.":"";
    }
    select.onchange=describe;describe();
    if(options.length){
      const start=input("Jugar con una copia","classicRecoveryPlay",()=>{
        const record=options.find(x=>x.id===select.value);
        try{copy(s,record);tab.setItem(ACTIVE,record.id);location.reload()}
        catch(e){status.textContent=e?.name==="QuotaExceededError"?"No hay espacio local para la copia. El original sigue intacto.":(e?.message||"No se pudo recuperar la partida.")}
      });
      input("Descargar respaldo","classicRecoveryBackup",()=>{
        const chosen=options.find(x=>x.id===select.value);
        if(!chosen)return;
        const raw=base(s,chosen.id)?.raw??chosen.raw;
        const url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
        const a=doc.createElement("a");a.href=url;a.download="Newen-partida-clasica-"+chosen.id+".json";a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
      select.addEventListener("change",()=>{start.disabled=!options.find(x=>x.id===select.value)?.hero});start.disabled=!options.find(x=>x.id===select.value)?.hero;
    }
    if(valid(active))input("Volver a mi partida 2.5D","classicRecoveryReturn",()=>{try{tab.removeItem(ACTIVE);location.reload()}catch{status.textContent="No se pudo cambiar de perfil."}});
    position.after(panel);
  }
  return {storage,installMenu};
})();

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
  function copy(s,record){
    if(!record?.hero||!valid(record.id))throw Error("Esta clase no tiene equivalencia 2.5D. Puedes descargar el guardado.");
    const pos=ROOT+record.id+"/base";
    if(base(s,record.id))return;
    if(read(s,pos)!==null)throw Error("No sobrescribí una copia recuperada dañada.");
    const maxXp=100+10*(record.level-1);
    const events={seed:5729,level:record.level,xp:record.level===100?0:Math.min(maxXp-1,record.oldXP)};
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
        if(v!==null)return v;
        if(k===EVENTS)return JSON.stringify(first.events);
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
      status.textContent=x?(x.hero?"La copia carga la clase, el nivel y la XP compatible. ":"La clase todavía no se puede cargar en 2.5D. ")+
        "Inventario, monedas y misiones quedan en el respaldo clásico; no se activan en la copia.":"";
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

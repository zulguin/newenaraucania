/* Read-only resolution of registered Newen 3-piece set bonuses. */
(function (build) {
  const api=build();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else globalThis.NewenSetBonus=api;
})(function () {
  "use strict";
  const slots=Object.freeze(["arma","armadura","espalda"]);
  const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const sane=(s)=>typeof s==="string"&&s.length>0&&s.length<=128&&s.trim()===s;
  const entry=(o,k)=>o&&typeof o==="object"&&owns(o,k)?o[k]:undefined;
  const ownString=(o,k)=>sane(entry(o,k))?entry(o,k):null;
  const inactive=reason=>Object.freeze({active:false,reason});
  const values=o=>Array.isArray(o)?o:o instanceof Map?[...o.values()]:o&&typeof o==="object"?Object.values(o):[];
  function index(records,mapOne){
    const out=new Map(),seen=new Set();
    for(const row of values(records)){
      const id=ownString(row,"id");
      if(!id)continue;
      if(seen.has(id)){out.delete(id);continue;}
      seen.add(id);
      const val=mapOne(row,id);
      if(val)out.set(id,val);
    }
    return out;
  }
  function create({pieces,sets}={}){
    const setIndex=index(sets,(row,id)=>{
      const bonus=entry(row,"bonus"), key=ownString(bonus,"key"), label=ownString(bonus,"label");
      return key&&label&&entry(bonus,"need")===3 ? Object.freeze({id,key,label,need:3}) : null;
    });
    const pieceIndex=index(pieces,(row,id)=>{
      const setId=ownString(row,"setId"), hero=ownString(row,"hero"), slot=entry(row,"slot"), grade=entry(row,"grade");
      if(!setId||!hero||!slots.includes(slot)||!Number.isInteger(grade)||grade<0||grade>5)return null;
      return Object.freeze({id,setId,hero,slot,grade});
    });
    function resolve(hero,equipped){
      if(!sane(hero))return inactive("invalid-hero");
      if(!equipped||typeof equipped!=="object"||Array.isArray(equipped))return inactive("incomplete");
      const chosen=slots.map(slot=>ownString(equipped,slot));
      if(chosen.some(id=>!id))return inactive("incomplete");
      if(new Set(chosen).size!==3)return inactive("duplicate-piece");
      const rows=chosen.map(id=>pieceIndex.get(id));
      if(rows.some(row=>!row))return inactive("unknown-piece");
      if(rows.some((row,i)=>row.slot!==slots[i]))return inactive("slot-mismatch");
      if(rows.some(row=>row.hero!==hero))return inactive("hero-mismatch");
      const setId=rows[0].setId;
      if(rows.some(row=>row.setId!==setId))return inactive("set-mismatch");
      const meta=setIndex.get(setId);
      if(!meta)return inactive("unknown-set");
      const grade=Math.min(...rows.map(row=>row.grade));
      const pieceIds=Object.freeze(Object.fromEntries(slots.map((slot,i)=>[slot,chosen[i]])));
      return Object.freeze({active:true,setId,key:meta.key,label:meta.label,need:meta.need,grade,strength:grade,pieceIds});
    }
    return Object.freeze({resolve});
  }
  // Wardrobe-facing resolver: canonical IDs stay the same across grades;
  // equipped records must come from the caller's actual worn-slot storage.
  const wardrobeSlots=Object.freeze(["weapon","armor","back"]);
  function resolve(hero,equipped,catalogue){
    if(!sane(hero)||!equipped||typeof equipped!=="object"||Array.isArray(equipped))return null;
    const reg=wardrobeSlots.map(slot=>{
      const chosen=entry(equipped,slot);
      return {id:ownString(chosen,"id"),grade:entry(chosen,"grade")};
    });
    if(reg.some(x=>!x.id||!Number.isInteger(x.grade)||x.grade<0||x.grade>5)||
        new Set(reg.map(x=>x.id)).size!==3)return null;
    const sets=index(catalogue,(set,id)=>{
      const bonus=entry(set,"bonus"), key=ownString(bonus,"key"),label=ownString(bonus,"label");
      const ownHero=ownString(set,"hero"),pieces=entry(set,"pieces");
      if(!key||!label||entry(bonus,"need")!==3||(ownHero&&ownHero!==hero)||!Array.isArray(pieces)||pieces.length!==3)return null;
      return {id,key,label,need:3,pieces};
    });
    const all=index(values(catalogue).flatMap(set=>Array.isArray(entry(set,"pieces"))?entry(set,"pieces"):[]),(x,id)=>{
      const slot=entry(x,"slot"), pieceHero=ownString(x,"hero"), setId=ownString(x,"setId");
      return wardrobeSlots.includes(slot)&&pieceHero&&setId?{id,slot,hero:pieceHero,setId}:null;
    });
    const chosen=reg.map(x=>all.get(x.id));
    if(chosen.some((x,i)=>!x||x.slot!==wardrobeSlots[i]||x.hero!==hero||x.setId!==chosen[0]?.setId))return null;
    const set=sets.get(chosen[0].setId);
    if(!set||!chosen.every(x=>set.pieces.some(row=>ownString(row,"id")===x.id)))return null;
    const grade=Math.min(...reg.map(x=>x.grade));
    const pieceIds=Object.freeze(Object.fromEntries(wardrobeSlots.map((slot,i)=>[slot,reg[i].id])));
    return Object.freeze({active:true,setId:set.id,key:set.key,label:set.label,need:3,grade,strength:grade,pieceIds});
  }
  return Object.freeze({create,resolve,slots:wardrobeSlots});
});

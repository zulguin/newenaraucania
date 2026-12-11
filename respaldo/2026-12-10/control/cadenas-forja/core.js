/* Local preview progression. No dependency on game storage or runtime. */
(function (factory) {
  const api=factory();
  if(typeof module==="object" && module.exports) module.exports=api;
  else globalThis.NewenChains=api;
})(function () {
  "use strict";
  const version=1;
  const key="newen-cadenas-pve-demo-v1";
  const chain=(info)=>Object.freeze({...info,cost:2,nextObjective:Object.freeze(info.nextObjective)});
  const chains=Object.freeze({
    odran:chain({
      title:"Odrán", original:"Daga de Salmuera", upgrade:"Daga de Salmuera II", material:"Fragmento de salmuera",
      nextObjective:{id:"odran-revisar-avances",map:"europe",label:"Revisa tus avances con Lucía en el muelle"}
    }),
    aljibe:chain({
      title:"Aljibe de la Media Luna", original:"Cimitarra de la Media Luna", upgrade:"Cimitarra de la Media Luna II", material:"Fragmento de la Cisterna",
      nextObjective:{id:"aljibe-safiya",map:"marcha",label:"Habla con Safiya sobre la Ciudadela del Viento"}
    })
  });
  const isObject=(x)=>!!x&&typeof x==="object"&&!Array.isArray(x);
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const keyPattern=/^[a-z0-9_.:-]{1,128}$/i;
  const validKey=k=>typeof k==="string"&&keyPattern.test(k)&&k!=="__proto__"&&k!=="constructor"&&k!=="prototype";
  const empty=()=>({wins:[], cleared:false, upgraded:false, materials:0});
  const fail=(kind, state)=>state?{ok:false,kind,state}:{ok:false,kind};

  function create(storage){
    if(!storage||typeof storage.getItem!=="function"||typeof storage.setItem!=="function") throw TypeError("Storage required");
    function read(){
      let raw;
      try {raw=storage.getItem(key);} catch (_) {return fail("storage-read");}
      if(raw===null||raw===undefined)return {ok:true,data:{version,heroes:{}}};
      let data;
      try{data=JSON.parse(raw);}catch(_){return fail("invalid-data");}
      if(!isObject(data)||data.version!==version||!isObject(data.heroes))return fail("invalid-data");
      return {ok:true,data};
    }
    function target(heroId,chainId){
      if(!validKey(heroId)||typeof chainId!=="string"||!has(chains,chainId))return fail("invalid-target");
      const r=read(); if(!r.ok)return r;
      const data=r.data;
      const hero=has(data.heroes,heroId)?data.heroes[heroId]:{};
      if(!isObject(hero))return fail("invalid-data");
      const record=has(hero,chainId)?hero[chainId]:empty();
      if(!isObject(record)||typeof record.cleared!=="boolean"||typeof record.upgraded!=="boolean"||
        !Number.isSafeInteger(record.materials)||record.materials<0||
        !Array.isArray(record.wins)||!record.wins.every(validKey)||new Set(record.wins).size!==record.wins.length)
        return fail("invalid-data");
      return {ok:true,data,hero,record};
    }
    function state(chainId,rec){
      const {cost,original,upgrade,material,nextObjective}=chains[chainId];
      return {cleared:rec.cleared,upgraded:rec.upgraded,materials:rec.materials,cost,original,upgrade,material,
        nextObjective:rec.upgraded?nextObjective:null};
    }
    function save(res,heroId,chainId,record,kind){
      // One sync replacement writes the receipt, materials and unlock together.
      const previous=state(chainId,res.record);
      res.hero[chainId]=record;
      res.data.heroes[heroId]=res.hero;
      try {storage.setItem(key,JSON.stringify(res.data));}
      catch(_){return fail("storage-write",previous);}
      return {ok:true,kind,state:state(chainId,record)};
    }
    function status(heroId,chainId){
      const res=target(heroId,chainId);
      return res.ok?{ok:true,kind:"status",state:state(chainId,res.record)}:res;
    }
    function victory(heroId,chainId,battleId,opt={}){
      if(!validKey(battleId))return fail("invalid-battle");
      opt=opt||{};
      const res=target(heroId,chainId);if(!res.ok)return res;
      const r=res.record;
      if(r.wins.includes(battleId))return {ok:true,kind:"duplicate",state:state(chainId,r)};
      const rematch=r.cleared||opt.previousVictory===true;
      if(rematch&&r.materials>=Number.MAX_SAFE_INTEGER)return fail("overflow",state(chainId,r));
      return save(res,heroId,chainId,{...r,cleared:true,wins:[...r.wins,battleId],materials:r.materials+(rematch?1:0)},
        rematch?"material":"first");
    }
    function craft(heroId,chainId,opt={}){
      opt=opt||{};
      const res=target(heroId,chainId);if(!res.ok)return res;
      const r=res.record, current=state(chainId,r);
      if(r.upgraded)return {ok:true,kind:"already-crafted",state:current};
      if(opt.hasOriginal!==true)return fail("original-required",current);
      if(r.materials<chains[chainId].cost)return fail("materials-required",current);
      return save(res,heroId,chainId,{...r,upgraded:true,materials:r.materials-chains[chainId].cost},"crafted");
    }
    return Object.freeze({status,victory,craft});
  }
  return Object.freeze({key,chains,create});
});

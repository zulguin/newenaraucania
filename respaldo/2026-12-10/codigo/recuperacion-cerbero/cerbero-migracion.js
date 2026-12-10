  // Recover only existing, recognized legacy ownership, not every possible item.
  function migrateCerbero(state,raw){
    if(state.classicCerberoVersion===1)return state;
    const p=parse(raw)?.P??{};
    const loot={...state.loot},pending={...state.pendingBackpackLoot},wins={...state.wins};
    const bagSlots=items(state.bagSlots);
    let used=Object.values(loot).filter(x=>x?.kind!=="título"&&!["n267RoyalHorse","cerberus","cerbero"].includes(x?.id)).length;
    const capacity=24+bagSlots.reduce((k,x)=>k+number(x?.slots),0);
    function grant(x,unlock=false){
      if(Object.hasOwn(loot,x.id)||Object.hasOwn(pending,x.id))return;
      if(unlock||used<capacity){loot[x.id]=x;if(!unlock)used++}
      else pending[x.id]=x;
    }
    if(items(p.pets).includes("cerberus")||p.pa==="cerberus")
      grant({id:"cerberus",name:"Cérbero",kind:"mascota",stars:3,abilities:["Mordida triple","Aliento de fuego","Aura protectora"]},true);
    if(p.world2Mounts?.cerberus_mount===true||p.tribeMount==="cerberus_mount")
      grant({id:"cerbero",name:"Cérbero",kind:"montura"},true);
    for(let i=0;i<4;i++)if(p.n377?.clears?.[i]===true)wins["cerbero-etapa-"+(i+1)]=Math.max(1,number(wins["cerbero-etapa-"+(i+1)]));
    const eq=(p.eq&&typeof p.eq==="object")?Object.values(p.eq):[];
    const inv=[...items(p.bag),...eq, ...items(p.items)].slice(0,450);
    for(const old of inv){
      if(old?.origin!=="cerberus")continue;
      const w=/^whip([1-4])$/.exec(old.n377Art);
      if(w){const i=+w[1];grant({id:"cerbero-latigo-"+i,name:"Látigo de Lava "+["I","II","III","Mítico"][i-1],kind:"arma",grade:i});}
      else if(old.n377Art==="wings")grant({id:"cerbero-alas",name:"Alas de Lava",kind:"espalda"});
      else if(old.n377Art==="halo")grant({id:"cerbero-aro",name:"Aro de Lava",kind:"espalda"});
    }
    return {...state,loot,pendingBackpackLoot:pending,wins,classicCerberoVersion:1};
  }

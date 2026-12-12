// One read-only comparison over the native equipment state and owned item catalog.
function newenArmaUso(item,look){
 if(!fichaArmaItem(item))return null;
 const gear=BIOBIO_GEAR[item.id], inicial=equipoInicialFicha(look.id), tag=fichaArmaDatos(item,look);
 const level=dA.progress().level, required=Number.isFinite(Number(gear?.minLevel))?Math.max(0,Number(gear.minLevel)):0;
 const kind=gear?.slot==="weapon"?"weapon":inicial?.id===item.id?"starter":"";
 const limit=newenCompararLimitacion(item,look);
 if(tag.equipped)return {kind,status:"Equipada",detail:"La llevas en la mano.",tone:"equipped",can:false,required};
 if(limit)return {kind,status:required>level?"Falta nivel":limit.startsWith("No compatible")?"Otra clase":"Solo colección",detail:limit,tone:"locked",can:false,required};
 if(kind==="starter"&&(dA.inicialLeer()?.hero!==look.id||dA.inicialLeer()?.id!==item.id))
  return {kind,status:"Solo colección",detail:"No es el arma inicial activa de esta partida.",tone:"locked",can:false,required};
 if(kind)return {kind,status:"Puedes equiparla",detail:required?"Nivel "+required+" cumplido.":"Disponible para tu personaje.",tone:"ready",can:true,required};
 const starterAjena=equipoInicialFicha(item.hero)?.id===item.id;
 return {kind,status:starterAjena?"Otra clase":/^pirate-(saber|hook|salt-dagger)$/.test(item.id)?"Apariencia":"Solo colección",
    detail:starterAjena?"Arma inicial de otro personaje.":/^pirate-(saber|hook|salt-dagger)$/.test(item.id)?"Se cambia desde el vestuario pirata.":"No tiene una forma de equiparse en esta versión.",tone:"locked",can:false,required};
}
function newenArmaBase(look,items){
 const equipped=items.find(x=>fichaArmaDatos(x,look).equipped), [name,on]=inventoryWorn(look).Weapon;
 return {item:equipped, name:equipped?newenArmaNombreVisible(equipped):on?name:"Sin arma", on};
}
function newenArmaFichaComparar(item,items,look,info){
 const base=newenArmaBase(look,items), same=base.item?.id===item.id;
 const row=kt("section","arsenalComparativo");
 row.setAttribute("aria-label","Comparación de arma");
 const side=(item,label,title,extra)=>{
  const box=kt("div","arsenalLado"),art=item?newenArmaDibujo(item):null,detail=kt("div","arsenalLadoTxt");
  if(art)box.append(art);
  else{const ico=kt("span","arsenalFunda");ico.append(gd("menu:espada"));box.append(ico);}
  detail.append(kt("small",null,label),kt("strong",null,title),kt("span",null,extra));
  if(item){const rareza=newenCompararRareza(item);if(rareza)detail.append(newenCompararEtiqueta(rareza));}
  box.append(detail);return box;
 };
 const current=base.item?fichaArmaDatos(base.item,look):null,target=fichaArmaDatos(item,look);
 row.append(side(base.item,"En mano",base.name,current?.family||(base.on?"Arma activa":"Ranura libre")));
 if(!same)row.append(side(item,"En revisión",newenArmaNombreVisible(item),target.family));
 const tip=kt("p","arsenalCompararAviso");
 if(same)tip.textContent="Ya es tu arma activa.";
 else tip.append(kt("strong",null,info.status+" · "),document.createTextNode(info.detail));
 tip.dataset.tone=info.tone;row.append(tip);
 if(!same&&base.on){
  const stat=kt("p","arsenalCompararDanio","Daño no comparable todavía: falta medir ambas contra el mismo objetivo.");
  row.append(stat);
 }
 return row;
}
function newenArmaResumen(loot,look){
 const box=kt("div","arsenalAhora");
 box.setAttribute("role","group");box.setAttribute("aria-label","Arma en mano");
 const base=newenArmaBase(look,loot),pic=base.item&&newenArmaDibujo(base.item);
 if(pic)box.append(pic);
 else{const slot=kt("span","arsenalFunda");slot.append(gd("menu:espada"));box.append(slot);}
 const text=kt("div");text.append(kt("small",null,base.on?"ARMA EQUIPADA":"RANURA DE ARMA"),kt("strong",null,base.name));
 if(base.item){const grade=newenCompararRareza(base.item);if(grade)text.append(newenCompararEtiqueta(grade));}
 box.append(text);return box;
}
let newenArmaCambiando=false;
async function newenArmaConfirmar(item){
 if(newenArmaCambiando||!item||!bioOwns(item.id)||it||_i||eA)return false;
 const look=Pt(),info=newenArmaUso(item,look);
 if(!info?.can)return false;
 newenArmaCambiando=true;
 try{
  if(info.kind==="weapon")return await bioToggle(item.id);
  if(info.kind!=="starter")return false;
  // Same class weapon path used by the native menu: no loot changes or data cloning.
  bioClear("weapon");bioEnable("weapon");equipoInicialGuardar();bioSync();
  return equipoInicialActivo(look.id)?.id===item.id;
 }finally{newenArmaCambiando=false;}
}

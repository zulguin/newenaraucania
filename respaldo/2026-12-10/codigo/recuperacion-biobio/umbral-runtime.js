const bioMap="umbral-biobio",bioStart="umbral-llegada",bioExit="umbral-salida";
const bioDoors={colonos:"umbral-entrada-colonos",originarios:"umbral-entrada-originarios"};
const bioDef={
 originarios:[
  ["Vigía de la empalizada","ladron","tajo"],["Artillera de la Ribera","guard","lava"],["Maestre del Tambor","ladron","embestida"],
  ["Ballestera del Vado","guard","viento"],["Guardián de la Atalaya","ladron","tierra"],["Teniente de la Aljibe","guard","hielo"],
  ["Custodia del Estándar","guard","sombra"],["Comandante del Paso","ladron","embestida"],["Capitán de la Ribera","guard","tajo"]
 ],
 colonos:[
  ["Centinela del Paso","indio","tajo"],["Arquera de la Bruma","guerrera_mapuche","viento"],["Guardián del Pehuén","indio","raices"],
  ["Vigía del Río","guerrera_mapuche","agua"],["Custodia de la Roca","inca","tierra"],["Guerrera de la Ribera","guerrera_mapuche","tajo"],
  ["Guardián del Bosque","indio","embestida"],["Portador del Estandarte","inca","sombra"],["Defensor del Vado","indio","tierra"]
 ]
};
let bioRound=null,bioRun=null,bioRoster=[],bioAllows=false,bioSerial=0,bioReturnNode=null;
const bioId=(side,i)=>"umbral-"+side+"-"+i;
const bioClock=()=>Date.now();
function bioExtend(worlds){
 const frontier=worlds.get("frontier");
 for(const [side,from,x,y] of [["colonos","vigilia-colonos",1335,1660],["originarios","vigilia-originarios",1495,905]]){
  const door=bioDoors[side];
  ia(frontier,{id:door,x,y,label:"Vado del Biobío · Portal del Umbral",kind:"portal",bioSide:side},from);
  po(frontier,"camino-"+door,"Vigilia · Umbral del Biobío",[
   {node:from,text:"Completa las cuatro oleadas y vence al comandante."},
   {node:door,text:"Tras la victoria, sigue el desvío hasta el portal del vado."}
  ]);
 }
 worlds.set(bioMap,{key:bioMap,world:3,mode:"dungeon",variant:bioMap,title:"Umbral del Biobío",nodes:[{id:bioStart,x:110,y:266,kind:"junction",label:"Entrada del Umbral"},{id:bioExit,x:55,y:266,kind:"portal",label:"Regreso al vado"}],edges:[wi(bioExit,bioStart)],chains:[{id:"umbral-biobio-ruta",label:"El asedio del Biobío",steps:[{node:bioExit,text:"Regresa al vado."}]}]});
}
function bioHero(){const hero=Pt().id;return {id:hero,account:"preview-local",side:NS()};}
function bioWon(side){
 if(side!=="colonos"&&side!=="originarios")return;
 const at=bioClock();
 // Local rehearsal only; an active victory is never renewed by replay.
 if(!bioRound||at>=bioRound.wonAt+HOUR)bioRound={id:"vigilia-local-"+(++bioSerial),side,wonAt:at};
}
function bioEnter(door){
 if(JA!=="frontier"||Qt||re)return Pe("Termina la defensa y desmonta antes de cruzar.");
 const hero=bioHero(),now=bioClock(),allowed=access(bioRound,hero,now);
 if(!allowed||door!==bioDoors[hero.side])return Pe("El Umbral se abre una hora para el bando vencedor de la Vigilia.");
 const map=Gi.get(bioMap);
 const [start,exit]=[{id:bioStart,x:110,y:266,kind:"junction",label:"Entrada del Umbral"},{id:bioExit,x:55,y:266,kind:"portal",label:"Regreso al vado"}];
 bioRoster=bioDef[hero.side].map(([label,art,profile],i)=>({
  id:bioId(hero.side,i),label,profile,art,step:i,
  x:250+i*151,y:[265,216,246,303,280,226,240,296,260][i],kind:"hunt",boss:true,caption:label
 }));
 map.nodes=[exit,start,...bioRoster];
 map.edges=map.nodes.slice(1).map((b,i)=>wi(map.nodes[i].id,b.id,"trail"));
 map.chains=[{id:"umbral-biobio-ruta",label:"El asedio del Biobío",steps:[...bioRoster.map(b=>({node:b.id,text:"Vence a "+b.label+" para abrir el siguiente paso."})),{node:exit.id,text:"Regresa por el portal al vado."}]}];
 for(const [key] of Object.entries(VE))if(key.startsWith(bioMap+"/"))delete VE[key];
 for(const foe of bioRoster){
  const art=we[foe.art];
  VE[bioMap+"/"+foe.id]=[art.asset,art.cols,art.rows,art.foot,hero.side==="colonos"?0xa8c788:0xf1c780];
 }
 bioRun=allowed;bioReturnNode=door;wg.delete(bioMap);
 No(W.x,W.z,0xefc56f,3.2);bioAllows=true;
 try{yS=co(bioMap,"umbral-biobio-ruta",bioStart);}finally{bioAllows=false;}
 return true;
}
function bioLoot(actor){
 if(!bioRun||JA!==bioMap||actor.bioStep==null)return false;
 const side=bioRun.side,bosses=bioRoster.map(b=>b.id),items=bosses.map((_,i)=>BIOBIO_GEAR["umbral-mitico-"+side+"-"+i]);
 const result=recordDefeat(bioRun,bioHero(),actor.n.id,bioClock(),{bosses,items});
 if(!result)return false;
 bioRun=result.run;Ke=bioRun.next;
 for(const foe of Jt)if(foe.bioStep!=null)foe.eligible=bioRun.next===foe.bioStep;
 const rewards=result.loot.map(r=>{
  const item=BIOBIO_GEAR[r.item];
  if(!item)return {id:r.item,name:r.side==="originarios"?"Puma del Vado · prueba":"Corcel del Biobío · prueba",kind:"montura",bound:true};
  return {id:item.id,name:item.name,kind:{weapon:"arma",armor:"armadura",back:"espalda"}[item.slot],faction:item.faction,bound:true};
 });
 const awarded=dA.award(rewards);
 Ya(awarded);Xi();No(actor.sp.position.x,actor.sp.position.z,0xffdba6,2.5);
 return Pe((bioRun.next===9?"Umbral superado. Regresa al vado. ":"Victoria. ")+rewards.map(i=>i.name).join(" · "));
}

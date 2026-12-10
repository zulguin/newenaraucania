// Arena cosmetics. Local practice wallet; never trusts peer snapshots for awards.
const arenaPremios=(()=>{
 const key="newen:arena:practica-premios:v1", ids=/^[a-zA-Z0-9_:-]{1,80}$/;
 const items=[
  {id:"arena-puma",kind:"mount",name:"Puma Espectral",base:"biobio-puma",price:3000,tone:[94,234,211],trim:"#72f7d7"},
  {id:"arena-dragon",kind:"mount",name:"Dragón Espectral",base:"n257Dragon",price:3000,tone:[93,205,245],trim:"#7ee0ff"},
  {id:"arena-caballo",kind:"mount",name:"Caballo Fantasma",base:"biobio-corcel",price:3000,tone:[165,210,250],trim:"#d6f0ff"},
  {id:"arena-latigo-verde",kind:"dye",name:"Látigos de Lava · Verde espectral",match:/^cerbero-latigo-[1-4]$/,price:500,tone:[95,238,184],trim:"#95ffd8"},
  {id:"arena-castillo-violeta",kind:"dye",name:"Armas del Castillo · Violeta de arena",match:/^castillo-.+-arma$/,price:500,tone:[208,146,248],trim:"#dbb8ff"},
  {id:"arena-subsuelo-azul",kind:"dye",name:"Armas del Subsuelo · Azul fantasma",topo:true,price:500,tone:[127,196,255],trim:"#b2dcff"}
 ];
 const by=id=>items.find(x=>x.id===id);
 const factor=n=>n>=11?8:n>=6?3:n>=4?2:1;
 const empty=()=>({balance:0,streak:0,wonCpu:0,owned:[],recent:[],dye:""});
 const bounded=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
 function load(store){
  try{
   const raw=JSON.parse(store.getItem(key)||"null");if(!raw)return empty();
   const list=(a,fn,n)=>Array.isArray(a)?[...new Set(a.filter(fn))].slice(-n):[];
   const owned=list(raw.owned,x=>!!by(x),items.length);
   return {balance:bounded(raw.balance),streak:bounded(raw.streak),wonCpu:bounded(raw.wonCpu),owned,
    recent:list(raw.recent,x=>typeof x==="string"&&ids.test(x),256),dye:owned.includes(raw.dye)&&by(raw.dye).kind==="dye"?raw.dye:""};
  }catch{return empty();}
 }
 function save(store,next){try{store.setItem(key,JSON.stringify(next));return true;}catch{return false;}}
 function settle(store,{id,outcome,source,verified=false}){
  const cur=load(store);
  if(typeof id!=="string"||!ids.test(id)||cur.recent.includes(id)||!["win","loss","draw"].includes(outcome))return null;
  if(source!=="cpu"&&(source!=="pvp"||verified!==true))return null;
  const next={...cur,recent:[...cur.recent,id].slice(-256)};
  const win=outcome==="win";let amount=0;
  if(source==="cpu"){if(win){next.wonCpu++;amount=3;}}
  else {next.streak=win?cur.streak+1:0;if(win)amount=10*factor(next.streak);}
  next.balance=Math.min(Number.MAX_SAFE_INTEGER,next.balance+amount);
  return save(store,next)?{next,amount,factor:source==="pvp"?factor(next.streak):1}:null;
 }
 function redeem(store,id){
  const row=by(id),cur=load(store);
  if(!row||cur.owned.includes(id)||cur.balance<row.price)return false;
  return save(store,{...cur,balance:cur.balance-row.price,owned:[...cur.owned,id]});
 }
 function equipDye(store,id){
  const cur=load(store);
  if(id&&(!cur.owned.includes(id)||by(id)?.kind!=="dye"))return false;
  return save(store,{...cur,dye:cur.dye===id?"":id});
 }
 return {items,by,factor,load,settle,redeem,equipDye};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=arenaPremios;

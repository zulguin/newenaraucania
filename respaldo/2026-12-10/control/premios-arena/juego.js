function arenaPrizeOwned(id){return arenaPremios.load($i).owned.includes(id);}
const arenaPrizeImages=new Map();
function arenaPrizeTint(img,key,tone){
 if(arenaPrizeImages.has(key))return arenaPrizeImages.get(key);
 const c=document.createElement("canvas");c.width=img.naturalWidth||img.videoWidth||img.width;c.height=img.naturalHeight||img.videoHeight||img.height;
 const p=c.getContext("2d",{willReadFrequently:true});p.drawImage(img,0,0);
 const src=p.getImageData(0,0,c.width,c.height),a=src.data;
 for(let i=0;i<a.length;i+=4){
  if(!a[i+3])continue;
  const l=(a[i]*.23+a[i+1]*.55+a[i+2]*.22)/255,b=Math.max(0,l-.67)*.8;
  for(let k=0;k<3;k++)a[i+k]=Math.round(Math.min(255,tone[k]*(.23+l*.85)+b*255));
 }
 p.putImageData(src,0,0);arenaPrizeImages.set(key,c);return c;
}
function arenaPrizeTintMount(tex,m){
 const row=arenaPremios.by(m.id);if(row?.kind!=="mount")return tex;
 const original=tex.image,ink=arenaPrizeTint(original,row.id,row.tone);
 if(!ink.dataset.spectral){arenaSpectralCoat(ink,original,row,m);ink.dataset.spectral="true";}
 tex.image=ink;tex.needsUpdate=true;return tex;
}
function arenaPrizeFits(dye,row){return !!(row?.slot==="weapon"&&dye&&(dye.topo?row.topo:dye.match?.test(row.id)));}
function arenaPrizeWeapon(row,art){
 if(!art||row?.slot!=="weapon"||eA)return art;
 const dye=arenaPremios.by(arenaPremios.load($i).dye);
 if(!arenaPrizeFits(dye,row))return art;
 return {...art,id:art.id+"-"+dye.id,image:arenaPrizeTint(art.image,dye.id+":"+row.model,dye.tone)};
}
function arenaPrizeMounts(){
 for(const row of arenaPremios.items.filter(i=>i.kind==="mount")){
  const src=Fi.find(x=>x.id===row.base);if(!src)continue;
  Fi.push({...src,id:row.id,name:row.name,category:"Premios de arena",arenaBase:src.id,scaleGroup:undefined});
  if(Bd[src.id])Bd[row.id]=[...Bd[src.id]];
 }
}
function arenaPrizeRound(a){
 // Network practice is intentionally unranked until an authenticated server settles wins.
 if(!a||a.guest||a.config.onlinePractice)return a?.outcome==="win"?" · PvP sin tickets en esta prueba":"";
 const done=arenaPremios.settle($i,{id:a.config.roundId,source:"cpu",outcome:a.outcome});
 return done?.amount?" · +"+done.amount+" 🎫 · Saldo "+done.next.balance:"";
}
function arenaPrizePaint(){
 const s=arenaPremios.load($i),el=q("arenaPrizeList");
 q("arenaPrizeBalance").textContent=s.balance.toLocaleString("es-CL")+" 🎫";
 el.replaceChildren();
 for(const row of arenaPremios.items){
  const own=s.owned.includes(row.id),entry=document.createElement("div"),title=document.createElement("strong"),detail=document.createElement("small"),b=document.createElement("button");
  entry.className="arenaPrizeCard";entry.style.setProperty("--tinta",row.trim);
  title.textContent=row.name;
  detail.textContent=row.kind==="mount"?"Montura de arena":"Tinte de mazmorra · no cambia atributos";
  b.type="button";b.dataset.prize=row.id;
  if(own&&row.kind==="mount"){
   b.disabled=!!eA||pe.mode!=="foot";b.textContent="Seleccionar montura";
   b.onclick=async()=>{if(await oh(row.id))q("arenaPrizeNote").textContent="Seleccionaste "+row.name+". Se usa fuera de la arena.";};
  }else if(own){
   b.textContent=s.dye===row.id?"Quitar tinte":"Aplicar a mi arma";
   b.disabled=!!eA;
   b.onclick=()=>{const weapon=bioEquipped.weapon;if(!arenaPrizeFits(row,BIOBIO_GEAR[weapon])&&s.dye!==row.id){q("arenaPrizeNote").textContent="Equipa primero un arma de esa familia de mazmorra.";return;}
    if(arenaPremios.equipDye($i,row.id)){Wn="";arenaPrizePaint();q("arenaPrizeNote").textContent="Apariencia actualizada. El arma conserva sus atributos.";}}
  }else{
   b.textContent=row.price.toLocaleString("es-CL")+" 🎫 · Canjear";b.disabled=s.balance<row.price;
   b.onclick=()=>{if(arenaPremios.redeem($i,row.id)){rh();Cp?.refresh();arenaPrizePaint();q("arenaPrizeNote").textContent="Canjeaste "+row.name+".";}}
  }
  entry.append(title,detail,b);el.append(entry);
 }
}
function arenaPrizeOpen(){arenaPrizePaint();q("arenaPrizeNote").textContent="";q("arenaPrizePanel").showModal();}

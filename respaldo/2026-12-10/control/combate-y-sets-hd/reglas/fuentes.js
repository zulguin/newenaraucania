/* Stats del candidato local; mismos seis grados, sin tocar tablas de recompensas. */
const NewenOrigenEquipo=(()=>{
 const routes=["Forja del personaje","Mazmorra · PvE","Arena · PvP"];
 const factors=[.94,1,1.15],growth=[1,1.035,1.06,1.09,1.125,1.16];
 const shield=[[.010,.014,.018,.022,.026,.030],[.030,.039,.048,.057,.066,.075],[.040,.052,.064,.076,.088,.10]];
 const recharge=[[.005,.008,.011,.014,.017,.020],[.010,.014,.018,.022,.026,.030],[.015,.020,.025,.030,.035,.04]];
 const canonical={weapon:"damage",armor:"defense",back:"cooldown"};
 const route=model=>Math.max(0,Math.min(2,(parseInt(String(model).split("-").at(-1),10)||1)-1));
 function variant(model,g){
  if(!Number.isInteger(g)||g<0||g>5)return null;
  const i=route(model);
  return {source:routes[i],sourceId:["craft","pve","pvp"][i],damage:factors[i]*growth[g],defense:shield[i][g],cooldown:recharge[i][g]};
 }
 function mix(equipped,cat){
  const out={damage:1,defense:0,cooldown:0,pieces:{}};
  for(const [slot,key] of Object.entries(canonical)){
   const x=equipped?.[slot];if(!x)continue;
   const set=cat.find(s=>s.pieces.some(p=>p.slot===slot&&p.id===x.id));if(!set)continue;
   const row=variant(set.model,x.grade);if(!row)continue;
   out[key]=row[key];out.pieces[slot]=row.source;
  }
  return out;
 }
 return {routes:Object.freeze(routes),variant,mix};
})();
window.NewenOrigenEquipo=NewenOrigenEquipo;

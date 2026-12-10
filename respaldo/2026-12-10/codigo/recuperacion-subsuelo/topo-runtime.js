const topoZones=[
 ["raider","stone","stone","titan",50,"Cobre profundo"],
 ["fungus","lava","stone","lord",85,"Micelio mineral"],
 ["abyss_mole","crystal","lava","lord",95,"Obsidiana ígnea"],
 ["abyss_mole","crystal","crystal","king",100,"Cristal abisal"],
 ["diablillo","sello","sello","vitral",64,"Mineral de los Canteros"],
 ["diablillo","ceniza","sello","forjador",69,"Mineral de los Forjadores"]
];
const topoActors={
 raider:["Merodeador del Túnel",["topo-asalto"],6,0xe9bc75],
 fungus:["Brujo de Hongos",["topo-esporas","topo-asalto"],8,0xb4dc74],
 abyss_mole:["Rey Topo del Abismo",["topo-asalto","topo-falla"],9,0xbc89df],
 stone:["Gólem de Piedra",["topo-falla","topo-asalto"],12,0xdab48f],
 lava:["Gólem de Lava",["topo-brasas","topo-falla"],13,0xff8c42],
 crystal:["Vigía de Cristal",["topo-esquirlas","topo-resonancia"],12,0xbba2fe],
 titan:["Titán de Roca",["topo-falla","topo-asalto"],22,0xedc392],
 lord:["Señor de la Lava",["topo-brasas","topo-fisura"],25,0xff7939],
 king:["Rey de Cristal Abisal",["topo-esquirlas","topo-resonancia"],28,0xb493ef],
 diablillo:["Diablillo de las Galerías",["infernal-ardor","infernal-sello"],7,0xdb7774],
 sello:["Demonio Rompesellos",["infernal-sello","infernal-runa"],13,0xab87d6],
 ceniza:["Custodio de Ceniza",["infernal-ardor","infernal-runa"],14,0xec7944],
 vitral:["Demonio del Vitral Roto",["infernal-sello","infernal-runa"],24,0xa78bd8],
 forjador:["Forjador Infernal",["infernal-ardor","infernal-fisura","infernal-sello"],27,0xff8340]
};
const topoAlly={explorador:["explorer","Explorador Topo"],guardian:["guardian","Guardián de Galería"],chaman:["shaman","Chamán de Cristal"]};
const infernalModels={diablillo:"sombra",sello:"abismo",ceniza:"asmodeo",vitral:"abismo",forjador:"asmodeo",guide:"scout",guard:"guard",heal:"circe"};
const infernalAllies={explorador:["guide","Cantero del Refugio"],guardian:["guard","Guardia del Refugio"],chaman:["heal","Herbolaria del Refugio"]};
function topoModel(k){
 const src=infernalModels[k];
 if(src)return we[src];
 return {asset:"topo_"+k,cols:4,rows:6,foot:148,pose:[0,1,2,3,4,5],source:"subsoil1875"};
}
const topoRoles=i=>i>=4?infernalAllies:topoAlly;
const topoIndex=id=>/^subsoil-[0-5]$/.test(id)?+id.at(-1):-1;
const topoPositions={oeste:0,este:0,"mini-oeste":1,"mini-este":2,jefe:3};
const topoWinId=(i,id)=>"topo-"+i+"-"+id;
function topoSpec(map,id){
 const i=topoIndex(map),p=topoPositions[id];
 if(i<0||p===undefined)return null;
 const species=topoZones[i][p],a=topoActors[species];
 return {i,id,species,label:a[0],patterns:i===2&&species==="lord"?["topo-fisura","topo-brasas","topo-falla"]:a[1],
  life:a[2],color:a[3],boss:p===3,mini:p===1||p===2,gate:p===3?topoZones[i][4]:1,key:topoWinId(i,id)};
}
function topoConfigure(){
 const pat={
  "topo-asalto":di("lane","Carga por el túnel",0xebad73,6,.82,1.1,9,"earth"),
  "topo-esporas":di("disc","Nube de esporas",0xcfe681,6,2.15,1.35,10,"earth"),
  "topo-falla":di("disc","Derrumbe de roca",0xf0b888,6,2.8,1.25,15,"earth"),
  "topo-brasas":di("fan","Abanico de brasas",0xff7b3d,6.8,.59,1.1,15,"lava"),
  "topo-fisura":di("lane","Río de magma",0xffa63d,7.2,1.18,1.28,16,"lava"),
  "topo-esquirlas":di("lane","Ráfaga de esquirlas",0xb3d3ff,7.7,.86,1.05,14,"arcana"),
  "topo-resonancia":di("disc","Resonancia del cristal",0xc798ff,6.2,2.3,1.28,14,"arcana"),
  "infernal-sello":di("fan","Sello demoníaco",0xbb89e5,6.0,.68,1.10,12,"arcana"),
  "infernal-runa":di("disc","Estallido del vitral",0xba9ae8,6.4,2.5,1.32,14,"arcana"),
  "infernal-ardor":di("fan","Llamarada infernal",0xff6c36,6.4,.56,1.13,13,"lava"),
  "infernal-fisura":di("lane","Grieta de la forja",0xffa33c,7.4,.94,1.24,16,"lava")
 };
 Object.assign(Br,pat);
}
function topoExtend(maps){
 for(let i=0;i<topoZones.length;i++){
  const m=maps.get("subsoil-"+i);
  if(i>=4)for(const chain of m.chains??[])for(const step of chain.steps??[]){
   if(typeof step.text==="string")step.text=step.text.replace(/Explorador Topo/g,"Cantero del Refugio")
    .replace(/jefe de la cámara/g,"demonio de la cámara").replace(/criatura de la patrulla/g,"demonio de la patrulla");
  }
  for(const node of m.nodes){
   const s=topoSpec(m.key,node.id);
   if(!s){if(i>=4&&topoRoles(i)[node.id])node.label=topoRoles(i)[node.id][1];continue;}
   if(i>=4){node.label=s.label+(node.id.endsWith("oeste")?" · Oeste":node.id.endsWith("este")?" · Este":"");}
   node.profile=s.patterns[0];
   if(s.boss){node.boss=true;node.caption="Nivel "+s.gate+" · cambia de ataque durante el combate";}
  }
 }
}
const topoAssets=i=>i<0?[]:[...new Set([...topoZones[i].slice(0,4),...Object.values(topoRoles(i)).map(x=>x[0])])].map(k=>topoModel(k).asset);
let topoNPC=[],topoMineAt=-1000,topoNotice="";
function topoBuildNPC(m){
 topoNPC=[];topoNotice="";
 if(topoIndex(JA)<0)return;
 for(const [id,[source,name]] of Object.entries(topoRoles(topoIndex(JA)))){
  const spec=topoModel(source),p=OR(id),art=m[spec.asset];if(!p||!art)continue;
  const tex=art.clone();tex.generateMipmaps=false;tex.minFilter=et;tex.needsUpdate=true;
  const sp=new Vt(new wt({map:tex,transparent:true,alphaTest:.12,toneMapped:false}));
  sp.center.set(.5,.06);sp.scale.set(1.72,1.72,1);
  sp.position.set(p.x,yA(p.x,p.z)+.04,p.z);sp.userData.disposable=tex;ht.add(sp);
  topoNPC.push({id,name,sp,spec});
 }
}
function topoTick(){
 for(const {sp,spec} of topoNPC){
  const side=W.x<sp.position.x?-1:1;
  Rs(sp.material.map,spec.cols,spec.rows,Math.floor(pA*3)%spec.cols,0,side);
 }
}
function topoGift(s){
 const base={id:s.key,name:s.label};
 const loot=s.boss?[
  {id:base.id+"-traje",name:"Traje de "+base.name,kind:"equipo",grade:4},
  {id:base.id+"-espalda",name:"Espalda de "+base.name,kind:"espalda",grade:4},
  {id:base.id+"-arma",name:"Arma de "+base.name,kind:"arma",grade:4},
  {id:base.id+"-reliquia",name:"Reliquia de "+base.name,kind:"material"}]:
 s.mini?[{id:base.id+"-trofeo",name:"Trofeo de "+base.name,kind:"equipo",grade:3}]:[];
 const prior=dA.hasWin(s.key),drops=prior?[]:dA.win({event:s.key,mode:"forest",loot});
 if(!prior){
  dA.topoOre(s.i,s.boss?18:s.mini?6:1);
  Ne+=s.boss?90:s.mini?30:8;dA.wallet(Ne,Xe);nr();
  dA.gainXP(s.boss?65:s.mini?24:3,s.key);
 }
 return Pe(drops.length?Ya(drops):prior?"Encuentro repetido · "+s.label:s.label+" vencido");
}
function topoDialog(role,i){
 const old=document.getElementById("topoDialog");if(old?.open)return true;old?.remove();
 const dialog=document.createElement("dialog");dialog.id="topoDialog";
 dialog.className="topoDialogue";dialog.style.cssText="width:min(370px,90vw);color:#eee2c2;background:#24272f;border:1px solid #9d8a79;border-radius:12px;padding:16px";
 const h=document.createElement("h2");h.textContent=topoRoles(i)[role][1];dialog.append(h);
 const text=document.createElement("p");dialog.append(text);
 const step=topoSpec(JA,"jefe"),label=topoZones[i][5];
 const update=()=>{const ore=dA.topoOre(i);
 text.textContent=role==="explorador"?"Las vetas de "+label+" están por el ramal oeste. Tienes "+ore+" minerales. Cambio 5 por 150 monedas.":
 role==="chaman"?(i>=4?"Mis remedios restauran toda tu vida. La curación cuesta 80 monedas.":"Los cristales restauran toda tu vida. La curación cuesta 80 monedas."):
 "La patrulla cambia en cada tramo. "+step.label+" te espera en la cámara (Nv. "+step.gate+"). Esquiva la señal antes del impacto. Las escaleras de regreso están junto al poblado.";
 };
 update();
 if(role!=="guardian"){
  const b=document.createElement("button");b.type="button";b.id="topoNPCAction";b.textContent=role==="chaman"?"Curar · 80 monedas":"Cambiar 5 minerales";
  b.onclick=()=>{
   if(topoIndex(JA)!==i)return;
   if(role==="explorador"){if(dA.topoOre(i)<5)return Pe("Te faltan minerales.");
    dA.topoOre(i,-5);Ne+=150;}
   else{if(fA>=100)return Pe("Ya tienes la vida completa.");
    if(Ne<80)return Pe("No tienes 80 monedas.");Ne-=80;fA=100;No(W.x,W.z,0xa2edcb,1.9);}
   dA.wallet(Ne,Xe);nr();update();Pe(role==="chaman"?"Vida restaurada":"Recibiste 150 monedas");
  };
  dialog.append(b);
 }
 const close=document.createElement("button");close.type="button";close.textContent="Volver";close.onclick=()=>dialog.close();dialog.append(close);
 dialog.addEventListener("close",()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();return true;
}
function topoInteract(){
 const i=topoIndex(JA),node=Zt?.id;if(i<0||!node)return null;
 if(Object.hasOwn(topoAlly,node))return topoDialog(node,i);
 if(node!=="mina")return null;
 if(pA<topoMineAt)return Pe("La veta aún se está reponiendo.");
 topoMineAt=pA+14;const ore=dA.topoOre(i,3);
 No(W.x,W.z,0xf2c292,1.55);return Pe("+3 "+topoZones[i][5]+" · Llevas "+ore);
}

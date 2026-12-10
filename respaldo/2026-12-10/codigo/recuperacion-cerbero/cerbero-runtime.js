// Jinete de Cérbero, restauración del encuentro clásico sobre el mapa 2.5D.
const cerbMaps=["subsoil-0","subsoil-1","subsoil-2","subsoil-3"];
const cerbGates=[50,85,95,100]; // Dos niveles clásicos superan el tope actual de 100.
const cerbPet={id:"cerberus",name:"Cérbero",kind:"mascota",stars:3,
 abilities:["Mordida triple","Aliento de fuego","Aura protectora"]};
const cerbBonus=[cerbPet,
 {id:"cerbero",name:"Cérbero",kind:"montura"},
 {id:"cerbero-alas",name:"Alas de Lava",kind:"espalda"},
 {id:"cerbero-aro",name:"Aro de Lava",kind:"espalda"}];
const cerbStages=cerbMaps.map((map,i)=>({map,i,id:"jinete-cerbero-"+(i+1),event:"cerbero-etapa-"+(i+1),
 level:cerbGates[i],hp:[14,19,24,29][i],combat:["lava","embestida","lava","lava"][i],
 prizes:[cerbBonus[i],{id:"cerbero-latigo-"+(i+1),name:"Látigo de Lava "+["I","II","III","Mítico"][i],kind:"arma",grade:i+1}]}));
const cerbGearAllowed=(r,id)=>r.slot==="back"||!/(?:^s_|^b_|^c_|^spanish_f|^french_f)/.test(id);
for(const step of cerbStages){
 const w=step.prizes[1];
 BIOBIO_GEAR[w.id]={...w,cerbero:true,slot:"weapon",model:"cerb-whip-"+(step.i+1)};
}
for(const [i,model] of [[2,"cerb-wings"],[3,"cerb-halo"]]){
 const r=cerbBonus[i];BIOBIO_GEAR[r.id]={...r,cerbero:true,slot:"back",model};
}
const cerbId=id=>cerbStages.find(x=>x.id===id);
let cerbReveal=new Set(),cerbFollower=null,cerbAttacking=false,cerbNext=0,cerbCast=0,cerbGuard=0;
function cerbExtend(worlds){
 for(const step of cerbStages){
  const m=worlds.get(step.map);
  if(!m||m.nodes.some(x=>x.id===step.id))throw Error("Falta subsuelo original de Cérbero");
  const p=m.nodes.filter(n=>n.kind!=="portal").sort((a,b)=>b.x-a.x)[0]??m.nodes.at(-1);
  ia(m,{id:step.id,label:"Rincón de ceniza",kind:"hunt",boss:true,profile:step.combat,caption:"Aliento infernal",
    x:p.x-115,y:p.y+95},"trail");
 }
}
function cerbEligible(stage,seen=true){
 return Lo().level>=stage.level && !dA.hasWin(stage.event) && (!stage.i||dA.hasWin(cerbStages[stage.i-1].event)) && (!seen||cerbReveal.has(stage.id));
}
function cerbEquipPet(on=null){
 if(!dA.unlocked(cerbPet.id))return false;
 const enabled=on??!cerbIsPetOn();
 try{$i?.setItem("newen-cerbero-companion",""+Number(enabled))}catch{}
 if(!enabled&&cerbFollower)cerbFollower.visible=false;
 if(!enabled){cerbCast=cerbGuard=0;}
 cerbPetButton();
 return true;
}
function cerbIsPetOn(){
 try{return dA.unlocked(cerbPet.id)&&$i?.getItem("newen-cerbero-companion")==="1"}catch{return false}
}
function cerbPetButton(){
 const panel=q("cerberoPetWardrobe"),button=q("cerberoPetToggle");if(!panel||!button)return;
 panel.hidden=!dA.unlocked(cerbPet.id);
 button.textContent=cerbIsPetOn()?"Guardar a Cérbero ★★★":"Invocar a Cérbero ★★★";
 button.onclick=()=>cerbEquipPet();
}
function cerbWin(actor){
 const s=actor.cerbRoad;
 if(!cerbEligible(s))return false;
 const drops=dA.win({event:s.event,mode:"forest",loot:s.prizes});
 cerbPetButton();
 return drops.length?Pe("Jinete de Cérbero vencido · "+Ya(drops)):false;
}
function cerbWorld(m){
 cerbReveal=new Set();
 if(cerbFollower){cerbFollower.material.map?.dispose();cerbFollower.material.dispose();cerbFollower.removeFromParent();cerbFollower=null;}
 const source=m.cerb_pet_art;
 if(!source)return;
 const tex=source.clone();tex.generateMipmaps=false;tex.minFilter=et;tex.needsUpdate=true;
 cerbFollower=new Vt(new wt({map:tex,transparent:true,alphaTest:.15,toneMapped:false}));
 cerbFollower.center.set(.5,.07);cerbFollower.scale.set(1.2,1.2,1);cerbFollower.visible=false;ht.add(cerbFollower);
 cerbPetButton();
}
function cerbTick(){
 for(const foe of Jt){
  const s=foe.cerbRoad;if(!s||!foe.hp||cerbReveal.has(s.id)||!cerbEligible(s,false))continue;
  if(Gs(W,foe.sp.position)>3.6)continue;
  cerbReveal.add(s.id);
  foe.n.label="Jinete de Cérbero";foe.eligible=true;
  No(foe.sp.position.x,foe.sp.position.z,0xff8039,2.4);
  Pe("¡Encontraste al Jinete de Cérbero!");
 }
 if(!cerbFollower)return;
 const on=cerbIsPetOn()&&!it&&!eA;
 cerbFollower.visible=on;if(!on)return;
 const moving=Math.hypot(qt.x||0,qt.z||0)>.08;
 const attacking=pA<cerbCast;
 const dx=(vt.face||1)*1.23,x=W.x-dx,z=W.z+.68;
 cerbFollower.position.set(x,yA(x,z)+.085,z);
 Rs(cerbFollower.material.map,4,6,Math.floor(pA*(attacking?12:5))%4,attacking?2:moving?1:0,vt.face||1);
}
function cerbSupport(enemy){
 if(cerbAttacking||it||eA||!cerbIsPetOn()||!enemy.hp||pA<cerbNext||Gs(W,enemy.sp.position)>3.3)return;
 cerbNext=pA+6;cerbCast=pA+.65;
 cerbGuard=pA+2;
 const triple=Math.floor(pA/6)%2===0;
 No(enemy.sp.position.x,enemy.sp.position.z,triple?0xe2ab78:0xff7941,triple?1.1:1.65);
 cerbAttacking=true;
 try{for(let i=0;i<(triple?3:1)&&enemy.hp;i++)if(!ZE(enemy,{quiet:true}))break;}finally{cerbAttacking=false;}
}

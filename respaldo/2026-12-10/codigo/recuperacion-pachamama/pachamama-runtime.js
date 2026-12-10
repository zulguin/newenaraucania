const pachaMap="pachamama",pachaDoor="altar-pachamama",pachaExit="salida-pachamama",pachaStart="entrada-pachamama";
const pachaFoes=[
 {id:"pacha-kuyen",label:"Küyen, la Luna Cómplice",shade:"best_pacha_kuyen",kind:"hielo",base:10,color:0xd7c6ff},
 {id:"pacha-epunamun",label:"Epunamun, Ser de la Guerra",shade:"best_pacha_epunamun",kind:"embestida",base:14,color:0xffb06c},
 {id:"pacha-inti",label:"Inti, Señor del Sol",shade:"best_pacha_inti",kind:"lava",base:19,color:0xffd46d}
];
const pachaTiers=[{min:60,name:"Normal",factor:1,gold:700,xp:2200},{min:80,name:"Difícil",factor:1.42,gold:1200,xp:4100},{min:100,name:"Élite",factor:1.95,gold:1800,xp:6200}];
let pachaRun=null,pachaPass=false,pachaDialog=null;
function pachaExtend(worlds){
 const ridge=worlds.get("cordillera");
 ia(ridge,{id:pachaDoor,label:"Altar de Pachamama",kind:"portal",x:3470,y:2385},"sombra");
 const positions=[282,450,638], foes=pachaFoes.map((boss,i)=>({
  id:boss.id,label:boss.label,kind:"hunt",boss:true,profile:boss.kind,x:positions[i],y:260
 }));
 const nodes=[
  {id:pachaExit,label:"Regresar a Cordillera",x:56,y:264,kind:"portal"},
  {id:pachaStart,label:"Entrada al recinto solar",x:112,y:264,kind:"junction"},...foes,
  {id:"pacha-key",label:"Llave solar",kind:"relic",x:798,y:226},
  {id:"pacha-prison",label:"Pachamama encadenada",kind:"npc",x:890,y:260}
 ];
 worlds.set(pachaMap,{key:pachaMap,world:2,mode:"dungeon",title:"Rescate de Pachamama",nodes,
  edges:nodes.slice(1).map((node,i)=>({a:nodes[i].id,b:node.id,kind:"trail"})),
  chains:[{id:"rescate-pachamama",label:"Romper el sello solar",steps:[
   ...foes.map((f,i)=>({node:f.id,text:["Despeja la primera cámara. Küyen protege el camino.","Cruza el pasillo y enfrenta al guardián de piedra.","Derrota a Inti y resiste su forma solar, Antu."][i]})),
   {node:"pacha-key",text:"Recoge la llave solar."},{node:"pacha-prison",text:"Libera a Pachamama para reclamar el premio."},
   {node:pachaExit,text:"Regresa por el portal a Cordillera."}
  ]}]
 });
}
function pachaChoose(){
 if(pachaDialog?.open)return true;
 if(Qt)return Pe("Desmonta antes de cruzar el altar.");
 if(NS()!=="originarios")return Pe("El acceso de la otra facción se desbloquea al terminar la historia.");
 const modal=document.createElement("dialog"); pachaDialog=modal;
 modal.id="pachaDifficulty";modal.setAttribute("aria-labelledby","pachaDifficultyTitle");
 modal.style.cssText="width:min(360px,90vw);color:#ead8a8;background:#222423;border:1px solid #bca779;border-radius:12px;padding:16px;z-index:100";
 const title=document.createElement("h2");title.id="pachaDifficultyTitle";title.textContent="Rescate de Pachamama";modal.append(title);
 const hint=document.createElement("p");hint.textContent="Adéntrate en el altar del Mundo 3.";modal.append(hint);
 for(const tier of pachaTiers){
  const b=document.createElement("button");b.type="button";b.dataset.level=String(tier.min);b.textContent=tier.name+" · Nv. "+tier.min;b.disabled=Lo().level<tier.min;b.style.margin="3px";
  b.onclick=()=>{if(Lo().level<tier.min||JA!=="cordillera"||Zt?.id!==pachaDoor)return;
   modal.close();wg.delete(pachaMap);pachaRun={tier,stage:0,antu:false};pachaPass=true;
   try{yS=co(pachaMap,"rescate-pachamama",pachaStart)}finally{pachaPass=false}
  };
  modal.append(b);
 }
 const exit=document.createElement("button");exit.type="button";exit.textContent="Volver";exit.onclick=()=>modal.close();modal.append(exit);
 modal.addEventListener("close",()=>{modal.remove();pachaDialog=null},{once:true});
 document.body.append(modal);modal.showModal();return true;
}
function pachaGuide(stage){
 pachaRun.stage=stage;for(const foe of Jt)if(foe.pacha!=null)foe.eligible=foe.pacha===stage;Ke=stage;Xi();
}
function pachaInteract(){
 const r=pachaRun;
 if(JA!==pachaMap||!r)return null;
 if(Zt?.id==="pacha-key"){
  if(r.stage<3)return Pe("Antu aún guarda la llave solar.");
  if(r.stage!==3)return Pe("Ya tienes la llave solar.");
  pachaGuide(4);return Pe("Llave solar obtenida. Libera a Pachamama.");
 }
 if(Zt?.id==="pacha-prison"){
  if(r.stage<4)return Pe("Necesitas la llave solar para romper las cadenas.");
  if(r.stage!==4)return Pe("Pachamama ya está a salvo. Vuelve por el portal.");
  pachaGuide(5);
  dA.gainXP(r.tier.xp);Ne+=r.tier.gold;dA.wallet(Ne,Xe);nr();
  Ya(dA.award([{id:"camahueto",name:"Camahueto",kind:"montura",slot:"mount"},{id:"titulo-pachamama",name:"Liberador de Pachamama",kind:"título"}]));
  No(W.x,W.z,0xffd46d,4);return Pe("¡Pachamama liberada! Camahueto y título de Liberador de Pachamama.");
 }
 return null;
}
function pachaHit(actor){
 if(JA!==pachaMap||!pachaRun||actor.n.id!=="pacha-inti"||actor.hp!==1||pachaRun.antu)return false;
 pachaRun.antu=true;ee(actor);actor.n.label="Antu, Forma Solar Suprema";actor.hp=Math.max(2,Math.round(actor.maxHp*.20));
 actor.n.profile="lava";actor.clock=0;actor.phase=false;actor.lastPlan=null;actor.turn=0;
 No(actor.sp.position.x,actor.sp.position.z,0xff9744,4);
 return Pe("¡Inti despierta como Antu!");
}
function pachaKill(actor){
 const i=pachaFoes.findIndex(f=>f.id===actor.n.id);
 if(JA!==pachaMap||!pachaRun||i<0)return null;
 if(pachaRun.stage===i)pachaGuide(i+1);
 return Pe(i===2?"Antu derrotado. Recoge la llave solar.":"Victoria · "+actor.n.label);
}

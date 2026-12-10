const roseMap="templo-rosa-alba", roseEntry="templo", roseExit="rosa-salida", roseAsk="rosa-victoria", rosePriest="rosa-elias", roseAltar="rosa-altar";
const roseChain="ruta-templo-rosa-alba";
const roseFoes=[
 ["rosa-atrio","Demonio del Atrio","tajo",10,0xffc27f,"Espada del Atrio"],
 ["rosa-cripta","Demonio de la Cripta","tierra",13,0xff9e75,"Maza de la Cripta"],
 ["rosa-vitrales","Demonio de los Vitrales","viento",12,0x9ce3ee,"Ballesta de los Vitrales"],
 ["rosa-coro","Demonio del Coro","sombra",14,0xdcb0ff,"Bastón del Coro"],
 [rosePriest,"Padre Elías · Poseído","lava",20,0xffc1b2,null]
];
let rosePass=false, roseRun=null, roseDecor=null;
function roseExtend(worlds){
 const eu=worlds.get("europe");
 const gate=eu.nodes.find(x=>x.id===roseEntry);
 if(!gate)throw Error("Falta la entrada original de la Rosa");
 gate.kind="portal";gate.label="Templo de la Rosa del Alba";delete gate.resolve;
 if(!eu.edges.some(e=>e.a===roseEntry||e.b===roseEntry))eu.edges.push({a:"rosa",b:roseEntry,kind:"temple"});
 for(const c of eu.chains)for(const st of c.steps)if(st.node===roseEntry)st.text="Desde el nivel 10, entra al Templo de la Rosa del Alba.";
 const foes=roseFoes.map(([id,label,profile],i)=>({id,label,profile,kind:"hunt",boss:true,x:286+i*180,y:235+(i%2)*30}));
 const nodes=[{id:roseExit,label:"Regreso a Europa",x:50,y:262,kind:"portal"},{id:roseAsk,label:"Princesa Victoria",x:112,y:262,kind:"npc"},...foes,
 {id:roseAltar,label:"Altar iluminado",x:1135,y:255,kind:"junction"}];
 worlds.set(roseMap,{key:roseMap,mode:"dungeon",world:4,title:"Templo de la Rosa del Alba",nodes,
  edges:nodes.slice(1).map((b,i)=>({a:nodes[i].id,b:b.id,kind:"trail"})),
  chains:[{id:roseChain,label:"La luz del Alba",steps:[
   {node:roseAsk,text:"Habla con Victoria y acepta ayudarla."},
   ...foes.map((x,i)=>({node:x.id,text:i===4?"Debilita al poseído para que Victoria pueda liberarlo.":"Rompe el sello de "+x.label+"."})),
   {node:roseAltar,text:"La capilla volvió a iluminarse."},
   {node:roseExit,text:"Regresa a Europa por el portal."}
  ]}]});
}
function roseSet(stage,mode){
 roseRun.stage=stage;roseRun.mode=mode;roseRun.at=pA;
 for(const f of Jt)if(f.roseIndex!=null){f.eligible=mode==="fight"&&f.roseIndex===stage;if(!f.eligible)ee(f);}
 Ke=stage<0?0:stage<5?stage+1:stage===5?7:6;Xi();
}
function roseEnter(){
 if(Lo().level<10)return Pe("El Templo de la Rosa del Alba requiere nivel 10."),false;
 if(NS()!=="colonos")return Pe("Esta entrada es de la campaña colona."),false;
 if(Qt)return Pe("Desmonta antes de entrar al templo."),false;
 wg.delete(roseMap);roseRun={stage:-1,mode:"ask",at:0};rosePass=true;
 try{yS=co(roseMap,roseChain,roseAsk)}finally{rosePass=false}
 return true;
}
function roseInteract(){
 if(JA!==roseMap||!roseRun||Zt?.id!==roseAsk)return null;
 if(roseRun.mode!=="ask")return Pe("Victoria: «Debilita al poseído y yo lo traeré de vuelta».");
 roseSet(0,"fight");return Pe("Victoria enciende su farol. Rompe los cuatro sellos de la capilla.");
}
function roseMakeDecor(m){
 const add=(name,id,scale,isAtlas=false)=>{
  const anchor=OR(id);if(!anchor)return null;
  const tex=m[name].clone();tex.generateMipmaps=false;tex.minFilter=et;tex.needsUpdate=true;
  if(isAtlas)Rs(tex,4,3,0,0,1);
  const sprite=new Vt(new wt({map:tex,transparent:true,alphaTest:.12,toneMapped:false}));
  sprite.userData.disposable=tex;sprite.center.set(.5,.04);
  sprite.scale.set(scale*(isAtlas?1:tex.image.width/tex.image.height),scale,1);
  sprite.position.set(anchor.x-.65,yA(anchor.x,anchor.z)+.05,anchor.z+.4);ht.add(sprite);
  return sprite;
 };
 roseDecor={bottle:add("rose_bottle",roseAsk,1.24),vicky:add("rose_vicky",roseAsk,1.25,true),priest:add("rose_padre",rosePriest,2.05)};
}
function roseTick(){
 if(JA!==roseMap||!roseRun||!roseDecor)return;
 const r=roseRun,at=pA-r.at;
 const {bottle,vicky,priest}=roseDecor;
 if(bottle)bottle.visible=r.mode==="ask";
 if(vicky){vicky.visible=r.mode!=="ask";const anchor=OR(r.stage>=4?rosePriest:roseAsk);
  if(anchor){const u=r.stage>=4?1:0;vicky.position.set(anchor.x-(u?1.55:.6),yA(anchor.x,anchor.z)+.04,anchor.z+.68);}
  if(r.mode==="purify")Rs(vicky.material.map,4,3,Math.floor(at*7)%4,2,1);
  else Rs(vicky.material.map,4,3,Math.floor(pA*2.1)%4,r.stage===5?0:1,1);
 }
 if(priest)priest.visible=r.mode==="intro"||r.mode==="free";
 if(r.mode==="intro"&&at>=1.5){const o=OR(rosePriest);No(o.x,o.z,0xd985ff,3.8);roseSet(4,"fight");Pe("Padre Elías se transforma. Debilítalo al 5% para que Victoria lo purifique.");}
 if(r.mode==="purify"&&at>=1.75){
  const o=OR(rosePriest), actor=Jt.find(x=>x.roseIndex===4);
  actor.hp=0;actor.down=-100;_e.add(actor.n.id);
  roseSet(5,"free");ht.traverse(x=>{if(x.isLight&&x.color?.setHex)x.color.setHex(0xffe4bb)});
  No(o.x,o.z,0xffffc4,4.5);
  const reward={id:"rosa-reconocimiento-real",name:"Reconocimiento Real",kind:"título"};
  if(!dA.unlocked(reward.id))Ya(dA.award([reward]));
  Pe("Victoria purificó al Padre Elías. ¡Capilla liberada!");
 }
}
function roseBeforeHit(actor){
 if(actor.roseIndex!==4||roseRun?.mode!=="fight"||actor.hp>Math.floor(actor.maxHp*.05)+1)return false;
 actor.hp=Math.ceil(actor.maxHp*.05);ee(actor);
 const o=OR(rosePriest);No(o.x,o.z,0xfff1b3,4.7);roseSet(4,"purify");
 Pe("Victoria · Luz de la Purificación");return true;
}
function roseWin(actor){
 const idx=actor.roseIndex, name=roseFoes[idx][4];
 if(roseRun?.stage!==idx||roseRun.mode!=="fight"||!name)return false;
 const id=actor.n.id+"-arma";
 if(!dA.unlocked(id))Ya(dA.award([{id,name,kind:"arma"}]));
 roseSet(idx+1,idx===3?"intro":"fight");
 return Pe(idx===3?"Padre Elías: «Rompiste los cuatro sellos. Pero todavía me oye…»":"Sello roto · "+name);
}

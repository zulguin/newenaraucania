const castleMap="castillo-corona",castleEntry="porton-castillo",castleExit="castillo-salida",castleStart="castillo-rey",castleFinish="castillo-victoria";
const castleChain="ruta-castillo-corona";
const castleTiers={
 normal:{min:60,hp:1,title:"Defensor de la Corona",grade:2},
 dificil:{min:80,hp:1.65,title:"Corona Inquebrantable",grade:3},
 infierno:{min:100,hp:2.25,title:"Victoria del Castillo",grade:4}
};
const castleRoster=[
 ["alarico","Alarico del Bastión","tajo","Corte de la alabarda","Alabarda del Bastión",0xdcc0a0,390],
 ["azrak","Azrak del Velo","embestida","Filo de la Penumbra","Cimitarra del Velo",0xa8cddd,390],
 ["wulfar","Wulfar Tormenta Roja","tierra","Furia del Coloso","Hacha de la Tormenta",0xffae78,388],
 ["gwydion","Galdren del Bosque","hielo","Círculo Arcano","Espada del Bosque",0xb1e6df,375],
 ["urien","Urdan del Trueno","viento","Truenos Gemelos","Espada del Trueno",0xc6d3ff,403],
 ["jacques","Jarek del Sello Carmesí","tajo","Contraataque del Sello","Escudo del Sello",0xff9994,403],
 ["heinrich","Hendrik Rompedragones","embestida","Estocada del Cazador","Alabarda Rompedragones",0xb8ecac,403],
 ["naotora","Nayara del Hierro Negro","tierra","Martillo de la Tierra","Martillo del Hierro",0xffb999,385],
 ["solcorona","Aldar de la Corona Rota","lava","Juicio de la Corona","Espada de la Corona Rota",0xffd77b,377]
].map(([key,label,profile,caption,loot,color,foot],step)=>({id:"castillo-"+key,asset:"castle_"+key,label,profile,caption,loot,color,foot:foot-5,step}));
let castlePass=false,castleRun=null,castleDialog=null,castleActors=null;
function castleExtend(worlds){
 const marca=worlds.get("marcha");
 ia(marca,{id:castleEntry,label:"Portón del Castillo de la Corona",kind:"portal",x:3300,y:1120},"field");
 const rooms=castleRoster.map((f,i)=>({id:f.id,label:f.label,kind:"hunt",boss:true,profile:f.profile,caption:f.caption,x:250+i*153,y:235+(i%2)*37}));
 const nodes=[{id:castleExit,label:"Regreso a La Marca",kind:"portal",x:47,y:260},{id:castleStart,label:"Rey de España",kind:"npc",x:106,y:260},...rooms,
 {id:castleFinish,label:"Princesa Victoria",kind:"npc",x:1600,y:263}];
 worlds.set(castleMap,{key:castleMap,mode:"dungeon",world:5,title:"Invasión al Castillo de la Corona",nodes,
  edges:nodes.slice(1).map((x,i)=>({a:nodes[i].id,b:x.id,kind:"trail"})),
  chains:[{id:castleChain,label:"Recupera el bastión de la Corona",steps:[
   {node:castleStart,text:"El Rey y la Reina protegen el acceso."},
   ...rooms.map(n=>({node:n.id,text:"Vence a "+n.label+" · "+n.caption+"."})),
   {node:castleFinish,text:"Acércate a Victoria para sellar la victoria."},{node:castleExit,text:"Regresa por el portón a La Marca."}
  ]}]});
}
function castleChoose(){
 if(castleDialog?.open)return true;
 if(NS()!=="colonos")return Pe("Este asedio pertenece a la campaña colona."),false;
 if(Qt)return Pe("Desmonta para entrar al castillo."),false;
 const modal=document.createElement("dialog");castleDialog=modal;
 modal.id="castleDifficulty";modal.setAttribute("aria-labelledby","castleDifficultyTitle");
 modal.style.cssText="width:min(380px,90vw);color:#ead8a8;background:#252025;border:1px solid #c7a669;border-radius:12px;padding:16px;z-index:100";
 const title=document.createElement("h2");title.id="castleDifficultyTitle";title.textContent="Invasión al Castillo";modal.append(title);
 for(const [id,tier] of Object.entries(castleTiers)){
  const button=document.createElement("button");
  button.dataset.diff=id;button.type="button";button.textContent=id[0].toUpperCase()+id.slice(1)+" · Nv. "+tier.min;
  button.disabled=Lo().level<tier.min;button.style.margin="4px";
  button.onclick=()=>{if(JA!=="marcha"||Zt?.id!==castleEntry||Lo().level<tier.min||NS()!=="colonos"||Qt)return;
   modal.close();wg.delete(castleMap);castleRun={tier,id,stage:0,claimed:false,owner:Pt().id};castlePass=true;
   try{yS=co(castleMap,castleChain,castleStart)}finally{castlePass=false}
  };
  modal.append(button);
 }
 const quit=document.createElement("button");quit.type="button";quit.textContent="Volver";quit.onclick=()=>modal.close();modal.append(quit);
 modal.addEventListener("close",()=>{modal.remove();castleDialog=null},{once:true});
 document.body.append(modal);modal.showModal();return true;
}
function castleGuide(){
 for(const f of Jt)if(f.castleIndex!=null){f.eligible=f.castleIndex===castleRun.stage&&castleRun.owner===Pt().id;if(!f.eligible)ee(f);}
 Ke=Math.min(11,castleRun.claimed?11:castleRun.stage+1);Xi();
}
function castleWin(actor){
 const r=castleRun,i=actor.castleIndex;if(!r||r.stage!==i||r.owner!==Pt().id)return false;
 const f=castleRoster[i],prefix="castillo-"+r.id+"-"+i;
 const found=dA.award([{id:prefix+"-arma",name:f.loot,kind:"arma",grade:r.tier.grade},
  {id:prefix+"-equipo",name:"Vestimenta de "+f.label,kind:"equipo",grade:r.tier.grade}]);
 if(found.length)Ya(found);
 r.stage++;castleGuide();return Pe(r.stage===9?"Victoria: «Gracias por devolver la paz al Castillo. Ven al trono».":"Bastión recuperado · "+f.label);
}
function castleInteract(){
 const r=castleRun;if(JA!==castleMap||!r)return null;
 if(Zt?.id===castleStart)return Pe("Recupera las nueve salas. La Reina protegerá tu entrada.");
 if(Zt?.id!==castleFinish)return null;
 if(r.stage!==9)return Pe("Victoria esperará hasta que liberes las nueve salas.");
 if(r.claimed||r.owner!==Pt().id)return Pe("El castillo ya está en paz.");
 const rewards=[{id:"castillo-titulo-"+r.id,name:r.tier.title,kind:"título"}];
 if(r.id==="infierno")rewards.push({id:"n267RoyalHorse",name:"Corcel de la Corona",kind:"montura"});
 r.claimed=true;const gains=dA.award(rewards);if(gains.length)Ya(gains);dA.castleBless();
 const u=OR(castleFinish);No(u.x,u.z,0xffe5a3,3.2);castleGuide();
 return Pe("Victoria otorga su bendición: +20% de experiencia durante una hora.");
}
function castleDecor(m){
 const add=(k,node,x,scale,atlas)=>{
  const a=OR(node), tex=m[k].clone();
  tex.generateMipmaps=false;tex.minFilter=et;tex.needsUpdate=true;if(atlas)Rs(tex,4,3,0,0,1);
  const u=new Vt(new wt({map:tex,transparent:true,alphaTest:.13,toneMapped:false}));u.userData.disposable=tex;u.center.set(.5,.04);
  u.scale.set(scale*(atlas?1:tex.image.width/tex.image.height),scale,1);
  u.position.set(a.x+x,yA(a.x+x,a.z+1)+.05,a.z+1);ht.add(u);return u;
 };
 castleActors={king:add("castle_rey",castleStart,-1.0,2.1,false),queen:add("castle_reina",castleStart,1.5,2.02,false),
  child:add("rose_vicky",castleFinish,-.35,1.22,true),nextHeal:5};
}
function castleTick(){
 if(JA!==castleMap||!castleRun||!castleActors)return;
 castleActors.child.visible=castleRun.stage===9;
 if(castleActors.child.visible)Rs(castleActors.child.material.map,4,3,Math.floor(pA*3)%4,castleRun.claimed?2:0,1);
 if(castleRun.stage<9&&fA>0&&fA<100&&pA>=castleActors.nextHeal){
  castleActors.nextHeal=pA+5;fA=Math.min(100,fA+5);No(W.x,W.z,0xd0eabd,1.8);
 }
}

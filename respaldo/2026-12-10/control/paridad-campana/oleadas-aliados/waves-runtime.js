const waveDifficulty={normal:{name:"Normal",min:20,hp:1,damage:1},hard:{name:"Difícil",min:60,hp:2.2,damage:1.8},inferno:{name:"Infierno",min:90,hp:4.2,damage:2.7}};
let waveRun=null,waveDialog=null,wavePass=false,waveAllies=[];
const wavePacks={
 infernal_warrior:["zorro","Sabueso de brasas","mordida",0xff8d52],
 infernal_maiden:["zorro","Sabueso de ceniza","salto",0xd99774],
 abyss_knight:["jabali","Bestia ósea","embestida",0xffd4a1],
 infernal_lord:["jabali","Bruto del magma","embestida",0xff652e],
 purple_elite:["puma","Acechador púrpura","salto",0xbc80fd],
 dark_warrior:["zorro","Sabueso umbrío","mordida",0x9a83d8],
 purple_dragon:["puma","Garra del eclipse","embestida",0xa879eb],
 abyss_king:["zorro","Espectro abisal","salto",0x8f9cff],
 elite_maiden:["puma","Custodio de la Valquiria","salto",0xb98af5],
 crimson_maiden:["zorro","Sabueso carmesí","mordida",0xf08080]
};
const waveGuardSpecs=[
 {from:"best_guerrera_mapuche",cols:8,rows:6,foot:145,pose:[0,1,2],name:"Guardia de la galería"},
 {from:"best_indio",cols:8,rows:6,foot:145,pose:[0,1,2],name:"Soldado de la expedición"}
];
function waveBuildAllies(textures){
 waveAllies=[];
 if(!waveRun||waveRun.dest!==JA)return;
 for(const [idx,spec] of waveGuardSpecs.entries()){
  const src=textures[spec.from],anchor=OR("llegada");if(!src||!anchor)continue;
  const tex=src.clone();tex.generateMipmaps=false;tex.minFilter=et;tex.needsUpdate=true;
  const sp=new Vt(new wt({map:tex,transparent:true,alphaTest:.12,toneMapped:false,color:0xe2ffef}));
  sp.center.set(.5,Math.max(.025,1-spec.foot/(src.image.height/spec.rows)));
  const h=idx===0?2.65:2.85;sp.scale.set(h*(src.image.width/spec.cols)/(src.image.height/spec.rows),h,1);
  sp.position.set(anchor.x+idx*2.7-1.35,yA(anchor.x,anchor.z),anchor.z+1.5);
  ht.add(sp);sp.userData.disposable=tex;
  const tag=Pg(idx===0?"Guardia aliado":"Soldado aliado",0x93ebce,2.65);ht.add(tag);
  waveAllies.push({spec,sp,tag,h,hp:8,attackAt:0,hitTo:0,strikes:0});
 }
}
function wavePackTick(r){
 const bosses=Jt.filter(o=>o.n.oldWave===r.stage&&o.n.oldWaveTier>0&&o.hp>0);
 const summons=Jt.filter(o=>o.n.oldWave===r.stage&&o.n.waveSummoner);
 const active=()=>summons.filter(o=>o.waveAppeared&&o.hp>0);
 for(const boss of bosses){
  if(Math.hypot(W.x-boss.sp.position.x,W.z-boss.sp.position.z)>9)continue;
  if(boss.waveApproach===undefined)boss.waveApproach=pA;
  if(boss.waveCalled||active().length>2||!(boss.hp<=boss.maxHp*.63||pA-boss.waveApproach>=3.2))continue;
  if(boss.waveCallAt===undefined){
   boss.waveCallAt=pA+.85;
   Pe(boss.n.label+" está invocando refuerzos.");
   No(boss.sp.position.x,boss.sp.position.z,wavePacks[boss.n.bestiary]?.[3]||0xcc9cff,3);
   continue;
  }
  if(pA<boss.waveCallAt)continue;
  boss.waveCalled=true;
  for(const [j,minion] of summons.filter(o=>o.n.waveSummoner===boss.n.id).entries()){
   minion.waveAppeared=true;
   const x=boss.sp.position.x+(j===0?-2.6:2.7),z=boss.sp.position.z+1.25;
   minion.spawnX=x;minion.spawnZ=z;minion.sp.position.set(x,yA(x,z),z);
   minion.sp.material.color.setHex(minion.n.waveHue);
   minion.eligible=true;
   No(minion.sp.position.x,minion.sp.position.z,minion.n.waveHue,1.8);
  }
  r.calls++;
 }
 for(const [i,ally] of waveAllies.entries()){
  const at=ally.sp.position;
  if(ally.hp<=0){ally.sp.visible=false;ally.tag.visible=false;continue;}
  const aim=active().sort((a,b)=>a.sp.position.distanceTo(at)-b.sp.position.distanceTo(at))[0];
  const dest=aim?.sp.position||{x:W.x+(i===0?-2.3:2.3),z:W.z+1.2};
  const dx=dest.x-at.x,dz=dest.z-at.z,dist=Math.hypot(dx,dz),moving=dist>(aim?1.7:2.1);
  if(moving){const d=Math.min(.075,dist/(aim?1.25:1.9));at.x+=dx/dist*d;at.z+=dz/dist*d;at.y=yA(at.x,at.z)+.04;}
  if(aim&&dist<2.65&&pA>=ally.attackAt){
   ally.attackAt=pA+.82;ally.hitTo=pA+.28;ally.strikes++;
   No(aim.sp.position.x,aim.sp.position.z,0x88e2ba,.85);
   ZE(aim,{quiet:true});
   if(aim.hp>0)ally.hp--;
  }
  const row=pA<ally.hitTo?ally.spec.pose[2]:moving?ally.spec.pose[1]:ally.spec.pose[0];
  Rs(ally.sp.material.map,ally.spec.cols,ally.spec.rows,Math.floor(pA*(row===0?4:10))%ally.spec.cols,row,dx<0?-1:1);
  ally.tag.position.set(at.x,at.y+ally.h+.25,at.z);
 }
}

function waveExtend(worlds){
 for(const [map,plan] of Object.entries(wavePlans)){
  const area=worlds.get(map),old=area.nodes.filter(n=>n.bestiary),templates=new Map(old.map(n=>[n.bestiary,n]));
  const obsolete=new Set(old.map(n=>n.id));
  area.nodes=area.nodes.filter(n=>!obsolete.has(n.id));
  area.edges=area.edges.filter(e=>!obsolete.has(e.a)&&!obsolete.has(e.b));
  area.chains=area.chains.filter(c=>!c.steps.some(step=>obsolete.has(step.node)));
  for(const [phase,step] of plan.stages.entries()){
   let serial=0;
   for(const spawn of step.spawns){
    const base=templates.get(spawn.key);
    if(!base) throw Error("Falta el actor clásico: "+spawn.key);
    for(let copy=0;copy<spawn.count;copy++){
     const a=serial++, id="n332-"+phase+"-"+a;
     ia(area,{...base,id,x:base.x+copy*14+phase*3,y:base.y+copy*42+phase*4,
      oldWave:phase,oldWaveTier:spawn.tier,oldWaveDamage:spawn.damage,boss:spawn.tier>0,maxHp:Math.max(1,Math.round(base.maxHp*spawn.hp))},"boss");
     if(spawn.tier>0){
      const [key,name,profile,hue]=wavePacks[spawn.key];
      for(let j=0;j<2;j++)Ns(area,we,key,{x:base.x+(j===0?-76:74)+phase*3,y:base.y+60+j*48+phase*4},
       {id:id+"-horda-"+j,label:name,boss:false,profile,maxHp:2,oldWave:phase,oldWaveTier:0,
        oldWaveDamage:.58,waveSummoner:id,waveHue:hue,skipHint:true},"boss");
     }
    }
   }
  }
 }
}
function wavePortal(dest){
 if(waveDialog?.open)return true;
 if(NS()!=="originarios")return Pe("Esta entrada pertenece a la campaña originaria."),false;
 if(Qt)return Pe("Desmonta para entrar a la mazmorra."),false;
 const source=JA,entry=Zt.id,hero=Pt().id,skin=Ot,plan=wavePlans[dest],modal=document.createElement("dialog");
 waveDialog=modal;modal.id="waveDifficulty";modal.style.cssText="width:min(380px,90vw);background:#24202a;color:#f7e4bf;border:1px solid #c69465;border-radius:12px;padding:16px";
 const h=document.createElement("h2");h.id="waveDifficultyTitle";h.textContent=plan.title;modal.setAttribute("aria-labelledby",h.id);modal.append(h);
 for(const [key,diff] of Object.entries(waveDifficulty)){
  const b=document.createElement("button");b.type="button";b.dataset.diff=key;b.style.margin="4px";b.textContent=diff.name+" · Nv. "+diff.min;b.disabled=Lo().level<diff.min;
  b.onclick=()=>{
   if(Qt||JA!==source||Zt?.id!==entry||hero!==Pt().id||Lo().level<diff.min)return;
   modal.close();wg.delete(dest);
   waveRun={source,entry,hero,skin,dest,difficulty:key,stage:0,readyAt:null,calls:0};
   wavePass=true;
   try{yS=co(dest,"waves-"+dest.slice(8),"llegada",true,skin)}finally{wavePass=false}
  };
  modal.append(b);
 }
 const back=document.createElement("button");back.type="button";back.textContent="Volver";back.onclick=()=>modal.close();modal.append(back);
 modal.addEventListener("close",()=>{modal.remove();waveDialog=null},{once:true});
 document.body.append(modal);modal.showModal();return true;
}
function waveFinish(won){
 const r=waveRun;if(!r||r.dest!==JA)return false;
 waveRun=null;
 if(won)dA.waveWins(r.dest.slice(8),r.difficulty,true);
 yS=co(r.source,null,r.entry,true,r.skin);
 if(won)yS.then(ok=>{if(ok)Pe("¡Mazmorra completada! · "+wavePlans[r.dest].title+" · "+waveDifficulty[r.difficulty].name);});
 return true;
}
function waveTick(){
 const r=waveRun;if(!r||r.dest!==JA)return;
 if(r.hero!==Pt().id){waveFinish(false);return;}
 wavePackTick(r);
 const actors=Jt.filter(o=>o.n.oldWave===r.stage&&(!o.n.waveSummoner||o.waveAppeared));
 if(actors.length===0)return;
 if(actors.some(o=>o.hp>0))return;
 if(r.readyAt===null){r.readyAt=pA+1.5;Pe(r.stage===2?"Victoria. Volviendo a la superficie…":"Oleada superada. Prepárate para la siguiente.");return}
 if(pA<r.readyAt)return;
 if(r.stage===2){waveFinish(true);return;}
 r.readyAt=null;r.stage++;
 Pe("Oleada "+(r.stage+1)+"/3 · "+wavePlans[JA].stages[r.stage].name);
}
function waveDrop(actor){
 const r=waveRun,d=actor.n.oldWaveTier;
 if(!r||r.dest!==JA||r.stage!==actor.n.oldWave||r.hero!==Pt().id||actor.waveRewarded)return false;
 actor.waveRewarded=true;
 if(actor.n.waveSummoner)return true;
 const level=waveDifficulty[r.difficulty].min+r.stage*5;
 const xp=Math.round((6+level*1.5)*[1,7,18][d]);
 Ne+=Math.round(level*[1,3,8][d]);dA.wallet(Ne,Xe);nr();dA.gainXP(xp);
 if(!d)return Pe(actor.n.label+" vencido");
 const choice=["armor","back","weapon"][Math.floor(Math.random()*3)], id=actor.n.bestiary, t=waveThemes[id];
 if(!t)throw Error("Botín clásico sin registro: "+id);
 const name=choice==="armor"?"Skin de "+t.name:choice==="back"?"Espalda mítica de "+t.name:"Arma mítica "+t.weapon;
 const loot=dA.waveAward({name,kind:{armor:"armadura",back:"espalda",weapon:"arma"}[choice],grade:4,
  n332Kind:choice,n332Set:id,back:choice==="back"?t.back:undefined,tone:t.tone,dificultad:r.difficulty,
  element:r.dest==="dungeon-submundo"?"fuego":"sombra"});
 if(loot.length)Ya(loot);
 return Pe(loot.length?name:actor.n.label+" vencido");
}
function waveState(){const r=waveRun;return r&&r.dest===JA?{stage:r.stage,difficulty:r.difficulty,hero:r.hero,calls:r.calls,soldiers:waveAllies.map(a=>({name:a.spec.name,hp:a.hp,hits:a.strikes})),actors:Jt.filter(o=>o.n.oldWave!=null).map(o=>({id:o.n.id,stage:o.n.oldWave,hp:o.hp,minion:!!o.n.waveSummoner,summoned:!!o.waveAppeared,active:o.eligible!==false&&o.hp>0}))}:null;}

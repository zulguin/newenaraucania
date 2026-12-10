const waveDifficulty={normal:{name:"Normal",min:20,hp:1,damage:1},hard:{name:"Difícil",min:60,hp:2.2,damage:1.8},inferno:{name:"Infierno",min:90,hp:4.2,damage:2.7}};
let waveRun=null,waveDialog=null,wavePass=false;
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
   waveRun={source,entry,hero,skin,dest,difficulty:key,stage:0,readyAt:null};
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
 const actors=Jt.filter(o=>o.n.oldWave===r.stage);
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
function waveState(){const r=waveRun;return r&&r.dest===JA?{stage:r.stage,difficulty:r.difficulty,hero:r.hero,actors:Jt.filter(o=>o.n.oldWave!=null).map(o=>({id:o.n.id,stage:o.n.oldWave,hp:o.hp,active:o.eligible!==false&&o.hp>0}))}:null;}

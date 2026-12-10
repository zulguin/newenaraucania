/* NEWEN SURVIVAL V297 — NGURUVILU + ALAS DEL OCASO
 * Two full new mount atlases (24 frames, 6x4), two guardian atlases (30 frames, 6x5).
 * Only final painter for the two new mounts and two guardians. All other entities untouched.
 * Mount IDs m and carm remain compatible with existing savegames and unlock systems.
 * Two opt-in distant shrines: no involuntary boss encounters in beginner villages.
 */
(function(){
'use strict';
if(window.newen297HiddenMounts)return;
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number(v)||0));
const sprites={};const bosses={};
const specs={
 m:{name:'Nguruvilu de las aguas',w:192,h:145,seat:-66,accent:'#6de9ea',style:'river',speed:87,rest:345},
 carm:{name:'Alas del Ocaso',w:188,h:159,seat:-75,accent:'#d9a4ff',style:'shadow',speed:88,rest:390}
};
const guardians={
 nguru:{name:'Guardián Nguruvilu',w:224,h:186,accent:'#63e8e7',range:140,damage:1.0,interval:345},
 carm:{name:'Carmázoz, Heraldo del Ocaso',w:242,h:197,accent:'#ce8cff',range:158,damage:1.15,interval:305}
};
const shrines={
 nguru:{id:'nguru',gw:0,x:4870,y:1460,level:18,color:'#61e5e5',label:'Santuario del Nguruvilu',mount:'Nguruvilu de las aguas'},
 carm:{id:'carm',gw:1,x:4780,y:2680,level:20,color:'#d59bff',label:'Altar del Ocaso',mount:'Alas del Ocaso'}
};
const diagnostics={version:297,ids:Object.keys(specs),guardians:Object.keys(guardians),mountFrames:24,bossFrames:30,loaded:{},failed:[],mountDraws:0,bossDraws:0,legacyForNew:0,skills:0,summons:0,rewards:0};
for(const id of Object.keys(specs)){
 const im=new Image();im.decoding='async';
 im.onload=()=>{diagnostics.loaded['mount:'+id]=im.naturalWidth===1536&&im.naturalHeight===1024;};
 im.onerror=()=>{diagnostics.loaded['mount:'+id]=false;diagnostics.failed.push('mount:'+id);};
 im.src='assets/newen297_mount_'+id+'_24.webp?v=297';sprites[id]=im;
}
for(const id of Object.keys(guardians)){
 const im=new Image();im.decoding='async';
 im.onload=()=>{diagnostics.loaded['boss:'+id]=im.naturalWidth===1374&&im.naturalHeight===1145;};
 im.onerror=()=>{diagnostics.loaded['boss:'+id]=false;diagnostics.failed.push('boss:'+id);};
 im.src='assets/newen297_guardian_'+id+'_30.webp?v=297';bosses[id]=im;
}
const loaded=(im)=>!!(im&&im.complete&&im.naturalWidth>0&&im.naturalHeight>0);
const now=()=>performance.now();
const oldReduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Keep the old definitions for combat/compatibility; register only the truly new guardian.
if(typeof BOSS!=='undefined')BOSS.nguru={n:guardians.nguru.name,a:'beast',c:'#176d73',ec:'#64e9df',s:.82,tier:2};
// Add optional catalog metadata, while preserving Carmázoz' guaranteed mount drop.
if(typeof NEWEN_W2_BOSSES!=='undefined'&&NEWEN_W2_BOSSES.carm){NEWEN_W2_BOSSES.carm.mount='Alas del Ocaso';}

const prevPose=typeof newen180MountPose==='function'?newen180MountPose:null;
if(prevPose)newen180MountPose=function(actor,moving){
 const p=prevPose.apply(this,arguments),c=specs[actor?.tribeMount];
 return c?{...p,riderY:c.seat+(p.bob||0),flight:c.style==='shadow'}:p;
};
const mountFrame=(actor,moving,t=now())=>{
 const cfg=specs[actor?.tribeMount];if(!cfg)return null;
 const remain=clamp(actor.mountAttackAnim||0,0,48);
 if(remain>0)return {index:18+Math.min(5,Math.floor((48-remain)/8)),kind:'skill',u:clamp((48-remain)/48)};
 if(moving&&!oldReduced())return {index:6+Math.floor(t/cfg.speed)%6,kind:'move',u:0};
 return {index:oldReduced()?0:Math.floor(t/cfg.rest)%6,kind:'idle',u:0};
};
function ground(ctx,color,w){
 ctx.save();ctx.fillStyle='rgba(7,18,28,.28)';ctx.beginPath();ctx.ellipse(0,7,w*.34,7,0,0,TAU);ctx.fill();
 ctx.strokeStyle=color;ctx.globalAlpha=.25;ctx.lineWidth=2;
 ctx.beginPath();ctx.ellipse(0,4,w*.37,12,0,0,TAU);ctx.stroke();ctx.restore();
}
function mountFX(ctx,id,state,front){
 if(state.kind!=='skill')return;
 const c=specs[id],u=state.u,k=Math.sin(Math.PI*u);
 if(k<=.03)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=clamp(k*(front?.77:.42));ctx.strokeStyle=c.accent;ctx.shadowColor=c.accent;ctx.shadowBlur=12;ctx.lineWidth=front?4:3;
 if(id==='m'){
  for(let i=0;i<3;i++){
   const r=25+u*(i*20+55);
   ctx.beginPath();ctx.ellipse(25+r*.22,-29,r,r*.32,.15,-1.3+u,1.7+u);ctx.stroke();
  }
 }else{
  for(let i=0;i<5;i++){
   const r=18+i*10+u*50;
   ctx.beginPath();ctx.moveTo(-20,-40);ctx.quadraticCurveTo(-r,-65-i*4,-r*1.15,-14-i*5);ctx.stroke();
  }
 }
 ctx.restore();
}
const priorMount=typeof newen180DrawMount==='function'?newen180DrawMount:null;
if(priorMount)newen180DrawMount=function(actor,moving){
 const id=actor?.tribeMount,c=specs[id];
 if(!c)return priorMount.apply(this,arguments);
 const ctx=typeof x!=='undefined'?x:null;if(!ctx)return false;
 const frame=mountFrame(actor,!!moving),pose=typeof newen180MountPose==='function'?newen180MountPose(actor,moving):{bob:0,lunge:0};
 const facing=(actor.fx||1)<0?-1:1;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ground(ctx,c.accent,c.w);
 mountFX(ctx,id,frame,false);
 ctx.translate((pose.lunge||0)*.35,(pose.bob||0)*.45);
 ctx.scale(facing,1);
 if(loaded(sprites[id])){
  const im=sprites[id],fw=im.naturalWidth/6,fh=im.naturalHeight/4;
  ctx.drawImage(im,(frame.index%6)*fw,Math.floor(frame.index/6)*fh,fw,fh,-c.w/2,-c.h+10,c.w,c.h);
  diagnostics.mountDraws++;
 }else{
  ctx.save();ctx.globalAlpha=.26;ctx.strokeStyle=c.accent;ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(0,-c.h*.40,c.w*.40,c.h*.28,0,0,TAU);ctx.stroke();ctx.restore();
 }
 ctx.restore();return true;
};
// Foreground skill effects occur after the actual hero is drawn, without a second rider.
const priorHero=typeof drawHeroPixel==='function'?drawHeroPixel:null;
if(priorHero)drawHeroPixel=function(k,sex,bob,actor,remoteMoving,target){
 const output=priorHero.apply(this,arguments);
 actor=actor||(typeof P!=='undefined'?P:null);
 if(!actor||!specs[actor.tribeMount]||!actor.mountAttackAnim||typeof newen180IsRiding!=='function'||!newen180IsRiding(actor))return output;
 const ctx=target||(typeof x!=='undefined'?x:null);if(!ctx)return output;
 const pose=newen180MountPose(actor,!!remoteMoving),state=mountFrame(actor,!!remoteMoving);
 ctx.save();ctx.translate(0,-(pose.riderY||0));ctx.scale((actor.fx||1)<0?-1:1,1);
 mountFX(ctx,actor.tribeMount,state,true);ctx.restore();
 return output;
};

// Own rendering for the two guardians: do not call the 16/48-frame historical painter.
const bossState=new WeakMap();const deaths=[];
function stateFor(e){
 let s=bossState.get(e);if(!s){s={x:e.x,y:e.y,cd:Number(e.cd)||0,hit:Number(e.hit)||0,attackAt:-1e7,hitAt:-1e7,step:0};bossState.set(e,s);}
 const t=now(),d=Math.hypot(e.x-s.x,e.y-s.y);
 if((e.cd||0)>s.cd+9)s.attackAt=t;
 if((e.hit||0)>s.hit+2)s.hitAt=t;
 const g=window.Newen18209Boss?.travel(e,Math.round(t/16.667));s.moving=g?g.moving:d>.12;s.distance=g?.distance;s.step+=(s.moving?1.6:.25);s.x=e.x;s.y=e.y;s.cd=e.cd||0;s.hit=e.hit||0;
 return s;
}
function bossFrame(e,s){
 const tm=now();
 if((e.newen297Cast||0)>0)return {row:3,col:Math.floor((50-clamp(e.newen297Cast,0,50))/9)%6,kind:'skill'};
 if(tm-s.hitAt<290)return {row:4,col:Math.min(5,Math.floor((tm-s.hitAt)/55)),kind:'hurt'};
 if(tm-s.attackAt<570)return {row:2,col:Math.min(5,Math.floor((tm-s.attackAt)/95)),kind:'attack'};
 if(s.moving){
  return {row:1,col:Math.floor(Number.isFinite(s.distance)?s.distance/6:tm/120)%6,kind:'move'};
 }
 return {row:0,col:oldReduced()?0:Math.floor(tm/400)%6,kind:'idle'};
}
function guardianArt(ctx,e,id,mode,col,alpha=1){
 const c=guardians[id],im=bosses[id];
 ctx.save();ctx.globalAlpha*=alpha;
 ctx.scale((e.fx|| (typeof P!=='undefined'&&P.x<e.x?-1:1))<0?-1:1,1);
 if(loaded(im)){
  const fw=im.naturalWidth/6,fh=im.naturalHeight/5;
  ctx.drawImage(im,col*fw,mode*fh,fw,fh,-c.w/2,-c.h+13,c.w,c.h);
  diagnostics.bossDraws++;
 }else{
  ctx.strokeStyle=c.accent;ctx.globalAlpha*=.40;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-c.h*.4,c.w*.38,c.h*.25,0,0,TAU);ctx.stroke();
 }
 ctx.restore();
}
function drawGuardian(e){
 const ctx=typeof x!=='undefined'?x:null;if(!ctx)return;
 const id=e.k,c=guardians[id],px=e.x-cam.x,py=e.y-cam.y;
 if(px<-(c.w+40)||px>W+c.w+40||py<-(c.h+40)||py>H+c.h+40)return;
 const s=stateFor(e),frame=bossFrame(e,s),attack=e.newen297Cast>0;
 ctx.save();ctx.translate(px,py);ctx.imageSmoothingEnabled=true;
 ground(ctx,c.accent,c.w);
 if(attack){
  const u=clamp((50-e.newen297Cast)/50),r=c.range;
  ctx.save();ctx.globalAlpha=.2+.38*u;ctx.strokeStyle=c.accent;ctx.lineWidth=2+u*3;ctx.setLineDash([7,8]);
  ctx.beginPath();ctx.ellipse(0,3,r,r*.42,0,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.restore();
 }
 guardianArt(ctx,e,id,frame.row,frame.col);
 ctx.restore();
 if(!(e.spawn>0)){
  const width=116;ctx.save();ctx.fillStyle='#111e2bd9';ctx.fillRect(px-width/2,py-c.h-27,width,7);
  ctx.fillStyle=id==='nguru'?'#70e8d3':'#c690fc';ctx.fillRect(px-width/2+1,py-c.h-26,(width-2)*clamp(e.hp/Math.max(1,e.mhp)),5);
  ctx.textAlign='center';ctx.font='bold 11px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#0a1422';ctx.strokeText(c.name+' Nv '+e.lvl,px,py-c.h-33);ctx.fillStyle='#ffe4b6';ctx.fillText(c.name+' Nv '+e.lvl,px,py-c.h-33);ctx.restore();
 }
 return true;
}
function drawShrine(e){
 const shrine=shrines[e.shrineId];if(!shrine)return true;
 const ctx=x,px=e.x-cam.x,py=e.y-cam.y,t=now()*.001,pulse=.5+.5*Math.sin(t*2.4),shadow=shrine.id==='carm'?'#120a1d':'#0a1520';
 ctx.save();ctx.translate(px,py);ctx.imageSmoothingEnabled=true;
 // shadow and ritual floor
 ctx.fillStyle='rgba(8,12,18,.34)';ctx.beginPath();ctx.ellipse(0,10,86,28,0,0,TAU);ctx.fill();
 for(let i=0;i<3;i++){ctx.strokeStyle=(shrine.id==='carm'?'rgba(219,156,255,':'rgba(122,241,235,')+(0.34-i*.08)+')';ctx.lineWidth=2.4-i*.45;ctx.beginPath();ctx.ellipse(0,8,44+i*16,15+i*5,0,0,TAU);ctx.stroke();}
 // stone dais
 const top=ctx.createLinearGradient(0,-38,0,28);top.addColorStop(0,'#bcae92');top.addColorStop(.55,'#8f8068');top.addColorStop(1,'#5a4b3d');
 const side=ctx.createLinearGradient(0,-12,0,32);side.addColorStop(0,'#786752');side.addColorStop(1,'#43372e');
 ctx.fillStyle=side;ctx.beginPath();ctx.moveTo(-62,-2);ctx.lineTo(62,-2);ctx.lineTo(76,20);ctx.lineTo(-76,20);ctx.closePath();ctx.fill();
 ctx.fillStyle=top;ctx.beginPath();ctx.moveTo(-54,-20);ctx.lineTo(54,-20);ctx.lineTo(67,-2);ctx.lineTo(-67,-2);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(250,231,193,.28)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-48,-11);ctx.lineTo(48,-11);ctx.stroke();
 // side pillars
 for(const dir of [-1,1]){
  const px0=dir*44;
  const pillar=ctx.createLinearGradient(px0-10,-68,px0+14,-8);pillar.addColorStop(0,'#9a9283');pillar.addColorStop(.5,'#786f62');pillar.addColorStop(1,'#4d4944');
  ctx.fillStyle=pillar;ctx.beginPath();ctx.moveTo(px0-11,-6);ctx.lineTo(px0+11,-6);ctx.lineTo(px0+7,-61);ctx.lineTo(px0-7,-61);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d0c4ab';ctx.fillRect(px0-12,-8,24,5);ctx.fillRect(px0-8,-65,16,6);
  ctx.strokeStyle=shrine.color;ctx.globalAlpha=.25+.12*pulse;ctx.beginPath();ctx.moveTo(px0,-59);ctx.lineTo(px0,-18);ctx.stroke();ctx.globalAlpha=1;
 }
 // rear slab
 ctx.fillStyle='#6e6659';ctx.beginPath();ctx.moveTo(-24,-20);ctx.lineTo(24,-20);ctx.lineTo(17,-63);ctx.lineTo(-17,-63);ctx.closePath();ctx.fill();
 ctx.fillStyle='#b4a78e';ctx.fillRect(-22,-24,44,6);
 // central crystal / glyph
 ctx.save();ctx.translate(0,-46-4*pulse);ctx.shadowColor=shrine.color;ctx.shadowBlur=18+10*pulse;ctx.fillStyle=shrine.color;
 if(shrine.id==='carm'){
  ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(19,0);ctx.lineTo(0,29);ctx.lineTo(-19,0);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,239,255,.66)';ctx.beginPath();ctx.moveTo(-5,-13);ctx.lineTo(5,-4);ctx.lineTo(0,12);ctx.closePath();ctx.fill();
 }else{
  ctx.beginPath();ctx.ellipse(0,0,12,27,0,0,TAU);ctx.fill();
  ctx.fillStyle='rgba(238,255,255,.62)';ctx.beginPath();ctx.ellipse(-3,-8,4,12,.18,0,TAU);ctx.fill();
 }
 ctx.restore();
 // floating motes
 for(let i=0;i<5;i++){const a=t*1.4+i*1.25,r=24+i*5;ctx.fillStyle=(shrine.id==='carm'?'rgba(231,185,255,':'rgba(176,255,244,')+(0.22+i*.03)+')';ctx.beginPath();ctx.arc(Math.cos(a)*r, -42+Math.sin(a*1.7)*11-i*7, 2.2+(i%2),0,TAU);ctx.fill();}
 if(P&&Math.hypot(P.x-e.x,P.y-e.y)<285){ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.strokeStyle='#07101a';ctx.lineWidth=3;const summary=shrine.label+' · Mín. Nv '+shrine.level+(P.lvl>=shrine.level?' · Guardián Nv '+shrineLevel(shrine,P):'');ctx.strokeText(summary,0,-108);ctx.fillStyle='#ffe0ad';ctx.fillText(summary,0,-108);}
 ctx.restore();return true;
}
const prevEnt=typeof drawEnt==='function'?drawEnt:null;
if(prevEnt)drawEnt=function(e){
 if(e?.t==='newen297_shrine')return drawShrine(e);
 if(e?.t==='mob'&&(e.k==='nguru'||e.k==='carm'))return drawGuardian(e);
 return prevEnt.apply(this,arguments);
};
function mountReward(e){
 if(!e||e.k!=='nguru'||e.newen297Rewarded||!P)return;
 e.newen297Rewarded=true;
 P.tribePurchases=P.tribePurchases||{};
 P.tribePurchases['m:mount']=true;
 P.newen297NguruUnlocked=true;
 if(!P.tribeMount){P.tribeMount='m';P.mountRiding=false;}
 diagnostics.rewards++;
 if(typeof banner==='function')banner('a','¡GUARDIÁN DEL RÍO DERROTADO!','Nguruvilu de las aguas · Montura desbloqueada');
 if(typeof say==='function')say('🏆 Nguruvilu de las aguas disponible en Monturas','#afffe8');
 if(typeof newenMountButtons==='function')newenMountButtons();
 if(typeof save==='function')save();
}
const prevKill=typeof onKill==='function'?onKill:null;
if(prevKill)onKill=function(e){
 const special=e?.t==='mob'&&!!guardians[e.k];
 const result=prevKill.apply(this,arguments);
 if(special){
  deaths.push({id:e.k,x:e.x,y:e.y,t:now(),fx:(e.fx||1)});
  if(e.k==='nguru')mountReward(e);
 }
 return result;
};
const prevDrawFX=typeof drawFx==='function'?drawFx:null;
if(prevDrawFX)drawFx=function(){
 const result=prevDrawFX.apply(this,arguments),tm=now();
 for(let i=deaths.length-1;i>=0;i--){
  const d=deaths[i],u=(tm-d.t)/540;
  if(u>=1){deaths.splice(i,1);continue;}
  x.save();x.translate(d.x-cam.x,d.y-cam.y);
  guardianArt(x,{fx:d.fx,x:d.x,y:d.y},d.id,4,Math.min(5,Math.floor(u*6)),1-u);
  x.restore();
 }
 return result;
};

// Shrines follow world changes, while existing mission NPCs and world entities are untouched.
function ensureShrine(){
 if(typeof P==='undefined'||!P||typeof ent==='undefined'||!Array.isArray(ent)||window.newen227Dungeon)return;
 const here=Object.values(shrines).find(s=>s.gw===gw);
 for(let i=ent.length-1;i>=0;i--){if(ent[i]?.t==='newen297_shrine'&&(!here||ent[i].shrineId!==here.id))ent.splice(i,1);}
 if(here&&!ent.some(e=>e.t==='newen297_shrine'&&e.shrineId===here.id))ent.push({t:'newen297_shrine',shrineId:here.id,x:here.x,y:here.y});
}
function hasBoss(){return ent.some(e=>e.t==='mob'&&e.tier>=2&&!e.dead&&e.hp>0);}
function nearShrine(){
 if(!P||state!=='play'||window.newen227Dungeon)return null;
 const s=Object.values(shrines).find(q=>q.gw===gw);
 return s&&Math.hypot(P.x-s.x,P.y-s.y)<175?s:null;
}
const shrineLevel=(s,hero)=>Math.max(s.level+2,Math.floor(Number(hero?.lvl)||1)+3);
function summon(id,force=false){
 const s=shrines[id];if(!s||!P||state!=='play'||gw!==s.gw||window.newen227Dungeon)return false;
 if(!force&&Math.hypot(P.x-s.x,P.y-s.y)>175){say('Acércate al santuario.','#ffe4ad');return false;}
 if(P.lvl<s.level){say('Necesitas nivel '+s.level+' para invocar al guardián.','#ffcda8');return false;}
 if(typeof room!=='undefined'&&room&&!isHost){say('Solo el anfitrión puede invocar jefes en cooperativo.','#ffcda8');return false;}
 if(hasBoss()){say('Ya hay un jefe activo. Derrótalo antes de invocar otro.','#ffccac');return false;}
 const lv=shrineLevel(s,P);
 let e;
 if(id==='carm'){
  e=typeof mk==='function'?mk('machi_oscura',Math.max(1,lv-gw*3),2):null;
  if(!e)return false;
  e.k='carm';e.world2Rare=true;
 }else{
  e=typeof mk==='function'?mk('nguru',Math.max(1,lv-gw*3),2):null;
  if(!e)return false;
 }
 const hp=Math.round((730+lv*68)*1.9)*(room?1:3);
 Object.assign(e,{x:s.x+98,y:s.y+65,lvl:lv,tier:2,hp,mhp:hp,dmg:Math.round(10+lv*1.3),sp:.75,sz:2,spawn:74,cd:0,hit:0,newen297Cast:0,newen297CastCD:190,newen297Boss:true});
 ent.push(e);diagnostics.summons++;
 if(typeof say==='function')say('⚠️ '+guardians[id].name+' ha despertado','#ffdaa1');
 if(typeof fxs!=='undefined')fxs.push({k:'ring',x:e.x,y:e.y,t:0,m:43,r:110,c:guardians[id].accent,lw:5});
 return e;
}
function tickBosses(){
 if(typeof state!=='undefined'&&state!=='play')return;
 for(const e of ent){
  if(e.t!=='mob'||!guardians[e.k]||e.dead||e.hp<=0||e.spawn>0)continue;
  // Telegraph then one local area attack; the player can avoid it.
  if(e.newen297Cast>0){
   e.newen297Cast--;
   if(e.newen297Cast===0){
    const b=guardians[e.k];diagnostics.skills++;
    if(Math.hypot(P.x-e.x,P.y-e.y)<b.range && typeof hurt==='function')hurt(Math.round((7+e.lvl*.84)*b.damage));
    if(typeof fxs!=='undefined')fxs.push({k:'ring',x:e.x,y:e.y,t:0,m:19,r:b.range,c:b.accent,lw:6});
   }
  }else{
   e.newen297CastCD=(e.newen297CastCD??guardians[e.k].interval)-1;
   if(e.newen297CastCD<=0&&Math.hypot(P.x-e.x,P.y-e.y)<280){
    e.newen297Cast=50;e.newen297CastCD=guardians[e.k].interval;
    e.cd=Math.max(e.cd||0,48);
   }
  }
 }
}
function makeButton(){
 let btn=document.getElementById('newen297Summon');if(btn)return btn;
 btn=document.createElement('button');btn.id='newen297Summon';btn.type='button';btn.hidden=true;
 btn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:max(115px,calc(env(safe-area-inset-top) + 108px));z-index:18022;background:#192b3b;color:#ffedc9;border:2px solid #e0bd80;border-radius:12px;padding:10px 13px;font:bold 13px system-ui;box-shadow:0 6px 22px #0008;cursor:pointer;max-width:92vw;touch-action:manipulation';
 btn.addEventListener('click',()=>{const s=nearShrine();if(s)summon(s.id);});
 document.body.appendChild(btn);return btn;
}
function updateButton(){
 const btn=makeButton(),s=nearShrine();
 const visible=!!s&&(!window.newen227Dungeon)&&(!document.getElementById('ov')||document.getElementById('ov').hidden);
 btn.hidden=!visible;
 if(visible){const lv=shrineLevel(s,P),open=P.lvl>=s.level;btn.textContent='✦ Invocar '+(s.id==='nguru'?'Nguruvilu':'Carmázoz')+' · '+(open?'Guardián Nv '+lv+' (mín. '+s.level+')':'Desde Nv '+s.level);btn.disabled=!open;btn.title='Nivel mínimo: '+s.level+' · '+(open?'Guardián Nv '+lv+' · ':'')+'Montura: '+s.mount;btn.setAttribute('aria-label',btn.textContent+' · Mínimo Nv '+s.level);}
}
const prevUpdate=typeof update==='function'?update:null;
if(prevUpdate)update=function(){
 const ret=prevUpdate.apply(this,arguments);
 ensureShrine();tickBosses();
 if(typeof T==='number'&&T%15===0)updateButton();
 return ret;
};
// Replace prior UI labels only for the two updated mounts, including repeated mobile rebuilds.
const prevMountButtons=typeof newenMountButtons==='function'?newenMountButtons:null;
if(prevMountButtons)newenMountButtons=function(){
 const result=prevMountButtons.apply(this,arguments);
 if(P&&specs[P.tribeMount]){
  const strike=document.getElementById('newenMountStrike');
  if(strike&&!(P.mountCd>0)){strike.textContent=P.tribeMount==='m'?'🌊 Látigo del río':'🌘 Onda del Ocaso';}
 }
 return result;
};
window.newen297HiddenMounts={diagnostics,specs,shrines,guardians,frameFor:mountFrame,ensureShrine,summon,nearShrine,renderBoss:drawGuardian,loaded:()=>Object.fromEntries([...Object.entries(sprites).map(([k,v])=>['mount:'+k,loaded(v)]),...Object.entries(bosses).map(([k,v])=>['boss:'+k,loaded(v)])])};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',makeButton,{once:true});else makeButton();
})();

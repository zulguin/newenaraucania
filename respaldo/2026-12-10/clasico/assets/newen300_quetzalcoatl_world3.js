/* NEWEN SURVIVAL V300 — EL ASCENSO DE QUETZALCÓATL
 * Mundo 3 is gw=2, NOT gw=3 (Mundo 4).
 * Separate atlas/renderer for the story boss and his guaranteed mount.
 * Quest state persists on P, old hero/boss/mount resources remain untouched.
 */
(function(){
'use strict';
if(window.newen300World3)return;
const ID='quetz_primordial', MOUNT='quetz300', QUEST='newen300_ascenso';
const TAU=2*Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const stats={version:300,worldIndex:2,worldName:'Mundo 3 · Cordillera del Eclipse',bossDraws:0,mountDraws:0,castCount:0,rewards:0,loaded:{},errors:[],bossSummons:0,legacyBossDraws:0};
const images={};
for(const [key,file,expected] of [['boss','newen300_quetz_story_30.webp',[1536,1280]],['mount','newen300_mount_quetz_24.webp',[1536,1024]]]){
 const im=new Image(); im.decoding='async';
 im.onload=()=>{stats.loaded[key]=im.naturalWidth===expected[0]&&im.naturalHeight===expected[1];if(!stats.loaded[key])stats.errors.push('dimensiones '+key)};
 im.onerror=()=>{stats.loaded[key]=false;stats.errors.push('falta '+file)};
 im.src='assets/'+file+'?v=300';images[key]=im;
}
const ready=(im)=>!!(im&&im.complete&&im.naturalWidth);
const now=()=>performance.now();
const isWorld=()=>typeof gw!=='undefined'&&gw===2&&typeof P!=='undefined'&&!!P;
const canPlay=()=>isWorld()&&typeof state!=='undefined'&&state==='play';
const layout=(seed)=>{
 const j=(Number(seed)||0)%3,ox=[-80,75,190][j],oy=[-65,45,-95][j];
 const path=[[3610,2265],[3715,2075],[3970,2070],[4100,1915],[3920,1760],[4150,1590],[4380,1580],[4540,1415],[4340,1205],[4480,1050],[4650,845]].map(([x,y])=>({x:x+ox,y:y+oy}));
 return {path,entry:path[0],summit:path[path.length-1],altar:{x:path[path.length-1].x+8,y:path[path.length-1].y-35},seed:j};
};
const quest=()=>{
 if(!P)return null;
 if(!P.newen300Story||typeof P.newen300Story!=='object')P.newen300Story={stage:0,step:0,seed:Math.floor(Math.random()*3),completed:false};
 const q=P.newen300Story;
 q.seed=clamp(q.seed,0,2);q.stage=clamp(q.stage,0,4);q.step=clamp(q.step,0,10);
 return q;
};
const pos=()=>layout(quest()?.seed||0);
const message=(t,c='#ffe7ad')=>{if(typeof say==='function')say(t,c)};
const store=()=>{if(typeof save==='function')save()};

// Unique boss key: prevents overwriting the Quetzalcóatl already used elsewhere.
if(typeof BOSS!=='undefined') BOSS[ID]={...BOSS.quetz,n:'Quetzalcóatl, Dios Primordial',s:0.95,tier:2};
if(typeof BOSS_ELEMENT!=='undefined')BOSS_ELEMENT[ID]='viento';
if(typeof BT!=='undefined')BT[ID]='Guardián del Cielo Ancestral';
if(typeof BL!=='undefined')BL[ID]='Relato fantástico: una manifestación beligerante de la serpiente emplumada reclama las cumbres del continente. La alianza de los guardianes debe impedir su conquista.';
if(typeof NEWEN180_MOUNTS!=='undefined'&&!NEWEN180_MOUNTS.includes(MOUNT))NEWEN180_MOUNTS.push(MOUNT);

function ensureMission(){
 if(window.newen301QuestSystem)return; // V301: lo gestiona el nuevo diario libre.
 if(!isWorld()||!Array.isArray(quests))return;
 const q=quest();
 if(!q.completed&&!quests.some(o=>o.id===QUEST)){
  quests.push({id:QUEST,npc:'amauta',title:'Mundo 3 · El ascenso de Quetzalcóatl',
   desc:'Según esta historia alternativa, Quetzalcóatl pretende coronarse dios primordial de toda la tierra. Busca el sendero oriental, sube por sus altares y derrota a la serpiente emplumada. Recompensa: montura única.',
   type:'kill',target:ID,k:ID,goal:1,prog:0,done:false,claimed:false,rew:{cu:1800,exp:1200,piedra:12},chapter:300});
 }
}
function ensureSite(){
 if(!canPlay()||!Array.isArray(ent))return;
 ensureMission();const L=pos();
 for(let i=ent.length-1;i>=0;i--){const e=ent[i];if(e?.t==='n300_marker'&&(gw!==2||e.newen300Seed!==L.seed))ent.splice(i,1)}
 const nodes=[['guide',L.entry],['altar',L.altar]];
 for(const [kind,p] of nodes){if(!ent.some(e=>e.t==='n300_marker'&&e.kind===kind)){ent.push({t:'n300_marker',kind,newen300Seed:L.seed,x:p.x,y:p.y,cd:0});}}
}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function hasBoss(){return ent.some(e=>e.t==='mob'&&!e.dead&&e.newen300Boss&&e.hp>0)}
function nearAction(){
 if(!canPlay())return null; const q=quest(),L=pos();
 if(q.stage===0&&distance(P,L.entry)<180)return 'accept';
 if(q.stage===1&&q.step>=L.path.length-1&&distance(P,L.altar)<200)return 'summon';
 if(q.stage===2&&!hasBoss()&&distance(P,L.altar)<200)return 'summon';
 if(q.stage===4&&distance(P,L.altar)<200)return 'complete';
 return null;
}
function accept(){
 if(!canPlay()||!nearAction()||nearAction()!=='accept')return false;
 const q=quest();q.stage=1;q.step=1;
 message('📜 Misión iniciada: sigue el camino de la cumbre.','#ffe0a7');
 if(typeof banner==='function')banner('q','EL ASCENSO DE QUETZALCÓATL','Sigue los monolitos por la montaña');
 store();return true;
}
function summon(){
 const q=quest(),L=pos();
 if(!canPlay()||q.completed||!(q.stage===1&&q.step>=L.path.length-1||q.stage===2))return false;
 if(distance(P,L.altar)>200){message('Acércate al altar de la cima.');return false}
 if(P.lvl<60){message('La cumbre requiere nivel 60 o superior.','#ffc7a2');return false}
 if(typeof room!=='undefined'&&room&&!isHost){message('Solo el anfitrión puede invocar este jefe.');return false}
 if(hasBoss())return false;
 if(ent.some(e=>e.t==='mob'&&e.tier>=2&&!e.dead&&e.hp>0&&distance(e,L.summit)<400)){
  message('Ya hay un jefe en la cima.','#ffd0a2');return false;
 }
 const level=Math.max(65,P.lvl+3),hp=Math.round((1600+level*85)*2.4);
 let e=typeof mk==='function'?mk('quetz',Math.max(1,level-gw*3),2):null;if(!e)return false;
 Object.assign(e,{k:ID,x:L.summit.x+35,y:L.summit.y+22,lvl:level,tier:2,
   hp,mhp:hp,sp:.75,sz:2.3,dmg:Math.round(14+level*1.18),cd:0,hit:0,zc:100000000,
   spawn:88,newen300Boss:true,newen300Phase:1,newen300Cast:0,newen300CastCD:160,
   newen300CastX:L.summit.x,newen300CastY:L.summit.y,newen300Lock:false});
 ent.push(e); q.stage=3;stats.bossSummons++;
 const t=now();window.newen300CloudsAt=t;
 if(typeof banner==='function')banner('a','¡SE ABREN LOS CIELOS!','Quetzalcóatl desciende sobre el altar');
 message('⚡ Quetzalcóatl, Dios Primordial · Tres fases de combate','#ffdda1');
 store();return e;
}
function act(){const a=nearAction();if(a==='accept')return accept();if(a==='summon')return summon();if(a==='complete'){message('La cumbre ha sido liberada. Montura conseguida.');return true}return false}

function tick(){
 if(!canPlay())return;
 ensureSite();const q=quest(),L=pos();
 if(q.stage===1){const target=L.path[q.step];if(target&&distance(P,target)<150){q.step++;
  if(q.step>=L.path.length){q.step=L.path.length-1;q.stage=2;
    if(typeof banner==='function')banner('q','HAS LLEGADO A LA CIMA','El altar puede invocar a Quetzalcóatl');
    message('⚡ Toca Invocar en el altar para iniciar el combate');
  }else if(q.step%2===0)message('⛰️ Sendero de la montaña: '+q.step+'/'+(L.path.length-1));
  store();
 }}
 if(q.stage===3&&!hasBoss()){q.stage=2;message('La cima espera. Puedes invocar de nuevo a Quetzalcóatl.');store()}
 for(const e of ent){if(!e?.newen300Boss||e.dead||e.hp<=0||e.spawn>0)continue;
  const hpRatio=e.hp/Math.max(1,e.mhp),phase=hpRatio>.65?1:hpRatio>.30?2:3;
  if(phase!==e.newen300Phase){e.newen300Phase=phase;e.newen300CastCD=65;
   message('⚠️ Quetzalcóatl: FASE '+phase,phase===3?'#ffb071':'#a9f4f0');
   if(typeof fxs!=='undefined')fxs.push({k:'ring',x:e.x,y:e.y,t:0,m:23,r:140,c:'#ffd467',lw:5});
  }
  e.zc=100000000; // special attacks managed below; avoid the generic myth boss VFX.
  const dSummit=distance(e,L.summit);
  if(dSummit>270){const ang=Math.atan2(L.summit.y-e.y,L.summit.x-e.x);e.x=L.summit.x+Math.cos(ang)*248;e.y=L.summit.y+Math.sin(ang)*248}
  e.sp=phase===3?1.20:phase===2?1.02:.78;
  if(e.newen300Cast>0){
   e.newen300Cast--;
   if(e.newen300Cast===0){
    stats.castCount++;
    const p={x:e.newen300CastX,y:e.newen300CastY};
    if(distance(P,p)<(phase===3?138:phase===2?120:100)&&typeof hurt==='function')hurt(Math.round(8+e.lvl*.55));
    if(typeof fxs!=='undefined')fxs.push({k:'ring',x:p.x,y:p.y,t:0,m:18,r:phase===3?138:120,c:'#91ffff',lw:6});
    e.newen300CastCD=phase===3?100:phase===2?155:220;
   }
  }else{
   e.newen300CastCD=(e.newen300CastCD??170)-1;
   if(e.newen300CastCD<=0&&distance(P,L.summit)<490){
    e.newen300Cast=phase===3?42:52;
    e.newen300CastX=P.x;e.newen300CastY=P.y;
    e.cd=Math.max(e.cd||0,45);
   }
  }
 }
}

const bossVisual=new WeakMap();
function drawSpriteFrame(ctx,img,cols,rows,index,width,height){
 const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
 ctx.drawImage(img,(index%cols)*sw,Math.floor(index/cols)*sh,sw,sh,-width/2,-height+10,width,height);
}
function drawBoss(e){
 const px=e.x-cam.x,py=e.y-cam.y;
 if(px<-350||px>W+350||py<-400||py>H+300)return true;
 const t=now();let s=bossVisual.get(e);
 if(!s){s={x:e.x,y:e.y,hit:e.hit||0,hitAt:0,frameAt:t};bossVisual.set(e,s)}
 if((e.hit||0)>s.hit+1)s.hitAt=t;
 const moving=distance(e,s)>.3;s.x=e.x;s.y=e.y;s.hit=e.hit||0;
 const phase=e.newen300Phase||1,casting=e.newen300Cast>0;
 const row=casting?3:(t-s.hitAt<180?4:(e.cd||0)>15?2:moving?1:0);
 const col=casting?Math.min(5,Math.floor((52-e.newen300Cast)/9)):(row===2?Math.floor(t/76)%6:row===1?Math.floor(t/95)%6:Math.floor(t/230)%6);
 const ctx=x;ctx.save();ctx.translate(px,py);ctx.imageSmoothingEnabled=true;
 ctx.fillStyle='rgba(10,30,36,.43)';ctx.beginPath();ctx.ellipse(0,4,94,22,0,0,TAU);ctx.fill();
 ctx.globalCompositeOperation='screen';ctx.strokeStyle=phase===3?'#ffe2a7':'#75ecee';ctx.globalAlpha=.34;
 ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,3,105+Math.sin(t*.006)*7,26,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.save();ctx.scale((P&&P.x<e.x)?-1:1,1);
 if(ready(images.boss)){drawSpriteFrame(ctx,images.boss,6,5,row*6+col,224,225);stats.bossDraws++}
 else {ctx.fillStyle='#348c83';ctx.beginPath();ctx.ellipse(0,-70,64,62,0,0,TAU);ctx.fill()}
 ctx.restore();
 if(casting){const u=(52-e.newen300Cast)/52;const xx=e.newen300CastX-cam.x-px,yy=e.newen300CastY-cam.y-py;
  ctx.save();ctx.strokeStyle=phase===3?'#fff09d':'#6af7ff';ctx.setLineDash([7,7]);ctx.lineWidth=3;
  ctx.globalAlpha=.3+.6*u;ctx.beginPath();ctx.ellipse(xx,yy,phase===3?138:phase===2?120:100,(phase===3?138:phase===2?120:100)*.47,0,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.restore();
 }
 ctx.restore();return true;
}
function drawMarker(e){
 const px=e.x-cam.x,py=e.y-cam.y,ctx=x;
 if(px<-130||px>W+130||py<-175||py>H+120)return true;
 const L=pos(),q=quest();ctx.save();ctx.translate(px,py);
 ctx.fillStyle='#132034a8';ctx.beginPath();ctx.ellipse(0,5,36,12,0,0,TAU);ctx.fill();
 if(e.kind==='guide'){
  // Distinct mountain guide, not a playable hero sprite.
  ctx.fillStyle='#4d3540';ctx.fillRect(-11,-45,22,33);ctx.fillStyle='#d9b386';ctx.beginPath();ctx.arc(0,-56,11,0,TAU);ctx.fill();
  ctx.fillStyle='#94794d';ctx.beginPath();ctx.moveTo(-17,-57);ctx.lineTo(0,-78);ctx.lineTo(16,-57);ctx.closePath();ctx.fill();
  ctx.fillStyle='#bb9464';ctx.fillRect(-9,-13,7,14);ctx.fillRect(5,-13,7,14);
  ctx.strokeStyle='#e0bf79';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(15,-50);ctx.lineTo(19,-1);ctx.stroke();
 }else{
  ctx.restore();if(!window.newen318Landmarks?.inside())window.newen318Landmarks?.position(ctx,'quetz',e.x,e.y,'object');ctx.save();ctx.translate(px,py);
 }
 if(distance(P,e)<280){
  ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.strokeStyle='#0c1826';ctx.lineWidth=4;
  const s=e.kind==='guide'?'Guía del Ascenso · Misión Mundo 3':q.stage>=4?'Altar liberado':'Altar de las Nubes';
  ctx.strokeText(s,0,-115);ctx.fillStyle='#ffe9b2';ctx.fillText(s,0,-115);
 }
 ctx.restore();return true;
}
const previousEntity=typeof drawEnt==='function'?drawEnt:null;
if(previousEntity)drawEnt=function(e){
 if(e?.t==='n300_marker')return drawMarker(e);
 if(e?.newen300Boss)return drawBoss(e);
 return previousEntity.apply(this,arguments);
};

function drawMountain(){
 if(!isWorld()||window.newen318Landmarks?.inside())return;const L=pos(),ctx=x,path=L.path;
 if(L.summit.x<cam.x-1400||L.entry.x>cam.x+W+1400||L.summit.y>cam.y+H+1300||L.entry.y<cam.y-1500)return;
 ctx.save();ctx.translate(-cam.x,-cam.y);ctx.lineCap='round';ctx.lineJoin='round';
 // Three layer mountain backdrop on the game's existing world canvas.
 for(let i=4;i>=0;i--){
  const ax=L.summit.x-610+i*60,ay=L.summit.y+570;
  ctx.fillStyle=['#242c3b','#313c51','#40465b','#51546a','#5c5a67'][i];
  ctx.beginPath();ctx.moveTo(ax-490,ay+790);ctx.lineTo(ax-230,ay+125);ctx.lineTo(ax+210,ay-405-i*28);ctx.lineTo(ax+590,ay+150);ctx.lineTo(ax+810,ay+820);ctx.closePath();ctx.fill();
 }
 for(let i=0;i<3;i++){
  ctx.strokeStyle=['#283044','#526070','#77858f'][i];ctx.lineWidth=[182,144,120][i];ctx.beginPath();
  path.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
 }
 ctx.strokeStyle='#79664f';ctx.lineWidth=104;ctx.beginPath();path.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
 ctx.strokeStyle='#cab48a';ctx.lineWidth=74;ctx.stroke();
 ctx.strokeStyle='rgba(255,233,191,.40)';ctx.lineWidth=12;ctx.setLineDash([8,33]);ctx.stroke();ctx.setLineDash([]);
 for(let j=0;j<path.length;j++){
  const p=path[j],r=j===path.length-1?210:26;
  if(j===path.length-1){ctx.fillStyle='#394757';ctx.beginPath();ctx.ellipse(p.x,p.y+16,r,118,0,0,TAU);ctx.fill();
   ctx.strokeStyle='#d8b67a';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(p.x,p.y+16,r-15,103,0,0,TAU);ctx.stroke();
   ctx.strokeStyle='#5ae7eb';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y+16,r-37,82,0,0,TAU);ctx.stroke();
  }else if(j%2===0){ctx.fillStyle='#344052';ctx.fillRect(p.x-15,p.y-35,30,52);ctx.fillStyle='#f5c879';ctx.fillRect(p.x-11,p.y-39,22,7);
   ctx.fillStyle='#9eebdf';ctx.fillRect(p.x-7,p.y-26,14,13);}
 }
 ctx.restore();window.newen318Landmarks?.position(ctx,'quetz',L.altar.x,L.altar.y,'floor');
}
const prevRiver=typeof drawRiver==='function'?drawRiver:null;
if(prevRiver)drawRiver=function(){const r=prevRiver.apply(this,arguments);drawMountain();return r};

// Foreground cloud opening cinematic, limited to the summit area: no permanent overlay.
const prevFX=typeof drawFx==='function'?drawFx:null;
if(prevFX)drawFx=function(){
 const ret=prevFX.apply(this,arguments),t=now()-(window.newen300CloudsAt||-1e9);
 if(isWorld()&&t>=0&&t<3900){const L=pos(),px=L.summit.x-cam.x,py=L.summit.y-cam.y,u=clamp(t/2800,0,1),gap=30+u*350;
  x.save();x.globalAlpha=.86*(1-u*.5);x.fillStyle='#c5d5df';x.shadowColor='#d4e4f9';x.shadowBlur=32;
  for(const side of [-1,1])for(let i=0;i<7;i++){x.beginPath();x.arc(px+side*(gap+i*38),py-125+Math.sin(i*2.1)*26,38+i%2*12,0,TAU);x.fill()}
  x.shadowBlur=0;x.globalCompositeOperation='screen';x.fillStyle='rgba(255,233,143,.19)';
  x.beginPath();x.moveTo(px,py-300);x.lineTo(px-125*u,py-5);x.lineTo(px+125*u,py-5);x.closePath();x.fill();x.restore();
 }
 return ret;
};

// Player-mounted serpent: one sprite painter, no duplicate baked-in hero.
const prevPose=typeof newen180MountPose==='function'?newen180MountPose:null;
if(prevPose)newen180MountPose=function(actor,moving){const p=prevPose.apply(this,arguments);
 if(actor?.tribeMount!==MOUNT)return p;
 const bob=Math.sin(now()*.008)*(moving?2.2:1.1);return {...p,riderY:-72+bob,bob,flight:true};
};
const prevMount=typeof newen180DrawMount==='function'?newen180DrawMount:null;
if(prevMount)newen180DrawMount=function(actor,moving){
 if(actor?.tribeMount!==MOUNT)return prevMount.apply(this,arguments);
 const ctx=x,im=images.mount,t=now(),u=clamp((48-(actor.mountAttackAnim||0))/48,0,1);
 const skill=(actor.mountAttackAnim||0)>0,frame=skill?18+Math.min(5,Math.floor(u*6)):moving?6+Math.floor(t/100)%6:Math.floor(t/390)%6;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.fillStyle='#14293466';ctx.beginPath();ctx.ellipse(0,7,62,13,0,0,TAU);ctx.fill();
 ctx.scale((actor.fx||1)<0?-1:1,1);
 if(ready(im)){drawSpriteFrame(ctx,im,6,4,frame,174,132);stats.mountDraws++}
 else {ctx.strokeStyle='#5ce5e1';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-36,62,30,0,0,TAU);ctx.stroke()}
 if(skill){ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle='#83faff';ctx.lineWidth=4;ctx.globalAlpha=Math.sin(Math.PI*u);
  ctx.beginPath();ctx.ellipse(47,-45,27+50*u,16+16*u,0,0,TAU);ctx.stroke();ctx.restore()}
 ctx.restore();return true;
};
const priorMountAttack=typeof newenMountAttack==='function'?newenMountAttack:null;
if(priorMountAttack)newenMountAttack=function(){
 if(!P||P.tribeMount!==MOUNT)return priorMountAttack.apply(this,arguments);
 if(!canPlay()||!newenIsRiding())return;
 if((P.mountCd||0)>0){message('La habilidad de la montura está recargando.');return}
 P.mountCd=480;P.mountAttackAnim=48;P.mountAttackKind=MOUNT;
 message('⚡ Torbellino emplumado · habilidad de Quetzalcóatl','#b6f8f8');
 const forward=P.fx||1,lateral=P.fy||0;let hits=0;
 for(const e of ent){if(e.t!=='mob'||e.dead||e.spawn>0||e.k==='llama')continue;
  const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;
  if(d>232||((dx*forward+dy*lateral)/d)<-.15)continue;
  const damage=Math.round((typeof atkV==='function'?atkV():30)*1.75+P.lvl*.60);
  e.hp-=damage;e.hit=10;hits++;
  fl.push({x:e.x,y:e.y-42,s:'-'+damage,c:'#9ffffb',t:38});
  if(e.hp<=0){e.dead=1;if(typeof onKill==='function')onKill(e)}
  if(hits>=12)break;
 }
 if(typeof newen180QueueMountSkill==='function')newen180QueueMountSkill(MOUNT,{range:232,color:'#71e8ee'});
 if(typeof newenMountButtons==='function')newenMountButtons();
};
const priorMountButtons=typeof newenMountButtons==='function'?newenMountButtons:null;
if(priorMountButtons)newenMountButtons=function(){const v=priorMountButtons.apply(this,arguments);
 if(P?.tribeMount===MOUNT){const b=document.getElementById('newenMountStrike');if(b&&!(P.mountCd>0))b.textContent='⚡ Torbellino';}
 return v;
};

const priorNextZone=typeof nextZone==='function'?nextZone:null;
if(priorNextZone)nextZone=function(){if(window.newen300SuppressNextZone)return;return priorNextZone.apply(this,arguments)};
const prevKill=typeof onKill==='function'?onKill:null;
if(prevKill)onKill=function(e){
 const selected=!!e?.newen300Boss;
 if(!selected)return prevKill.apply(this,arguments);
 window.newen300SuppressNextZone=true;
 let result;
 try{result=prevKill.apply(this,arguments)}finally{window.newen300SuppressNextZone=false}
 const q=quest();q.stage=4;q.completed=true;
 // Progress always persists, including kills caused by pets, mount skills or projectiles.
 const mission=Array.isArray(quests)?quests.find(x=>x.id===QUEST):null;
 if(mission){mission.prog=mission.goal;mission.done=true;}
 if(!P.newen300MountUnlocked){
  P.newen300MountUnlocked=true;P.world2Mounts=P.world2Mounts||{};P.world2Mounts[MOUNT]=true;
  P.tribePurchases=P.tribePurchases||{};P.tribePurchases[MOUNT+':mount']=true;
  if(!P.tribeMount){P.tribeMount=MOUNT;P.mountRiding=false}
  P.tl=P.tl||[];if(!P.tl.includes('Vencedor del Dios Primordial'))P.tl.push('Vencedor del Dios Primordial');
  stats.rewards++;
  if(typeof banner==='function')banner('a','¡LA CUMBRE HA SIDO LIBERADA!','Montura Quetzalcóatl · Recompensa garantizada');
  message('🏆 Montura Quetzalcóatl desbloqueada. Ábrela en Monturas.','#fff0a3');
 }else message('El poder de Quetzalcóatl vuelve al cielo.');
 store();return result;
};

let button;
function ensureButton(){
 if(button&&button.isConnected)return button;
 button=document.getElementById('newen300Action');if(button)return button;
 button=document.createElement('button');button.id='newen300Action';button.type='button';button.hidden=true;
 button.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:max(103px,calc(90px + env(safe-area-inset-bottom)));z-index:12090;max-width:90vw;min-height:38px;padding:8px 15px;border:2px solid #f0d096;border-radius:12px;background:#1d2b3de8;color:#fff0cd;font:800 13px system-ui;box-shadow:0 6px 18px #0009;cursor:pointer;touch-action:manipulation';
 button.addEventListener('click',act);document.body.appendChild(button);return button;
}
function updateButton(){
 const b=ensureButton(),a=nearAction(),q=isWorld()?quest():null;
 const menu=document.getElementById('ov');const visible=!!a&&(!menu||menu.hidden);
 b.hidden=!visible;
 if(!visible)return;
 b.textContent=a==='accept'?'📜 Aceptar: El ascenso de Quetzalcóatl':a==='summon'?'⚡ Invocar a Quetzalcóatl':a==='complete'?'🏆 Altar liberado':'';
 b.disabled=a==='summon'&&P.lvl<60;b.title=a==='summon'?'Requiere nivel 60 · Combate en tres fases':'Misión del Mundo 3';
}
const previousUpdate=typeof update==='function'?update:null;
if(previousUpdate)update=function(){const out=previousUpdate.apply(this,arguments);
 if(canPlay()){tick();if((typeof T==='number'&&T%12===0))updateButton()}
 else if(button)button.hidden=true;
 return out;
};
const previousWorldGo=typeof worldGo==='function'?worldGo:null;
if(previousWorldGo)worldGo=function(){const out=previousWorldGo.apply(this,arguments);if(isWorld()){ensureMission();ensureSite();store()}return out};
window.newen300World3={stats,layout,quest,ensureSite,ensureMission,accept,summon,act,nearAction,drawBoss,drawMountain,mountId:MOUNT};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureButton,{once:true});else ensureButton();
})();

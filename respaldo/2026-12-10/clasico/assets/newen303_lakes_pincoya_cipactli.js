/* NEWEN SURVIVAL V303 — Pincoya y Cipactli: lagunas del Mundo 2.
 * Charcos independientes, encuentro ALEATORIO y temporizador real de 4 horas
 * persistido por personaje. Un solo miniboss activo. No nextZone() ni contratos NPC.
 * Sprite layers: lake ripple / shadow / atlas body / cast FX; no old body behind.
 */
(function(){'use strict';
if(window.newen303Lakes)return;
const WORLD=1,REQ_LEVEL=25,COOLDOWN=4*60*60*1000,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const near=(a,b,r)=>Math.hypot((a?.x||0)-b.x,(a?.y||0)-b.y)<r;
const lakeSites=[{x:1030,y:820},{x:1750,y:2560},{x:2570,y:780},{x:3350,y:2320},{x:4420,y:1260},{x:4910,y:2750}];
const S={pincoya:{src:'assets/newen280_boss_pincoya_16.webp',cols:4,rows:4,w:154,h:175,color:'#78e8e7',name:'Pincoya, Espíritu del Lago'},cipactli:{src:'assets/newen303_cipactli_boss.webp',cols:4,rows:5,w:208,h:170,color:'#f4ab6d',name:'Cipactli, Fauces de la Laguna'}};
const images={},pets={},stats={version:303,lakes:0,spawns:0,kills:0,draws:0,petDraws:0,mountDraws:0,errors:[],ready:{}};
function loadImage(key,path){const im=new Image();im.decoding='async';im.onload=()=>{stats.ready[key]=!!im.naturalWidth};im.onerror=()=>{stats.ready[key]=false;stats.errors.push(key)};im.src=path+'?v=3173';return im}
for(const key of Object.keys(S))images[key]=loadImage(key,S[key].src);
pets.pincoya=loadImage('pet_pincoya','assets/newen303_pincoya_pet.webp');
pets.cipactli=loadImage('pet_cipactli','assets/newen303_cipactli_pet.webp');
const mount=loadImage('mount_cipactli','assets/newen303_cipactli_mount.webp');
const ready=im=>!!im?.complete&&im.naturalWidth>0;
if(typeof BOSS==='object'){
  BOSS.cipactli={n:'Cipactli',a:'beast',c:'#394e50',ec:'#d7926f',s:1.15,tier:1};
  if(BOSS.pincoya)BOSS.pincoya.n='Pincoya, Espíritu del Lago';
}
if(typeof BOSS_ELEMENT==='object'){BOSS_ELEMENT.cipactli='agua';BOSS_ELEMENT.pincoya='agua'}
if(typeof PETS==='object'){
  PETS.cipactli={n:'Cría de Cipactli',cost:0,skills:['Mordisco de marea']};
  if(PETS.pincoya){PETS.pincoya.n='Espíritu de Pincoya';PETS.pincoya.cost=0;PETS.pincoya.skills=['Canto del lago'];}
}
if(typeof PET_STAR_BASE==='object'){PET_STAR_BASE.cipactli=2;PET_STAR_BASE.pincoya=2}
if(typeof NEWEN180_MOUNTS!=='undefined'&&!NEWEN180_MOUNTS.includes('cipactli'))NEWEN180_MOUNTS.push('cipactli');
if(typeof PET_PORTRAITS==='object')PET_PORTRAITS.cipactli=['#40515d','🐊'];
if(typeof DARK_MYTH_ART==='object'){
  DARK_MYTH_ART.pincoya='assets/newen303_pincoya_pet_icon.jpg';
  DARK_MYTH_ART.cipactli='assets/newen303_cipactli_pet_icon.jpg';
}
const sstate=new WeakMap(),hazards=[];
function getData(){
  if(typeof P==='undefined'||!P)return null;
  let d=P.newen303;
  if(!d||d.version!==303){
    d={version:303,site:Math.floor(Math.random()*lakeSites.length),nextAt:0,rolls:0,active:null,wins:{pincoya:0,cipactli:0},petsClaimed:{},mountClaimed:false};
    P.newen303=d;
  }
  d.wins=d.wins||{pincoya:0,cipactli:0};d.petsClaimed=d.petsClaimed||{};
  d.site=clamp(d.site,0,lakeSites.length-1);d.nextAt=Math.max(0,Number(d.nextAt)||0);
  return d;
}
function inWorld(){return !!P&&gw===WORLD}
function safePos(p){
  if(typeof inRiver==='function'&&inRiver(p.x,p.y,55))return false;
  if(typeof newenVillageInside==='function'&&newenVillageInside(p.x,p.y,195))return false;
  return true;
}
let points=null;
function puddles(){
 if(!points){points=lakeSites.map((s,i)=>{
  let p={x:s.x,y:s.y};
  if(!safePos(p))for(let j=1;j<=14;j++){
    const a=j*2.39996+i,rad=70+(j%5)*62;
    const q={x:clamp(s.x+Math.cos(a)*rad,160,WW-160),y:clamp(s.y+Math.sin(a)*rad,170,WH-160)};
    if(safePos(q)){p=q;break}
  }
  return p;
 });stats.lakes=points.length;}
 return points;
}
function remaining(){const d=getData();return d?Math.max(0,d.nextAt-Date.now()):0}
function worldBossAlive(){return !!ent?.some(e=>e.newen303Encounter&&!e.dead&&e.hp>0)}
function spawnAt(index=0,forcedKey=null){
 if(!inWorld()||state!=='play'||(typeof room!=='undefined'&&room)||worldBossAlive())return false;
 const d=getData();if(!d||remaining()>0||P.lvl<REQ_LEVEL)return false;
 const p=puddles()[index];if(!p||!near(P,p,140))return false;
 if(typeof mk!=='function')return false;
 const key=forcedKey|| (Math.random()<.5?'pincoya':'cipactli');
 const lv=Math.max(REQ_LEVEL,P.lvl),e=mk(key,Math.max(1,lv-3),1);
 e.k=key;e.tier=1;e.x=p.x+(key==='cipactli'?35:-25);e.y=p.y-12;
 e.hp=e.mhp=Math.round((840+lv*64)*(key==='cipactli'?1.18:1));
 e.dmg=Math.round(10+lv*.95);e.sp=key==='cipactli'?1.12:.85;e.cd=70;e.zc=150;e.spawn=65;e.sz=1.35;
 e.newen303Encounter=true;e.newen303Cast=0;e.newen303ImpactAt=-1;e.newen303Handled=false;
 ent.push(e);
 d.active=key;d.site=index;d.rolls=(d.rolls||0)+1;d.nextAt=Date.now()+COOLDOWN;
 stats.spawns++;if(typeof save==='function')save();
 if(typeof banner==='function')banner('a','¡LAS AGUAS DESPIERTAN!',S[key].name+' · El charco se renovará en 4 horas');
 if(typeof say==='function')say('⚠️ '+S[key].name+' emerge del lago. ¡Prepárate!','#f0d0a7');
 return true;
}
function reward(e){
 const d=getData();if(!d||e.newen303Handled)return false;
 e.newen303Handled=true;d.active=null;d.wins[e.k]=(d.wins[e.k]||0)+1;
 // Nueva localización aleatoria cada ciclo; el tiempo corre desde la victoria.
 d.nextAt=Math.max(d.nextAt,Date.now()+COOLDOWN);
 d.site=(d.site+1+Math.floor(Math.random()*(lakeSites.length-1)))%lakeSites.length;
 if(typeof kills!=='undefined')kills++;
 if(typeof P.minibossesDefeated==='number')P.minibossesDefeated++;
 if(typeof gainXp==='function')gainXp(Math.round(350+P.lvl*24),'combat');
 if(typeof dropAt==='function')dropAt(e,e.k==='cipactli'?'cuero':'maqui',2);
 if(typeof PETS==='object'){
  P.pets=Array.isArray(P.pets)?P.pets:[];P.petStars=P.petStars||{};
  if(!P.pets.includes(e.k)){P.pets.push(e.k);P.petStars[e.k]=2;P.pa=P.pa||e.k;d.petsClaimed[e.k]=true;
    if(typeof say==='function')say('🐾 ¡Nueva mascota! '+PETS[e.k].n,'#a0ffea');}
 }
 if(e.k==='cipactli'&&!d.mountClaimed){
  d.mountClaimed=true;P.world2Mounts=P.world2Mounts||{};P.world2Mounts.cipactli=true;
  if(!P.tribeMount){P.tribeMount='cipactli';P.mountRiding=false}
  if(typeof say==='function')say('🐊 ¡Montura Cipactli desbloqueada! Abre Monturas para equiparla.','#ffe2a0');
 }
 if(typeof banner==='function')banner('a','¡GUARDIÁN DEL LAGO DERROTADO!',(e.k==='cipactli'?'Mascota + montura':'Mascota')+' · próximo charco en 4 horas');
 stats.kills++;hazards.length=0;if(typeof save==='function')save();return true;
}
function specialSkill(e){
 if(!e?.newen303Encounter)return false;
 const at=typeof T==='number'?T:0;
 e.newen303Cast=56;e.newen303ImpactAt=at+42;
 hazards.push({boss:e,at:at+42,x:P.x,y:P.y,r:e.k==='cipactli'?90:110,done:false,key:e.k});
 if(typeof say==='function')say(e.k==='cipactli'?'⚠️ ¡Embestida de Cipactli!':'⚠️ ¡Torbellino de Pincoya!','#a9edff');
 return true;
}
function tick(){
 if(!inWorld()||state!=='play'||(typeof room!=='undefined'&&room))return;
 const d=getData();if(!d)return;
 if((T%25)===0){
  const alive=ent?.find(e=>e.newen303Encounter&&!e.dead&&e.hp>0);
  if(d.active&&!alive)d.active=null; // reloading a saved character cannot leave a ghost boss
  if(!alive&&remaining()===0&&P.lvl>=REQ_LEVEL){const site=d.site;
    if(near(P,puddles()[site],135))spawnAt(site);}
 }
 const now=typeof T==='number'?T:0;
 for(const h of hazards){if(h.done||now<h.at)continue;h.done=true;
  if(h.boss&&!h.boss.dead&&state==='play'&&Math.hypot(P.x-h.x,P.y-h.y)<h.r){
    if(typeof hurt==='function')hurt(Math.max(4,Math.round(h.boss.dmg*.72)));
  }
  if(typeof fxs!=='undefined')fxs.push({k:'ring',x:h.x,y:h.y,t:0,m:28,r:h.r,c:h.key==='pincoya'?'#72ddec':'#eab08a',lw:5});
 }
 for(let i=hazards.length-1;i>=0;i--)if(hazards[i].done||hazards[i].at<now-80)hazards.splice(i,1);
 for(const e of ent)if(e.newen303Encounter&&e.newen303Cast>0)e.newen303Cast--;
}
function puddlePaint(){
 if(!inWorld()||!x||!cam)return;
 const d=getData(),t=performance.now()*.001,active=d?.site??0,available=remaining()===0;
 for(const [i,p] of puddles().entries()){
  const sx=p.x-cam.x,sy=p.y-cam.y;
  if(sx<-225||sx>W+225||sy<-160||sy>H+165)continue;
  x.save();x.translate(sx,sy);x.fillStyle='rgba(7,33,41,.22)';x.beginPath();x.ellipse(0,4,118,58,-.12,0,TAU);x.fill();
  const g=x.createRadialGradient(-16,-10,8,0,0,104);g.addColorStop(0,'rgba(172,243,239,.55)');g.addColorStop(.30,'rgba(91,185,200,.54)');g.addColorStop(.72,'rgba(28,100,128,.62)');g.addColorStop(1,'rgba(15,62,86,.72)');
  x.fillStyle=g;x.beginPath();x.ellipse(0,0,98,47,-.12,0,TAU);x.fill();
  x.strokeStyle='rgba(232,251,247,.42)';x.lineWidth=2;x.beginPath();x.ellipse(0,-1,90,40,-.12,0,TAU);x.stroke();
  for(let j=0;j<4;j++){const grow=((t*.19+j*.27)%1),rr=22+grow*72;
    x.globalAlpha=.18*(1-grow);x.strokeStyle=j%2?'#aef1f2':'#59b4d2';x.lineWidth=2.5-j*.35;
    x.beginPath();x.ellipse(Math.sin(j*1.7+t)*6,0,rr,rr*.43,-.12,0,TAU);x.stroke();}
  x.globalAlpha=1;x.strokeStyle='rgba(255,255,255,.13)';x.lineWidth=1.1;
  for(let k=0;k<3;k++){x.beginPath();x.moveTo(-52+k*14,-8+k*4);x.quadraticCurveTo(-10+k*12,-15+k*4,36+k*10,-9+k*4);x.stroke();}
  if(i===active&&available&&P.lvl>=REQ_LEVEL){
    x.strokeStyle='#d7ffff';x.shadowColor='#84e7ee';x.shadowBlur=14;x.lineWidth=3;
    x.beginPath();x.ellipse(0,-1,103,50,0,0,TAU);x.stroke();x.shadowBlur=0;
  }
  if(near(P,p,170)){
    x.font='bold 12px system-ui';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#102330';
    const label=P.lvl<REQ_LEVEL?'Charco ancestral · Nv '+REQ_LEVEL:i!==active?'Laguna en reposo':available?'⚠️ Laguna agitada · Acércate':`Resurge en ${Math.ceil(remaining()/60000)} min`;
    x.strokeText(label,0,-69);x.fillStyle='#d6faff';x.fillText(label,0,-69);
  }
  x.restore();
 }
 for(const h of hazards){const sx=h.x-cam.x,sy=h.y-cam.y,r=h.r;
  if(h.done)continue;
  const u=clamp(1-(h.at-T)/42,0,1);x.save();x.globalAlpha=.25+.45*u;
  x.strokeStyle=h.key==='pincoya'?'#89dfff':'#f6a182';x.lineWidth=2+u*4;
  x.beginPath();x.ellipse(sx,sy,r,r*.65,0,0,TAU);x.stroke();x.restore();
 }
}
function frameInfo(e){
 let s=sstate.get(e);const t=performance.now();if(!s){s={x:e.x,y:e.y,cd:e.cd||0,hp:e.hp||0,hit:e.hit||0,at:-1e7,hurt:-1e7,step:0,face:1};sstate.set(e,s)}
 const motion=Math.hypot(e.x-s.x,e.y-s.y)>.15;
 if((e.cd||0)>(s.cd||0)+7)s.at=t;
 if((e.hit||0)>(s.hit||0)+1||e.hp<s.hp-3)s.hurt=t;
 if(Math.abs(P.x-e.x)>17&&t-s.at>500)s.face=P.x<e.x?-1:1;
 s.step+=motion?.34:.07;s.x=e.x;s.y=e.y;s.cd=e.cd||0;s.hit=e.hit||0;s.hp=e.hp||0;
 return {s,t,motion};
}
function drawBoss(e){
 const cfg=S[e.k];if(!cfg)return false;
 const im=images[e.k],px=e.x-cam.x,py=e.y-cam.y;
 if(px<-300||px>W+300||py<-310||py>H+165)return true;
 const f=frameInfo(e),t=f.t,s=f.s,g=window.Newen18209Boss?.travel(e,Math.round(t/16.667));let row=0,col=0;
 if((e.newen303Cast||0)>0){row=3;col=clamp(Math.floor((56-e.newen303Cast)/12),0,cfg.cols-1);}
 else if(t-s.at<660){row=2;col=clamp(Math.floor((t-s.at)/660*cfg.cols),0,cfg.cols-1);}
 else if(t-s.hurt<280){row=e.k==='pincoya'?2:4;col=clamp(Math.floor((t-s.hurt)/280*cfg.cols),0,cfg.cols-1);}
 else if(g?g.moving:f.motion){row=1;col=Math.floor(g?g.distance/5:s.step)%cfg.cols;}
 else{row=0;col=Math.floor(t/340)%cfg.cols;}
 const human=e.k==='pincoya',perspective=.85+.35*clamp(e.y/Math.max(1,WH),0,1);
 const h=human?75*perspective/(194/245):cfg.h;
 const w=human?h*(220/245):cfg.w;
 const footOffset=human?h*(1-231/245):8,visibleH=human?75*perspective:cfg.h;
 x.save();x.translate(px,py);x.fillStyle='rgba(14,32,41,.29)';x.beginPath();x.ellipse(0,3,w*.32,9,0,0,TAU);x.fill();
 if((e.newen303Cast||0)>0){x.strokeStyle=cfg.color;x.globalAlpha=.5;x.lineWidth=2.5;x.beginPath();x.ellipse(0,2,w*.42,16,0,0,TAU);x.stroke();x.globalAlpha=1;}
 x.scale(s.face,1);x.imageSmoothingEnabled=true;
 if(ready(im)){
   const cw=im.naturalWidth/cfg.cols,ch=im.naturalHeight/cfg.rows;
   x.drawImage(im,col*cw,row*ch,cw,ch,-w/2,-h+footOffset,w,h);stats.draws++;
 }else{ x.strokeStyle=cfg.color;x.lineWidth=3;x.beginPath();x.ellipse(0,-h*.4,w*.35,h*.30,0,0,TAU);x.stroke();}
 x.restore();
 if(e.mhp>0){const bw=human?76:118,by=py-visibleH-4;x.save();x.fillStyle='#142332';x.fillRect(px-bw/2,by,bw,7);
  x.fillStyle=cfg.color;x.fillRect(px-bw/2+1,by+1,clamp(e.hp/e.mhp,0,1)*(bw-2),5);
  x.font='bold 12px system-ui';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#13212e';x.strokeText(cfg.name,px,by-6);x.fillStyle='#e8e4c6';x.fillText(cfg.name,px,by-6);x.restore();}
 return true;
}
function drawPet(e){
 if(e.k!=='pincoya'&&e.k!=='cipactli')return false;
 const im=pets[e.k];if(!im||!ready(im))return true;
 const xx=e.x-cam.x,yy=e.y-cam.y;if(xx<-120||xx>W+120||yy<-135||yy>H+135)return true;
 const t=performance.now(),elapsed=t-(e.attackAt||-1e8),attack=elapsed>=0&&elapsed<510;
 let row=0,col=0;
 if(attack){row=2;col=clamp(Math.floor(elapsed/510*4),0,3);}else{row=Math.hypot(e.x-P.x,e.y-P.y)>30?1:0;col=Math.floor(t/240)%4;}
 const w=e.k==='cipactli'?52:45,h=e.k==='cipactli'?52:51,fw=im.naturalWidth/4,fh=im.naturalHeight/3;
 x.save();x.translate(xx,yy);x.scale(e.fx<0?-1:1,1);x.fillStyle='rgba(8,23,32,.25)';x.beginPath();x.ellipse(0,3,w*.35,4,0,0,TAU);x.fill();
 x.drawImage(im,col*fw,row*fh,fw,fh,-w/2,-h+6,w,h);
 if(attack&&elapsed>150&&elapsed<350){x.strokeStyle='#9de9ff';x.globalAlpha=.58;x.lineWidth=2;x.beginPath();x.arc(w*.3,-h*.5,12,0,TAU);x.stroke();}x.restore();stats.petDraws++;return true;
}
const oldDraw=typeof drawEnt==='function'?drawEnt:null;
if(oldDraw)drawEnt=function(e){
 if(e?.t==='pet'&&(e.k==='pincoya'||e.k==='cipactli'))return drawPet(e);
 if(e?.t==='mob'&&!e.dead&&e.hp>0&&(e.newen303Encounter||e.k==='pincoya'))return drawBoss(e);
 return oldDraw.apply(this,arguments);
};
const oldSkill=typeof bossSkill==='function'?bossSkill:null;
if(oldSkill)bossSkill=function(e){if(e?.newen303Encounter)return specialSkill(e);return oldSkill.apply(this,arguments)};
const oldKill=typeof onKill==='function'?onKill:null;
if(oldKill)onKill=function(e){if(e?.newen303Encounter){reward(e);return;}return oldKill.apply(this,arguments)};
const oldUpdate=typeof update==='function'?update:null;
if(oldUpdate)update=function(){const v=oldUpdate.apply(this,arguments);tick();return v};
const oldTerrain=typeof newen181DrawTerrain==='function'?newen181DrawTerrain:null;
if(oldTerrain)newen181DrawTerrain=function(){const r=oldTerrain.apply(this,arguments);puddlePaint();return r};
const oldGen=typeof gen==='function'?gen:null;
if(oldGen)gen=function(){const r=oldGen.apply(this,arguments);points=null;if(inWorld())puddles();return r};
const oldLoad=typeof loadGame==='function'?loadGame:null;
if(oldLoad)loadGame=function(){const r=oldLoad.apply(this,arguments);if(P){const d=getData();if(d)d.active=null;}points=null;return r};
const prevPose=typeof newen180MountPose==='function'?newen180MountPose:null;
if(prevPose)newen180MountPose=function(actor,moving){const p=prevPose.apply(this,arguments);if(actor?.tribeMount==='cipactli')return {...p,riderY:-70+(p.bob||0),flight:false};return p};
const prevMount=typeof newen180DrawMount==='function'?newen180DrawMount:null;
if(prevMount)newen180DrawMount=function(actor,moving){
 if(actor?.tribeMount!=='cipactli')return prevMount.apply(this,arguments);
 const w=189,h=135,now=performance.now();let r=0,c=0;
 if(actor.mountAttackAnim>0){r=2;c=clamp(Math.floor((48-actor.mountAttackAnim)/12),0,3)}
 else if(moving){r=1;c=Math.floor(now/115)%4}else{r=0;c=Math.floor(now/460)%4}
 x.save();x.fillStyle='rgba(8,20,28,.26)';x.beginPath();x.ellipse(0,6,w*.31,7,0,0,TAU);x.fill();
 x.scale((actor.fx||1)<0?-1:1,1);
 if(ready(mount)){
  const fw=mount.naturalWidth/4,fh=mount.naturalHeight/4;
  x.drawImage(mount,c*fw,r*fh,fw,fh,-w/2,-h+11,w,h);stats.mountDraws++;
 }else{x.strokeStyle='#c17f59';x.beginPath();x.ellipse(0,-h*.45,w*.36,h*.28,0,0,TAU);x.stroke();}
 if(actor.mountAttackAnim>0){const u=1-actor.mountAttackAnim/48;x.strokeStyle='#93e6fa';x.globalAlpha=.7*Math.sin(Math.PI*u);x.lineWidth=4;
  x.beginPath();x.ellipse(w*.20,-45,20+65*u,10+18*u,0,-1.5,1.4);x.stroke();}
 x.restore();return true;
};
const oldStock=typeof genStock==='function'?genStock:null;
if(oldStock)genStock=function(){const r=oldStock.apply(this,arguments);stock=stock.filter(i=>i.pet!=='pincoya'&&i.pet!=='cipactli');return r};
window.newen303Lakes={version:303,stats,data:getData,remaining,puddles,spawnAt,reward,constants:{world:WORLD,minLevel:REQ_LEVEL,cooldownMs:COOLDOWN},loaded:()=>({...stats.ready})};
})();

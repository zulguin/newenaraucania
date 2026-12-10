/* Newen Survival V244 · Chalo, Mochila Camping y título MOCHILERO */
(function(){
'use strict';
if(window.newen244ChaloReady)return;window.newen244ChaloReady=true;

const TITLE='MOCHILERO';
const ACH_ID='camping_bag';
const MAIN_SRC='assets/newen244_chalo_main.webp';
const SPLIT_SRC='assets/newen244_chalo_split.webp';
const BAG_SRC='assets/newen244_bag_camping.webp';
const ATLAS=new Image();ATLAS.decoding='async';ATLAS.src='assets/newen3174_chalo_16.webp';
const MAIN_IMG=new Image();MAIN_IMG.decoding='async';MAIN_IMG.src=MAIN_SRC;
const SPLIT_IMG=new Image();SPLIT_IMG.decoding='async';SPLIT_IMG.src=SPLIT_SRC;

if(typeof NAMES==='object'){
  NAMES.chalo='Chalo';
  NAMES.chalo_split='Chalo dividido';
}
if(typeof BL==='object')BL.chalo='Chalo, el Compañero Mochilero, recorre las cuevas con una enorme carga de provisiones. Cuando ve peligrar su aventura se divide en dos viajeros menores para defender su tesoro.';
if(typeof BT==='object')BT.chalo=TITLE;

function ensureTitleArray(){
  if(!window.P)return [];
  if(!Array.isArray(P.tl))P.tl=[];
  return P.tl;
}
function ensureData(){
  if(!window.P)return {encounters:0,defeated:0,achievement:false,rewarded:false};
  if(!P.newen244 || typeof P.newen244!=='object')P.newen244={encounters:0,defeated:0,achievement:false,rewarded:false};
  if(!Array.isArray(P.tl))P.tl=[];
  return P.newen244;
}
function ready(img){return !!(img&&img.complete&&img.naturalWidth>0&&img.naturalHeight>0)}
function rewardFx(col1='#ffd23a',col2='#c5ffcf'){
  if(!window.P||!Array.isArray(window.fxs))return;
  fxs.push({k:'burst',x:P.x,y:P.y-20,t:0,m:34,n:18,r:96,c:col1},{k:'ring',x:P.x,y:P.y-6,t:0,m:28,r:120,c:col2,lw:8});
}
function getMoneyText(v){
  try{return typeof money==='function'?money(v):String(v)+' cobre';}
  catch(_){return String(v)+' cobre';}
}
function hasCampingBackpack(){
  if(!window.P)return false;
  const match=it=>!!(it&&it.type==='backpack'&&(it.bagTier==='camping'||it.k==='camping'||/mochila\s+camping/i.test(it.n||'')));
  if(Array.isArray(P.bag)&&P.bag.some(match))return true;
  if(Array.isArray(P.backpacks)&&P.backpacks.some(match))return true;
  if(Array.isArray(P.newen243Bags)&&P.newen243Bags.some(match))return true;
  if(Array.isArray(P.newen243Inbox)&&P.newen243Inbox.some(match))return true;
  return false;
}
function campingBagItem(){
  return {
    n:'Mochila Camping',
    s:'bag',
    k:'camping',
    b:30,
    g:4,
    lvl:1,
    type:'backpack',
    bagTier:'camping',
    slots:30,
    origin:'chalo-'+Date.now()+'-'+Math.floor(Math.random()*1e6),
    desc:'Mochila única de camping. Aporta 30 slots cuando se equipa.'
  };
}
function addCampingBag(){
  const item=campingBagItem();
  if(typeof storeItem==='function')storeItem(item);
  else {P.bag=P.bag||[];P.bag.push(item);}
  return item;
}
function unlockCampingAchievement(){
  const data=ensureData();
  const titles=ensureTitleArray();
  if(!titles.includes(TITLE))titles.push(TITLE);
  P.title=TITLE;
  const first=!data.achievement;
  data.achievement=true;
  if(first){
    if(typeof banner==='function')banner('a','¡LOGRO DESBLOQUEADO!','Mochila Camping · Título «'+TITLE+'»');
    if(typeof say==='function')say('🏅 Nuevo título: '+TITLE,'#ffd23a');
  }
}
function grantChaloRewards(finalKill){
  if(!window.P)return;
  const data=ensureData();
  data.defeated=(data.defeated||0)+1;
  const firstReward=!data.rewarded && !hasCampingBackpack();
  unlockCampingAchievement();
  rewardFx('#ffd88b','#ffe7a6');
  if(firstReward){
    addCampingBag();
    data.rewarded=true;
    if(typeof say==='function')say('🎒 Obtuviste la Mochila Camping única (+30 slots).','#ffe29a');
  }else{
    const cu=Math.round(220+((P.lvl||1)*18));
    P.cu=(P.cu||0)+cu;
    if(typeof say==='function')say('🪙 Chalo dejó provisiones y monedas: '+getMoneyText(cu),'#ffe29a');
  }
  if(typeof gainXp==='function')gainXp(36+(P.lvl||1)*2,'combat');
  if(typeof save==='function')save();
}

const baseItemPortrait=window.itemPortrait;
window.itemPortrait=function(it){
  if(it&&it.type==='backpack'&&(it.bagTier==='camping'||it.k==='camping'||/mochila\s+camping/i.test(it.n||'')))return BAG_SRC;
  return typeof baseItemPortrait==='function'?baseItemPortrait.apply(this,arguments):'';
};

const baseAchList=window.achList;
window.achList=function(){
  const prev=typeof baseAchList==='function'?baseAchList.apply(this,arguments):'';
  const ok=!!(window.P&&P.newen244&&P.newen244.achievement);
  const desc='Derrota a Chalo en una cueva y consigue la Mochila Camping única de 30 slots.';
  if(ok)return prev+`<div class="mission-card completed"><div class="mission-icon">🏕️</div><div class="mission-body"><div class="mission-head"><strong>Mochila Camping</strong><span>COMPLETO</span></div><div class="mission-desc">${desc}</div><div class="mission-reward">🎒 Recompensa automática · Título «${TITLE}»</div></div></div>`;
  return prev+`<div class="mission-card"><div class="mission-icon">🏕️</div><div class="mission-body"><div class="mission-head"><strong>Mochila Camping</strong><span>ESPECIAL</span></div><div class="mission-desc">${desc}</div><div class="mission-progress"><i style="width:0%"></i></div><div class="mission-reward">Recompensa: Mochila Camping (+30 slots) · título «${TITLE}»</div><div class="mission-foot"><small>Busca a Chalo en las cuevas de los mundos 1-4</small></div></div></div>`;
 };

function inSpecialCave(){
  return !!(window.newen234CaveState&&window.newen234CaveState.inside)||!!(window.newen233CaveState&&window.newen233CaveState.inside);
}
function caveRun(){
  return (window.newen234CaveState&&window.newen234CaveState.inside)||(window.newen233CaveState&&window.newen233CaveState.inside)||null;
}
function chaloAlive(){
  return Array.isArray(window.ent)&&ent.some(e=>e&&e.t==='mob'&&!e.dead&&(e.k==='chalo'||e.k==='chalo_split'));
}
function spawnChalo(){
  if(!window.P||!Array.isArray(window.ent)||chaloAlive())return;
  const data=ensureData();
  const spots=ent.filter(e=>e&&((e.newen234Enemy&&e.t==='mob')||e.newen234Cache)).map(e=>({x:e.x,y:e.y}));
  const anchor=spots.length?spots[Math.floor(Math.random()*spots.length)]:{x:P.x,y:P.y-150};
  const lvl=Math.max(10,(P.lvl||1)+2+Math.max(0,(window.gw||0))*2);
  const hp=Math.round(190+lvl*30);
  const id='chalo-'+Date.now()+'-'+Math.floor(Math.random()*99999);
  ent.push({
    t:'mob',k:'chalo',lvl,tier:0,hp,mhp:hp,dmg:Math.round(14+lvl*1.85),sp:0.82+Math.max(0,(window.gw||0))*0.04,
    sz:1.42,cd:85,hit:0,spawn:0,zc:150,x:anchor.x,y:anchor.y-24,born:Date.now(),newen244Chalo:true,
    newen3174NextUlt:180,newen244NoRandomBag:true,newen244PackId:id,newen244Story:'Compañero mochilero'
  });
  data.encounters=(data.encounters||0)+1;
  if(typeof banner==='function')banner('q','¡OE, MOCHILA KAMPING!','Chalo, el Compañero Mochilero, apareció en la cueva');
  if(typeof say==='function')say('🎒 Chalo grita: ¡Oe, mochila kamping!','#ffe29a');
  rewardFx('#c5f0a8','#ffe7a6');
  if(typeof save==='function')save();
}
function maybeSpawnInCave(){
  if(!window.P||state!=='play'||!inSpecialCave())return;
  const run=caveRun();
  if(!run||run.newen244Checked)return;
  run.newen244Checked=true;
  const world=Math.max(0,Math.min(3,(window.gw||0)|0));
  const chance=[0.20,0.24,0.28,0.32][world];
  if(Math.random()<=chance)spawnChalo();
}
function splitChalo(e){
  if(!window.P||!Array.isArray(window.ent)||!e||e.dead||e.newen244SplitDone)return;
  e.newen244SplitDone=true;
  e.dead=1;
  const baseHp=Math.max(90,Math.round(e.mhp*0.36));
  for(let i=0;i<2;i++){
    ent.push({
      t:'mob',k:'chalo_split',lvl:e.lvl,tier:0,hp:baseHp,mhp:baseHp,dmg:Math.max(8,Math.round(e.dmg*.72)),sp:Math.min(1.25,(e.sp||.8)*1.18),
      sz:1.02,cd:38+i*10,hit:0,spawn:0,zc:150,x:e.x+(i?46:-46),y:e.y+16,born:Date.now(),newen244Chalo:true,
      newen244SplitChild:true,newen3174NextUlt:250+i*90,newen244NoRandomBag:true,newen244PackId:e.newen244PackId
    });
  }
  if(Array.isArray(window.fxs))fxs.push({k:'burst',x:e.x,y:e.y-22,t:0,m:26,n:12,r:76,c:'#c7f3a0'},{k:'ring',x:e.x,y:e.y-4,t:0,m:24,r:92,c:'#efe0b7',lw:7});
  if(typeof say==='function')say('⚠️ ¡Oe, mochila kamping! Chalo se dividió en 2.','#ffdd9d');
  if(typeof banner==='function')banner('q','¡CHALO SE DIVIDE!','¡Oe, mochila kamping! · Dos mochileros siguen peleando');
  if(typeof window.shake==='number')window.shake=Math.max(window.shake||0,10);
  ent=ent.filter(v=>!v.dead);
}
function postUpdateChalo(){
  if(!Array.isArray(window.ent)||!window.P||state!=='play'||(typeof newenMenuPaused==='function'&&newenMenuPaused()))return;
  maybeSpawnInCave();
  for(const e of ent.slice()){
    if(!e||e.dead||!e.newen244Chalo)continue;
    if(e.newen3174Ult>0){
      e.newen3174Ult--; e.cd=Math.max(e.cd||0,15);
      if(e.newen3174Ult===16){
        const radius=e.k==='chalo'?100:65;
        if(Array.isArray(window.fxs))fxs.push({k:'burst',x:e.x,y:e.y-8,t:0,m:24,n:15,r:radius,c:'#a9ed73'},{k:'ring',x:e.x,y:e.y,t:0,m:24,r:radius,c:'#c6ff9b',lw:5});
        if(Math.hypot(P.x-e.x,P.y-e.y)<radius&&typeof hurt==='function')hurt(e.dmg*1.35);
      }
      if(e.newen3174Ult===0){e.sp=e.newen3174Speed; e.newen3174NextUlt=e.k==='chalo'?270:340;}
    }else{
      e.newen3174NextUlt=Math.max(0,(e.newen3174NextUlt??200)-1);
      if(e.newen3174NextUlt===0&&Math.hypot(P.x-e.x,P.y-e.y)<120){
        e.newen3174Ult=48;e.newen3174Speed=e.sp;e.sp=0;e.cd=Math.max(e.cd||0,64);
        if(Array.isArray(window.fxs))fxs.push({k:'ring',x:e.x,y:e.y,t:0,m:32,r:e.k==='chalo'?100:65,c:'#a4e86c',lw:3});
      }
    }
  }
  for(const e of ent.slice()){
    if(!e||e.t!=='mob'||e.k!=='chalo'||e.dead||e.newen244SplitDone)continue;
    if(e.hp>0&&e.hp<=Math.max(1,e.mhp*0.28)){splitChalo(e);break;}
  }
}

const baseUpdate=window.update;
window.update=function(){
  const r=typeof baseUpdate==='function'?baseUpdate.apply(this,arguments):undefined;
  try{postUpdateChalo();}catch(err){console.warn('V244 Chalo update:',err);}
  return r;
};

function drawShadow(px,py,s,z){
  x.save();
  x.globalAlpha=.24;x.fillStyle='#141b28';x.beginPath();x.ellipse(px+11*s,py+5*s,Math.max(9,18*z)*s,Math.max(4,7*z)*s,-.18,0,Math.PI*2);x.fill();
  x.globalAlpha=.18;x.fillStyle='#000c13';x.beginPath();x.ellipse(px,py+2,13*z*s,5*z*s,0,0,Math.PI*2);x.fill();
  x.restore();
}
const chaloVisual=new WeakMap();
function drawChaloEntity(e){
  const px=e.x-cam.x+(window.shake?R(-shake,shake)*.3:0),py=e.y-cam.y,s=.85+.35*(e.y/WH);
  if(py<-140||py>H+80||px<-140||px>W+140)return;
  if(e.t==='mob'&&typeof window.newen222ObserveEnemy==='function')window.newen222ObserveEnemy(e);
  drawShadow(px,py,s,e.sz||1);
  x.save();
  x.translate(px,py);x.scale(s,s);
  const now=performance.now();let v=chaloVisual.get(e);if(!v){v={x:e.x,y:e.y,cd:e.cd||0,at:-10000,face:1,move:0};chaloVisual.set(e,v);}
  const dx=e.x-v.x,dy=e.y-v.y;v.move=v.move*.75+Math.min(1,Math.hypot(dx,dy)/1.5)*.25;if(Math.abs(dx)>.1)v.face=dx<0?-1:1;else if(window.P&&Math.abs(P.x-e.x)>12)v.face=P.x<e.x?-1:1;if(e.newen3174AttackAt&&e.newen3174AttackAt!==v.lastAttack){v.at=e.newen3174AttackAt;v.lastAttack=e.newen3174AttackAt;}v.x=e.x;v.y=e.y;v.cd=e.cd||0;
  const u=(now-v.at)/560,blow=u>=0&&u<1?Math.sin(Math.PI*u):0;
  const z=e.sz||1,bob=Math.sin(now*.012)*(.7+v.move*2.3),sc=e.spawn>0?Math.max(.05,(100-e.spawn)/60):1;
  x.scale(z*sc,z*sc);x.scale(v.face,1);
  const img=e.k==='chalo_split'?SPLIT_IMG:MAIN_IMG;
  if(ready(ATLAS)){
    const phase=e.newen3174Ult>0?3: u>=0&&u<1?2:v.move>.12?1:0;
    const frame=phase===3?Math.min(3,Math.floor((48-e.newen3174Ult)/12)):phase===2?Math.min(3,Math.floor(u*4)):Math.floor(now/(phase===1?105:240)+(e.born||0)%7)%4;
    const h=e.k==='chalo'?132:106;
    x.imageSmoothingEnabled=true;x.drawImage(ATLAS,frame*320,phase*320,320,320,-h/2,-h,h,h);
  }else if(ready(img)){
    const baseH=e.k==='chalo'?126:115;
    const h=baseH,w=h*img.naturalWidth/img.naturalHeight;
    x.imageSmoothingEnabled=true;
    x.drawImage(img,-w/2,-h,w,h);
  }else{
    x.fillStyle=e.k==='chalo'?'#70874a':'#6a5b58';x.fillRect(-24,-58,48,58);
    x.fillStyle='#efe1bc';x.fillRect(-11,-71,22,18);
  }
  if(e.hit>0){x.save();x.globalAlpha=.28;x.strokeStyle='#ffe7b1';x.lineWidth=2;x.strokeRect(-30,-80,60,88);x.restore();}
  x.restore();
  const barW=(e.k==='chalo'?56:48)*(e.sz||1),barY=py-(e.k==='chalo'?110:102)*(e.sz||1)*s;
  x.fillStyle='rgba(0,0,0,.64)';x.fillRect(px-barW/2,barY,barW,6);
  x.fillStyle=e.k==='chalo'?'#d6802e':'#b85c41';x.fillRect(px-barW/2,barY,barW*Math.max(0,e.hp)/Math.max(1,e.mhp),6);
  x.textAlign='center';x.lineWidth=3;x.strokeStyle='#000';
  x.font='bold 12px system-ui';x.strokeText(e.k==='chalo'?'Chalo Nv '+e.lvl:'Chalo dividido Nv '+e.lvl,px,barY-4);
  x.fillStyle=e.k==='chalo'?'#ffe4a6':'#f5d8c4';x.fillText(e.k==='chalo'?'Chalo Nv '+e.lvl:'Chalo dividido Nv '+e.lvl,px,barY-4);
  if(e.k==='chalo'){x.font='11px system-ui';x.strokeText('Compañero mochilero',px,barY-18);x.fillStyle='#d5ffb4';x.fillText('Compañero mochilero',px,barY-18);} 
  x.textAlign='left';
}
const baseDrawEnt=window.drawEnt;
window.drawEnt=function(e){
  if(e&&e.t==='mob'&&(e.k==='chalo'||e.k==='chalo_split'))return drawChaloEntity(e);
  return typeof baseDrawEnt==='function'?baseDrawEnt.apply(this,arguments):undefined;
};

const baseOnKill=window.onKill;
window.onKill=function(e){
  if(e&&e.k==='chalo'&&!e.newen244SplitDone){e.dead=0;e.hp=1;splitChalo(e);return;}
  if(e&&e.newen244NoRandomBag)e.newen243Dropped=true;
  const wasChalo=!!(e&&(e.k==='chalo'||e.k==='chalo_split'));
  const packId=e&&e.newen244PackId;
  const result=typeof baseOnKill==='function'?baseOnKill.apply(this,arguments):undefined;
  if(wasChalo){
    const others=Array.isArray(window.ent)?ent.some(v=>v&&v!==e&&v.t==='mob'&&!v.dead&&v.newen244PackId===packId&&(v.k==='chalo'||v.k==='chalo_split')):false;
    if(!others&&(e.k==='chalo_split' || !e.newen244SplitDone))grantChaloRewards(e);
  }
  return result;
};

// Preservar el título desbloqueado en partidas antiguas y nuevos inicios.
const baseLoad=window.loadGame;
window.loadGame=function(){
  const r=typeof baseLoad==='function'?baseLoad.apply(this,arguments):undefined;
  try{const data=ensureData();if(data.achievement)unlockCampingAchievement();}catch(_){ }
  return r;
};
const baseStart=window.start;
window.start=function(){
  const r=typeof baseStart==='function'?baseStart.apply(this,arguments):undefined;
  try{ensureData();}catch(_){ }
  return r;
};
})();

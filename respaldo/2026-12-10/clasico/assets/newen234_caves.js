/* Newen Survival V234 · cuevas instanciadas, botín máximo legendario.
   Compatible con la V233; no reemplaza los sprites ni la IA normal de combate. */
(function(){
'use strict';
if(window.newen234CavesReady)return;window.newen234CavesReady=true;
const DAY=420000,PERIOD=1200000,CX=2520,CY=1610,RX=430,RY=315;
const spots=[{x:1050,y:985},{x:1550,y:2050},{x:1970,y:1160},{x:2880,y:920},{x:3210,y:2390},{x:3690,y:1780},{x:4270,y:2320}];
const types=['hechicera_selknam','guerrera_mapuche','sacerdotisa_inca','inca','puma'];
const pets=['zorro','guina','pudu','condor'];
const cave={inside:null,open:[],lastWorld:0};window.newen234CaveState=cave;
const hash=(n,m)=>{let k=Math.imul(n|0,374761393)^Math.imul(m|0,668265263);return (Math.imul(k^(k>>>13),1274126177)^(k>>>16))>>>0};
const rnd=(n,m)=>hash(n,m)/4294967296;
const isNight=()=>{const t=performance.now()%DAY/DAY;return t<.18||t>=.82};
const safeSay=(text,color='#ffdfad')=>{if(typeof say==='function')say(text,color)};
function progress(){
 if(!P)return null;
 if(!P.newen234Caves||typeof P.newen234Caves!=='object')P.newen234Caves={nextAt:0,open:[]};
 const p=P.newen234Caves;
 if(!Array.isArray(p.open))p.open=[];
 if(!Number.isFinite(p.nextAt))p.nextAt=0;
 return p;
}
function canUse(){return typeof room==='undefined'||!room}
function visible(){return typeof gw!=='undefined'&&gw===1&&!window.newen227Dungeon&&state==='play'&&P}
function caveHUD(){
 let el=document.getElementById('newen234CaveHUD');
 if(!el){el=document.createElement('aside');el.id='newen234CaveHUD';el.hidden=true;el.innerHTML='<span></span><button type="button" aria-label="Salir de la cueva">↩ Salir</button>';
  document.body.appendChild(el);el.querySelector('button').addEventListener('click',()=>{if(cave.inside)leave('manual')});}
 return el;
}
const caveEnemy=e=>e?.t==='mob'&&(e.newen234Enemy||e.newen244Chalo);
const livingEnemy=e=>caveEnemy(e)&&!e.dead&&e.hp>0;
function updateHUD(){
 const el=caveHUD(),run=cave.inside;el.hidden=!run;
 if(!run)return;
 const remain=ent.filter(livingEnemy).length;
 const caches=ent.filter(e=>e.newen234Cache&&!e.newen234Claimed).length;
 el.querySelector('span').textContent=(window.newen321Caves.theme(run.biome,run.night).icon+' '+window.newen321Caves.theme(run.biome,run.night).name.toUpperCase())+' · '+remain+' enemigos · '+caches+' cofres';
}
function clearPorts(){if(Array.isArray(ent))ent=ent.filter(e=>!e.newen234Gate);}
function syncPorts(){
 if(!visible()||cave.inside)return;
 const data=progress();if(!data)return;
 const now=Date.now();data.open=data.open.filter(v=>v&&v.until>now&&Number.isFinite(v.x)&&Number.isFinite(v.y));
 cave.open=data.open;
 const keep=new Set(data.open.map(v=>v.id));
 ent=ent.filter(e=>!e.newen234Gate||keep.has(e.newen234Id));
 for(const v of data.open){
  const existing=ent.find(e=>e.newen234Gate&&e.newen234Id===v.id);
  if(!existing)ent.push({t:'portal',to:gw,x:v.x,y:v.y,cd:15,newen234Gate:true,newen234Id:v.id,newen234Night:!!v.night,newen234Biome:v.biome||(v.night?'night':'normal')});
 }
}
function cycle(){
 if(!visible()||!canUse())return;
 const data=progress(),now=Date.now();
 if(now<data.nextAt){syncPorts();return;}
 const night=isNight(),quantity=night?2:1,seed=Math.floor(now/PERIOD);
 data.open=[];
 const used=new Set();
 for(let i=0;i<quantity;i++){
  let index=hash(seed+22*i,i+88)%spots.length;
  for(let attempts=0;attempts<spots.length;attempts++){
   const v=spots[index];if(!used.has(index)&&Math.hypot(v.x-P.x,v.y-P.y)>270)break;
   index=(index+1)%spots.length;
  }
  used.add(index);const spot=spots[index];
  data.open.push({id:'v234-'+now+'-'+i,x:spot.x,y:spot.y,night,biome:window.newen321Caves.choose(seed+i,night),until:now+PERIOD});
 }
 data.nextAt=now+PERIOD;
 syncPorts();
 safeSay(night?'🌙 Aparecieron 2 cuevas nocturnas en el mapa 2':'◈ Apareció: '+window.newen321Caves.theme(data.open[0].biome).name+' en el mapa 2','#ffe2a1');
 if(typeof save==='function')save();
}
function remember(){return {x:P.x,y:P.y,fx:P.fx,fy:P.fy,ent,drops,projectiles,zaps,pet,
  enemyShots:enemyShots.slice(),fxs:fxs.slice(),fl:fl.slice(),terrainFx,camX:cam.x,camY:cam.y};}
function clearEffects(){drops=[];projectiles=[];zaps=[];enemyShots.length=0;fxs.length=0;fl.length=0;terrainFx=null;}
function buildCave(run){
 ent=[];clearEffects();pet=null;
 P.x=CX;P.y=CY+192;P.fx=0;P.fy=-1;
 ent.push({t:'portal',to:gw,x:CX,y:CY+260,cd:65,newen234Exit:true});
 // Two sealed caches. The player can claim them after defeating the sentinels.
 for(const [i,dx,dy] of [[0,-185,-95],[1,165,-105],...(run.night?[[2,0,-192]]:[])]){
  ent.push({t:'chest',x:CX+dx,y:CY+dy,cd:0,newen234Cache:true,newen234CacheIndex:i});
 }
 const amount=run.night?5:3;
 for(let i=0;i<amount;i++){
  const k=types[hash(i+9,run.seed)%types.length],elite=i===amount-1||run.night&&i===2;
  // Never use tier 2 here: the normal tier 2 rewards can be mythical.
  const tier=elite?1:0,adjusted=Math.max(25,P.lvl+1+(run.night?2:0))-gw*3;
  const mob=mk(k,Math.max(1,adjusted),tier);
  const coords=[[-185,-150],[185,-145],[0,-192],[-165,0],[150,4]];
  mob.x=CX+coords[i][0];mob.y=CY+coords[i][1];mob.spawn=0;mob.cd=85+i*10;
  mob.newen234Enemy=true;mob.newen234Elite=elite;mob.newen234Night=run.night;
  mob.mhp=mob.hp=Math.round(mob.hp*(elite?run.night?1.20:1.09:1));
  if(elite)mob.zc=175;
  ent.push(mob);
 }
 cam.x=cl(P.x-W/2,0,WW-W);cam.y=cl(P.y-H/2,0,WH-H);
}
function enter(gate){
 if(cave.inside||!visible())return;
 if(!canUse()){safeSay('Las cuevas instanciadas están disponibles por ahora en modo individual.','#ffca9a');gate.cd=100;return;}
 const data=progress(),idx=data.open.findIndex(v=>v.id===gate.newen234Id);
 if(idx<0){gate.cd=100;safeSay('La entrada ha desaparecido.','#ffdca4');syncPorts();return;}
 const chosen=data.open.splice(idx,1)[0];
 const snap=remember();data.returnPoint={x:gate.x,y:gate.y+94};
 cave.inside={outside:snap,night:!!chosen.night,biome:chosen.biome||(chosen.night?'night':'normal'),seed:hash(chosen.x,chosen.y),id:chosen.id};
 window.newen227Dungeon={to:0,newen234:true};
 document.body.classList.add('newen234-cave-active');
 buildCave(cave.inside);
 state='play';ov.hidden=true;want=0;joy.x=joy.y=0;
 if(typeof save==='function')save();
 safeSay(window.newen321Caves.theme(cave.inside.biome).name+' · '+(chosen.night?'Más guardianes y mejor botín':'Derrota a los guardianes y abre los cofres'),'#cdeaff');
 updateHUD();
}
function leave(reason){
 const run=cave.inside;if(!run)return;
 // Loot is already placed in P.bag / P.pets and persists after restoring.
 const s=run.outside;
 ent=s.ent;drops=s.drops;projectiles=s.projectiles;zaps=s.zaps;pet=s.pet;terrainFx=s.terrainFx;
 enemyShots.length=0;for(const v of s.enemyShots)enemyShots.push(v);
 fxs.length=0;for(const v of s.fxs)fxs.push(v);
 fl.length=0;for(const v of s.fl)fl.push(v);
 const rp=progress().returnPoint;P.x=rp?.x??s.x;P.y=rp?.y??s.y;delete progress().returnPoint;P.fx=s.fx;P.fy=s.fy;cam.x=s.camX;cam.y=s.camY;
 cave.inside=null;window.newen227Dungeon=null;
 document.body.classList.remove('newen234-cave-active');
 clearPorts();
 want=0;joy.x=joy.y=0;for(const k of Object.keys(keys))keys[k]=0;P.at=0;P.castAnim=0;state='play';ov.hidden=true;
 syncPorts();for(const gate of ent)if(gate.newen234Gate)gate.cd=Math.max(gate.cd||0,120);
 cam.x=cl(P.x-W/2,0,WW-W);cam.y=cl(P.y-H/2,0,WH-H);if(typeof save==='function')save();
 if(reason!=='death')safeSay('↩ Volviste al mundo 2. Los tesoros conseguidos se conservan.','#b6edce');
 updateHUD();
}
function claimCache(e){
 if(!cave.inside||!e.newen234Cache)return false;
 const left=ent.filter(livingEnemy);
 if(left.length){
  e.cd=100;safeSay('🔒 Derrota a los '+left.length+' guardianes para abrir este cofre.','#f3d69e');return true;
 }
 if(e.newen234Claimed)return true;
 e.newen234Claimed=true;e.cd=1e9;
 const run=cave.inside,pool=REC.filter(o=>o.s&&o.type!=='food');
 if(pool.length){
  const proto=pool[hash(run.seed,e.newen234CacheIndex)%pool.length];
  // Day: rare/epic with legendary chance; night: epic/legendary. Nothing mythical.
  const r=Math.random(),grade=run.night?(r<.38?3:2):(r<.10?3:r<.55?2:1);
  const item={n:proto.n,s:proto.s,k:proto.k,b:proto.b,rg:proto.rg,g:grade,lvl:Math.max(1,Math.min(12,Math.floor((P.lvl||1)/12))),type:proto.type,origin:'cueva'};
  storeItem(item);
  safeSay('🎁 Cofre de cueva: '+gname(item),'#ffe6ac');
 }
 const reward=Math.max(30,Math.round(35+P.lvl*(run.night?2.7:1.4)));
 P.cu=(P.cu||0)+reward;
 if(typeof gainXp==='function')gainXp(Math.round(24+P.lvl*.8),'combat');
 fxs.push({k:'burst',x:e.x,y:e.y-14,t:0,m:24,n:12,r:52,c:run.night?'#e1bdff':'#89ebce'});
 if(typeof save==='function')save();
 return true;
}

function paintCave2D(){
 const run=cave.inside;if(!run)return;
 window.newen321Caves.paint(x,run.biome||(run.night?'night':'normal'),CX,CY,RX,RY,run.seed);
}
function paintGate(e){
 const night=!!e.newen234Night,exit=!!e.newen234Exit,p=window.newen321Caves.theme(e.newen234Biome,night),col=exit?'#93f1e6':p.accent;
 x.save();x.shadowColor=col;x.shadowBlur=14;x.fillStyle='#141721';
 x.beginPath();x.moveTo(-35,9);x.lineTo(-30,-41);x.lineTo(-20,-64);x.lineTo(-4,-71);x.lineTo(21,-60);x.lineTo(36,-30);x.lineTo(31,9);x.closePath();x.fill();
 x.shadowBlur=0;x.strokeStyle='#786c63';x.lineWidth=10;x.stroke();
 x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.ellipse(0,-28,21,38,0,0,Math.PI*2);x.stroke();
 x.fillStyle='#191e2c';x.beginPath();x.ellipse(0,-22,15,29,0,0,Math.PI*2);x.fill();
 for(let i=0;i<5;i++){const a=T*.04+i*1.2;x.fillStyle=i%2?'#fff3db':col;x.fillRect(Math.cos(a)*20-2,-29+Math.sin(a)*31,3,3)}
 x.font='bold 11px system-ui';x.textAlign='center';x.strokeStyle='#0b0c13';x.lineWidth=4;
 const name=exit?'↩ VOLVER':p.icon+' '+p.name.toUpperCase();x.strokeText(name,0,-82);x.fillStyle=col;x.fillText(name,0,-82);
 x.restore();
}
const oldGate=drawPortal;drawPortal=function(e){if(e?.newen234Gate||e?.newen234Exit)return paintGate(e);return oldGate.apply(this,arguments)};
const oldUse=usePortal;usePortal=function(e){if(e?.newen234Gate){e.cd=80;enter(e);return}if(e?.newen234Exit){e.cd=50;leave('exit');return}return oldUse.apply(this,arguments)};
const oldPainter=window.newen227PaintArena;
window.newen227PaintArena=function(){if(cave.inside)return paintCave2D();return oldPainter.apply(this,arguments)};
const oldChest=openChest;openChest=function(e){if(e?.newen234Cache)return claimCache(e);return oldChest.apply(this,arguments)};
const oldKill=onKill;onKill=function(e){
 const special=cave.inside&&e?.newen234Elite,night=special&&cave.inside.night;
 const result=oldKill.apply(this,arguments);
 if(special){
  const pool=REC.filter(v=>v.s&&v.type!=='food');
  if(pool.length){const item=pool[hash(e.x,e.y)%pool.length],g=night?(Math.random()<.30?3:2):(Math.random()<.13?3:2);
   storeItem({n:item.n,s:item.s,k:item.k,b:item.b,rg:item.rg,g,lvl:1,type:item.type,origin:'cueva'});
   safeSay('✦ Guardián raro vencido: botín '+GN[g],GC[g]);
  }
  if(Math.random()<(night?0.20:0.10)){
   P.pets=P.pets||[];
   const choices=pets.filter(k=>PETS[k]&&!P.pets.includes(k));
   if(choices.length){const key=choices[hash(e.x,e.y)%choices.length];P.pets.push(key);if(!P.pa)P.pa=key;
    safeSay('🐾 Mascota rara: '+PETS[key].n,'#b8f5c9');}
  }
  if(typeof save==='function')save();
 }
 updateHUD();return result;
};
const oldUpdate=update;update=function(){
 const result=oldUpdate.apply(this,arguments);
 if(cave.inside&&P&&state==='play'){
  P.x=cl(P.x,CX-RX+35,CX+RX-35);P.y=cl(P.y,CY-RY+40,CY+RY-36);
  for(const e of ent)if(caveEnemy(e)){e.x=cl(e.x,CX-RX+45,CX+RX-45);e.y=cl(e.y,CY-RY+45,CY+RY-45)}
  // Prevent unrelated horde spawns becoming part of this isolated arena.
  ent=ent.filter(e=>caveEnemy(e)||e.newen234Cache||e.newen234Exit);
  if(T%16===0)updateHUD();
 }
 return result;
};
const oldHorde=newenHordeStep;newenHordeStep=function(){if(cave.inside)return;return oldHorde.apply(this,arguments)};
const oldArea=newenCombatAreaAt;newenCombatAreaAt=function(x,y){if(cave.inside)return null;return oldArea(x,y)};
const oldGen=gen;gen=function(){const result=oldGen.apply(this,arguments);if(gw===1&&!cave.inside&&P)syncPorts();return result};
const oldDie=die;die=function(){if(cave.inside)leave('death');return oldDie.apply(this,arguments)};
const oldStart=start;start=function(){if(cave.inside)leave('manual');return oldStart.apply(this,arguments)};
const oldLoad=loadGame;loadGame=function(){if(cave.inside)leave('manual');const r=oldLoad.apply(this,arguments);if(P&&gw===1&&P.newen234Caves?.returnPoint){const q=P.newen234Caves.returnPoint;P.x=cl(q.x,20,WW-20);P.y=cl(q.y,20,WH-20);delete P.newen234Caves.returnPoint;cam.x=cl(P.x-W/2,0,WW-W);cam.y=cl(P.y-H/2,0,WH-H);save();}return r;};
const oldWorldGo=worldGo;worldGo=function(...args){if(cave.inside)leave('manual');return oldWorldGo.apply(this,args)};
function tick(){
 try{
  if(cave.inside){updateHUD();return;}
  if(visible()){if(cave.lastWorld!==1){cave.lastWorld=1;syncPorts();}cycle()}
  else cave.lastWorld=0;
 }catch(err){console.warn('V234 cuevas:',err)}
}
setInterval(tick,5000);setTimeout(tick,1000);
})();

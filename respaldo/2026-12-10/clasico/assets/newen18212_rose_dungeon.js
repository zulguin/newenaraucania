/* 18.215: Templo de la Rosa del Alba. Original demons and two complete chapel states. */
(function(root){'use strict';
if(root.Newen18212Rose)return;
const A={x:1960,y:1250,rx:255,ry:243},TITLE='Reconocimiento Real',WORLD=4,MIN=10;
const TEMPLE='Templo de la Rosa del Alba';
const PRINCESS='Princesa Victoria de España';
const guardians=['rose_blade','rose_hammer','rose_crossbow','rose_staff'];
const cfg={
 rose_blade:{name:'Demonio del Atrio',hp:87,damage:13,speed:1.03,h:93,asset:'chupa',weapon:'espada',loot:'Espada del Atrio',color:'#ffc27f',mode:'fan',range:105,wind:38,cool:83,rg:7},
 rose_hammer:{name:'Demonio de la Cripta',hp:111,damage:16,speed:.81,h:116,asset:'mapin',weapon:'maza',loot:'Maza de la Cripta',color:'#ff9e75',mode:'disc',range:117,wind:55,cool:98,rg:5},
 rose_crossbow:{name:'Demonio de los Vitrales',hp:101,damage:15,speed:.79,h:101,asset:'silbon',weapon:'ballesta',loot:'Ballesta de los Vitrales',color:'#9ce3ee',mode:'lane',range:201,wind:47,cool:91,rg:21},
 rose_staff:{name:'Demonio del Coro',hp:123,damage:17,speed:.77,h:113,asset:'machi_oscura',weapon:'baston',loot:'Bastón del Coro',color:'#dcb0ff',mode:'ring',range:164,wind:56,cool:97,rg:16},
 rose_priest:{name:'Padre Elías · poseído',hp:169,damage:21,speed:1.05,h:135,asset:'anchi',color:'#ffc1b2',mode:'final',range:189,wind:49,cool:92,rg:0}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const d=(e,f)=>Math.hypot(e.x-f.x,e.y-f.y);
const active=()=>!!run;
function entry(a){const p=root.Newen18213Europe?.temple?.(a);return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:null;}
const ready=i=>i?.complete&&i.naturalWidth;
const useImg=url=>{const a=new Image();a.decoding='async';a.src=url;return a;};
const sprite=useImg('assets/princesa18212.webp?v=18212'),floor=useImg('assets/cripta18212.webp?v=18212'),portal=useImg('assets/templo18214_portal.webp?v=18214'),padre=useImg('assets/padre18214_elias.webp?v=18214');
const arts=Object.fromEntries(Object.entries(cfg).map(([k,v])=>[k,useImg('assets/newen315_boss_'+v.asset+'_48.webp?v=31714')]));
const babyBottle=useImg('assets/vicky18215_mamadero.webp?v=18215');
const sw=192, VICKY=82, LANTERN_X=24*VICKY/116,LANTERN_Y=72*VICKY/116;
const demonSheet=useImg('assets/demonios18215.webp?v=18215'), darkChapel=useImg('assets/capilla18215_oscura.webp?v=18215'), brightChapel=useImg('assets/capilla18215_purificada.webp?v=18215');
const demonNo=k=>k==='rose_priest'?4:guardians.indexOf(k);
const demonReady=()=>demonSheet.complete&&demonSheet.naturalWidth===1280&&demonSheet.naturalHeight===768;
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);};
function lightLevel(s){
 if(s?.mode==='free')return 1;
 if(s?.mode!=='purify')return 0;
 return smooth(38,108,s.clock-s.sceneAt);
}
function visualState(){return {light:lightLevel(run),demonAtlas:demonReady(),dark:!!ready(darkChapel),purified:!!ready(brightChapel),vickyHeight:VICKY,bottle:!!ready(babyBottle)};}
let run=null,stats={entries:0,bolts:0,wards:0,blocked:0,clears:0,releases:0,lethalIntercepts:0,transformations:0,atlasDraws:0,demonDraws:0,lightFrames:0,bottleDraws:0,helpAccepted:0,rewards:0};
const note=(msg,col='#ffd9a6')=>say(msg,col);
const hud=document.createElement('section');
hud.id='newenRoseStatus';hud.setAttribute('aria-live','polite');hud.hidden=true;
hud.style.cssText='position:fixed;z-index:24;left:50%;top:70px;transform:translateX(-50%);border:1px solid #b08768;border-radius:8px;background:#161629ed;color:#fff0db;text-align:center;padding:6px 12px;max-width:88vw;font:600 12px system-ui;pointer-events:none';
document.body.appendChild(hud);
const button=document.createElement('button');
button.id='newenRoseAction';button.type='button';button.hidden=true;
button.style.cssText='position:fixed;z-index:48;left:50%;bottom:122px;transform:translateX(-50%);border:1px solid #c59d76;border-radius:11px;background:#2c1d36;color:#fff0dc;padding:9px 14px;font:700 13px system-ui;touch-action:manipulation;white-space:nowrap';
document.body.appendChild(button);
const decline=document.createElement('button');
decline.id='newenRoseDecline';decline.type='button';decline.hidden=true;
decline.textContent='Salir del templo';
decline.style.cssText=button.style.cssText+'bottom:80px;background:#252033;color:#f0dce6;font-size:12px';
document.body.appendChild(decline);
function clearInput(){want=0;joy.x=joy.y=0;for(const k of Object.keys(keys))keys[k]=false;}
function recam(){cam.x=clamp(P.x-W/2,0,Math.max(0,WW-W));cam.y=clamp(P.y-H/2,0,Math.max(0,WH-H));}
function nearEntry(){const e=entry(P);return !!(P&&gw===WORLD&&state==='play'&&ov.hidden&&!room&&!root.newen227Dungeon&&!root.__newenTutorialPractice&&e&&d(e,P)<167);}
function canEnter(){return nearEntry()&&Number(P.lvl)>=MIN&&(!root.Newen18261Crossover||root.Newen18261Crossover.home('europe',P));}
function progress(){
 if(run?.cross)return P.n261RoseState??={items:{},freed:false};
 const old=P.newen18214Temple;
 if(old&&typeof old==='object'&&!Array.isArray(old)&&old.items&&typeof old.items==='object')return old;
 return P.newen18214Temple={items:{},freed:false};
}
function values(k,level){
 const c=cfg[k],lv=clamp(Math.floor(Number(level)||MIN),MIN,250);
 const rise=lv-MIN;
 return {lv,hp:Math.round(c.hp+rise*(k==='rose_priest'?7.4:5.3)),dmg:Math.round(c.damage+rise*(k==='rose_priest'?.30:.24))};
}
function enemy(k,x,y){
 const c=cfg[k],v=values(k,run.level);
 if(run.cross){v.hp=Math.round(v.hp*2.15);v.dmg=Math.round(v.dmg*1.38);}
 const e={t:'mob',k,x,y,lvl:v.lv,hp:v.hp,mhp:v.hp,dmg:v.dmg,armor:0,sz:k==='rose_priest'?1.42:1.12,
 tier:0,sp:0,cd:1e8,hit:0,spawn:0,roseEnemy:true,face:1,distance:0,wind:0,cool:42,turn:0};
 if(k==='rose_priest'){
  let hp=v.hp;
  Object.defineProperty(e,'hp',{enumerable:true,configurable:false,get:()=>hp,set(n){
   if(!Number.isFinite(n)||!run||run.final!==e||run.mode!=='fight')return;
   const limit=e.mhp*.05;
   if(n<=limit){hp=Math.max(1,Math.floor(limit));if(n<=0)stats.lethalIntercepts++;purify(e);}
   else hp=Math.min(e.mhp,n);
  }});
  e.t='rosePriest';e.roseEnemy=false;run.final=e;
 }
 ent.push(e);return e;
}
function spawnStage(){
 const k=guardians[run.stage-1];
 if(k){enemy(k,A.x,A.y+(run.stage<3?32:-124));run.mode='fight';
  run.nextBolt=run.clock+25;run.nextWard=run.clock+26;run.ward=0;run.bolt=run.charge=null;
  note(cfg[k].name+' · '+cfg[k].loot+' [Legendaria]',cfg[k].color);
 }else{
  run.mode='intro';run.ward=0;run.bolt=run.charge=null;run.sceneAt=run.clock;run.q.hidden=true;
  enemy('rose_priest',A.x,A.y-135);
  note('Padre Elías: «Rompiste los cuatro sellos. Pero todavía me oye…»');
 }
}
function begin(){
 const cross=!!root.Newen18261Crossover?.claim('rosa','endgame');
 if(run||(!cross&&!canEnter()))return false;
 const q={t:'roseAlly',k:'roseAlly',x:A.x-67,y:A.y+152,face:1,distance:0,walk:false,cast:0};
 run={owner:P,world:gw,cross,level:Math.floor(Number(P.lvl)),from:{x:P.x,y:P.y,fx:P.fx,fy:P.fy},ent,drops,projectiles,zaps,pet,terrainFx,enemyShots:enemyShots.slice(),fxs,fl,
  oldDungeon:root.newen227Dungeon,outsideSpawn:sp,q,stage:1,mode:'ask',clock:0,bolt:null,charge:null,flare:null,guardFlash:0,ward:0,nextBolt:25,nextWard:26,final:null,sceneAt:0};
 root.newen227Dungeon={newen18212:true};
 ent=[{t:'roseExit',k:'roseExit',x:A.x-128,y:A.y+A.ry-48},q];drops=[];projectiles=[];zaps=[];pet=null;terrainFx=null;fxs=[];fl=[];enemyShots.length=0;
 P.x=A.x+17;P.y=A.y+144;P.fx=-1;P.fy=0;
 note(PRINCESS+'.');
 note('Vicky: «¿Me ayudas a liberar la capilla? El Padre Elías está atrapado».');
 stats.entries++;clearInput();recam();syncUI();
 return true;
}
function leave(reason='exit'){
 if(!run)return false;
 const s=run;run=null;
 root.newen227Dungeon=s.oldDungeon||null;
 ent=s.ent;drops=s.drops;projectiles=s.projectiles;zaps=s.zaps;pet=s.pet;terrainFx=s.terrainFx;fxs=s.fxs;fl=s.fl;sp=s.outsideSpawn;
 enemyShots.length=0;for(const e of s.enemyShots)enemyShots.push(e);
 if(P===s.owner&&gw===s.world){Object.assign(P,s.from);if(reason==='death'){P.hp=maxHp();note('La princesa te puso a salvo. Puedes volver cuando quieras.');}recam();}
 hud.hidden=button.hidden=decline.hidden=true;clearInput();if(reason==='exit'&&P===s.owner)save();
 return true;
}
function syncUI(){
 const nearExit=run&&d(P,ent.find(e=>e.t==='roseExit')||{x:A.x-128,y:A.y+A.ry-48})<98;
 const asks=run?.mode==='ask',paused=!!run&&newenMenuPaused();
 button.hidden=run?((!asks&&!nearExit&&run.mode!=='free')||run.mode==='purify'||paused):!nearEntry();
 decline.hidden=!asks||paused;
 const low=P&&Number(P.lvl)<MIN;
 const action=asks?'Ayudar a Vicky':run?'Salir del templo':low?'Templo · Requiere nivel 10':'Entrar · '+TEMPLE+' (10–15 recomendado)';
 if(button.textContent!==action)button.textContent=action;
 hud.hidden=!run||state!=='play'||newenMenuPaused();
 if(!run)return;
 let text=run.stage+'/5 · '+(cfg[guardians[run.stage-1]]?.name||cfg.rose_priest.name);
 if(asks)text='Vicky: «¿Me ayudas a liberar la capilla?»';
 if(run.mode==='intro'||run.mode==='transform')text='5/5 · El sacerdote y la sombra';
 if(run.mode==='purify')text='Victoria · Luz de la Purificación';
 if(run.mode==='free')text='Templo liberado · Padre Elías está a salvo';
 if(hud.textContent!==text)hud.textContent=text;
}
function helpVicky(){
 if(!run||run.mode!=='ask'||state!=='play'||newenMenuPaused())return false;
 run.q.cast=0;run.q.walk=false;run.q.face=1;stats.helpAccepted++;
 note('Vicky guarda su mamadero y enciende su farol.');
 note('Victoria: «Cada demonio guarda un sello del templo. Libera al sacerdote, no a la sombra que lo posee».');
 spawnStage();syncUI();return true;
}
button.addEventListener('click',()=>{if(run){if(!button.hidden){if(run.mode==='ask')helpVicky();else leave();}}else {const go=()=>{if(!begin()&&nearEntry())note('Este templo abre desde nivel 10. Recomendado: 10–15.');};if(!canEnter()||!root.Newen18260DungeonLore?.ask('rosa',go))go();}});
decline.addEventListener('click',()=>{if(run?.mode==='ask'&&!decline.hidden)leave();});
function reward(e){
 const c=cfg[e.k],p=progress();
 if(!c?.loot||p.items[e.k])return false;
 const base=clamp(Math.round(9+(e.lvl-MIN)*.23),9,48);
 const it={n:c.loot,k:c.weapon,b:base,g:3,s:'w',rg:c.rg,lvl:1,type:'weapon',qty:1,origin:'templo_rosa_'+e.k,tradeable:true};
 addStack(it,false);p.items[e.k]=true;stats.rewards++;
 note('Obtuviste '+c.loot+' [Legendaria].','#ffcca1');
 save();
 return true;
}
function purify(e){
 if(!run||run.final!==e||run.mode!=='fight')return;
 run.mode='purify';run.sceneAt=run.clock;run.ward=0;run.bolt=run.charge=null;
 e.roseEnemy=false;e.t='rosePriest';e.dead=0;e.wind=0;e.contact=0;projectiles=[];zaps=[];enemyShots.length=0;clearInput();
 const q=run.q;q.hidden=false;q.appear=run.clock;
 q.x=clamp(e.x-146,A.x-A.rx+30,A.x+A.rx-30);q.y=clamp(e.y+84,A.y-A.ry+33,A.y+A.ry-31);
 q.cast=24;q.face=e.x<q.x?-1:1;
 note('Victoria: «¡Alto! Lo que queda de luz es suficiente. Yo lo traeré de vuelta».');
}
function theatre(){
 const s=run,e=s.final;if(!e)return;
 const age=s.clock-s.sceneAt;
 if(s.mode==='intro'&&age>=98){
  s.mode='transform';s.sceneAt=s.clock;stats.transformations++;note('La sombra del último sello toma forma.');
 }else if(s.mode==='transform'&&age>=54){
  s.mode='fight';e.t='mob';e.roseEnemy=true;e.cool=47;s.nextWard=s.clock+42;s.nextBolt=s.clock+34;
  note('Victoria: «Debilita al poseído. Cuando su fuerza ceda, yo lo purificaré».');
 }else if(s.mode==='purify'){
  if(age===39)s.q.cast=24;
  if(age>=118){
   s.mode='free';s.stage=5;stats.clears++;stats.releases++;
   if(run.cross)root.Newen18261Crossover?.complete('rosa');
   const p=progress();if(!p.freed){p.freed=true;P.tl=Array.isArray(P.tl)?P.tl:[];if(!P.tl.includes(TITLE))P.tl.push(TITLE);save();note('Título obtenido: '+TITLE+' · Padre Elías está a salvo.');}
   else note('Padre Elías: «La luz regresó al templo. Gracias por volver».');
   note('Padre Elías: «Me devolvieron mi nombre. No olvidaré lo que hicieron».');
  }
 }
}
function nextAfterKill(e){
 if(!run||run.mode!=='fight'||!guardians.includes(e.k)||e.paidRose)return;
 e.paidRose=true;e.dead=1;reward(e);run.mode='wait';run.sceneAt=run.clock;run.bolt=run.charge=null;
}
const t0=update;
update=function(){
 if(run&&(P!==run.owner||gw!==run.world)){leave('world');}
 if(!run){const result=t0.apply(this,arguments);syncUI();return result;}
 const s=run,oldY=P.y;
 if(s.mode==='purify'||s.mode==='ask'){clearInput();}
 const out=t0.apply(this,arguments);if(run!==s)return out;
 if(state!=='play'||newenMenuPaused()){syncUI();return out;}
 ent=ent.filter(e=>e.roseEnemy||e.t==='roseAlly'||e.t==='roseExit'||e.t==='rosePriest');
 P.x=clamp(P.x,A.x-A.rx+23,A.x+A.rx-23);
 P.y=clamp(P.y,s.stage<3?A.y-13:A.y-A.ry+29,A.y+A.ry-27);
 if(s.stage>=3&&Math.abs(P.x-A.x)>31&&(P.y<A.y-20)!==(oldY<A.y-20))P.y=A.y+(oldY<A.y-20?-21:-19);
 recam();if(s.mode==='purify'&&s.final){cam.x=clamp(s.final.x-W/2,0,Math.max(0,WW-W));cam.y=clamp(s.final.y-26-H/2,0,Math.max(0,WH-H));}
 s.clock++;
 if(s.mode==='ask'){syncUI();return out;}
 tick(s);
 if(run===s){
  if(s.mode==='wait'&&s.clock-s.sceneAt>=48){s.stage++;spawnStage();}
  theatre();syncUI();
 }
 return out;
};
function attackZone(e){
 const c=cfg[e.k],dx=P.x-e.x,dy=P.y-e.y,angle=Math.atan2(dy,dx),n=e.turn++;
 const mode=c.mode==='final'?['fan','lane','ring'][n%3]:c.mode;
 const mark={mode,x:P.x,y:P.y,angle,r:54};
 if(mode==='fan')Object.assign(mark,{x:e.x,y:e.y,r:c.mode==='final'?126:107,half:c.mode==='final'?.68:.72});
 if(mode==='lane')Object.assign(mark,{x:e.x,y:e.y,r:Math.min(246,Math.max(130,Math.hypot(dx,dy)+59)),width:c.mode==='final'?23:15});
 if(mode==='ring')Object.assign(mark,{x:P.x-Math.cos(angle)*11,y:P.y-Math.sin(angle)*11,r:79,inner:11});
 return mark;
}
function contains(m,p){
 const dx=p.x-m.x,dy=p.y-m.y,dd=Math.hypot(dx,dy);
 if(m.mode==='fan')return dd<=m.r&&Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-m.angle),Math.cos(Math.atan2(dy,dx)-m.angle)))<=m.half;
 if(m.mode==='lane'){const a=dx*Math.cos(m.angle)+dy*Math.sin(m.angle);const b=-dx*Math.sin(m.angle)+dy*Math.cos(m.angle);return a>=-2&&a<=m.r&&Math.abs(b)<=m.width;}
 return dd<=m.r&&(m.mode!=='ring'||dd>=m.inner);
}
function tick(s){
 const q=s.q,foes=ent.filter(e=>e.roseEnemy&&!e.dead&&e.hp>0);
 let gx=clamp(P.x-46,A.x-A.rx+33,A.x+A.rx-33),gy=clamp(P.y+19,s.stage<3?A.y-7:A.y-A.ry+31,A.y+A.ry-31);
 if(s.mode==='purify'){gx=s.final.x-82;gy=s.final.y+47;}
 if(s.stage>=3&&(q.y<A.y-20)!==(gy<A.y-20)){
  gx=A.x;gy=Math.abs(q.x-A.x)>22?A.y+(q.y<A.y-20?-43:4):A.y+(gy<A.y-20?-43:4);
 }
 const dx=gx-q.x,dy=gy-q.y,dist=Math.hypot(dx,dy);
 q.walk=dist>15;if(q.cast>0)q.cast--;
 if(q.walk){const len=Math.min(s.mode==='purify'?4:2.1,(dist-15)*.18);q.x+=dx/dist*len;q.y+=dy/dist*len;q.distance+=len;if(Math.abs(dx)>8&&q.cast<=0&&s.mode!=='purify')q.face=dx<0?-1:1;}
 for(const e of foes){
  const c=cfg[e.k],pd=d(P,e);e.walk=false;
  e.x=clamp(e.x,A.x-A.rx+24,A.x+A.rx-24);e.y=clamp(e.y,s.stage<3?A.y-8:A.y-A.ry+24,A.y+A.ry-26);
  if(e.cool>0)e.cool--;
  if(e.wind>0){
   if(--e.wind===0){
    if(contains(e.mark,P))hurt(e.dmg);
    if(run!==s)return;
    s.impact={mark:e.mark,color:c.color,life:15};e.cool=c.cool;e.contact=s.clock+13;
   }
  }else if(pd<c.range&&e.cool<=0){
   e.wind=c.wind;e.mark=attackZone(e);e.face=P.x<e.x?-1:1;
  }else if(pd>(c.mode==='lane'?105:c.mode==='ring'?83:40)&&s.clock>(e.contact||0)){
   let tx=P.x,ty=P.y;
   if(s.stage>=3&&(ty<A.y-20)!==(e.y<A.y-20)){tx=A.x;if(Math.abs(e.x-A.x)>23)ty=A.y+(e.y<A.y-20?-48:8);}
   const dn=Math.max(.001,Math.hypot(tx-e.x,ty-e.y)),speed=Math.min(c.speed,dn);
   e.x+=(tx-e.x)/dn*speed;e.y+=(ty-e.y)/dn*speed;e.distance+=speed;e.walk=true;
   if(Math.abs(tx-e.x)>7)e.face=tx<e.x?-1:1;
  }
 }
 if(s.ward>0)s.ward--;if(s.guardFlash>0)s.guardFlash--;if(s.flare&&--s.flare.life<=0)s.flare=null;if(s.impact&&--s.impact.life<=0)s.impact=null;
 if(!q.hidden&&foes.length&&s.clock>=s.nextWard&&foes.some(e=>e.wind&&contains(e.mark,P))){
  s.nextWard=s.clock+300;s.ward=78;q.cast=24;s.charge=null;stats.wards++;
  note('Victoria · Cúpula del Alba','#ffedba');
 }
 if(s.bolt){
  const b=s.bolt,e=b.target;
  if(e.dead||!foes.includes(e))s.bolt=null;
  else{const dx=e.x-b.x,dy=e.y-34-b.y,dist=Math.hypot(dx,dy);
   if(dist<10){
    const damage=Math.max(8,Math.floor(e.mhp*.075));
    e.hp=Math.max(e.k==='rose_priest'?Math.ceil(e.mhp*.06):1,e.hp-damage);e.hit=8;s.bolt=null;s.flare={x:b.x,y:b.y,life:13};stats.bolts++;
   }else{b.tail.unshift({x:b.x,y:b.y});if(b.tail.length>7)b.tail.pop();b.x+=dx/dist*8.5;b.y+=dy/dist*8.5;}
  }
 }
 if(s.charge&&s.clock>=s.charge.at){
  const target=s.charge.target;s.charge=null;
  if(foes.includes(target))s.bolt={x:q.x+LANTERN_X*q.face,y:q.y-LANTERN_Y,target,tail:[]};
 }
 if(!q.hidden&&!s.bolt&&!s.charge&&q.cast<=0&&s.clock>=s.nextBolt){
  const target=foes.filter(e=>d(e,q)<275&&e.hp>(e.k==='rose_priest'?Math.ceil(e.mhp*.06):1)).sort((a,b)=>d(a,q)-d(b,q))[0];
  if(target){s.nextBolt=s.clock+79;q.cast=24;q.face=target.x<q.x?-1:1;s.charge={target,at:s.clock+12};}
 }
}
const oldKill=onKill;
onKill=function(e){if(run&&e?.roseEnemy){if(e.k==='rose_priest'){e.dead=0;purify(e);}else nextAfterKill(e);return;}return oldKill.apply(this,arguments);};
const oldHurt=hurt;
hurt=function(n){if(run?.ward>0&&n>0){run.ward=0;run.guardFlash=18;stats.blocked++;return oldHurt.call(this,Math.max(1,Math.ceil(n*.45)));}return oldHurt.apply(this,arguments);};
const oldDie=die;
die=function(){if(run){leave('death');return;}return oldDie.apply(this,arguments);};
const oldSave=save;
save=function(){if(!run||!P||run.owner!==P)return oldSave.apply(this,arguments);const inRoom={x:P.x,y:P.y,fx:P.fx,fy:P.fy};Object.assign(P,run.from);try{return oldSave.apply(this,arguments);}finally{Object.assign(P,inRoom);}};
const oldLoad=loadGame;loadGame=function(){if(run)leave('load');return oldLoad.apply(this,arguments);};
const oldStart=start;start=function(){if(run)leave('start');return oldStart.apply(this,arguments);};
const oldWorld=worldGo;worldGo=function(){if(run)leave('world');return oldWorld.apply(this,arguments);};
const oldW4=newenW4Step;newenW4Step=function(){if(!run)return oldW4.apply(this,arguments);};
const villageInside=newenVillageInside;
newenVillageInside=function(){return run?false:villageInside.apply(this,arguments);};
const villageDefense=newenVillageDefense;newenVillageDefense=function(){if(!run)return villageDefense.apply(this,arguments);};
const tower=towerStep;towerStep=function(){if(!run)return tower.apply(this,arguments);};
const petTick=petStep;petStep=function(){if(!run)return petTick.apply(this,arguments);};
const oldAttack=newenW4PlayerAttack;newenW4PlayerAttack=function(){return run?false:oldAttack.apply(this,arguments);};
if(typeof newenHordeStep==='function'){const h=newenHordeStep;newenHordeStep=function(){if(!run)return h.apply(this,arguments);};}
function label(c,copy,a,b,color='#ffe2ae'){c.save();c.font='bold 12px system-ui';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='#161321';c.fillStyle=color;c.strokeText(copy,a,b);c.fillText(copy,a,b);c.restore();}
function arch(c,px,py,open,small=false){
 c.save();c.translate(px,py);c.scale(small?.66:1,small?.66:1);
 c.fillStyle='#15131f';c.beginPath();c.ellipse(0,2,38,10,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#7d766c';c.fillStyle='#242231';c.lineWidth=8;
 c.beginPath();c.moveTo(-27,0);c.lineTo(-27,-49);c.arc(0,-49,27,Math.PI,0);c.lineTo(27,0);c.closePath();c.fill();c.stroke();
 c.save();c.shadowColor='#ff9b87';c.shadowBlur=14;c.strokeStyle='#d18a8b';c.lineWidth=2;
 c.beginPath();c.moveTo(-21,-2);c.lineTo(-21,-49);c.arc(0,-49,21,Math.PI,0);c.lineTo(21,-2);c.stroke();c.restore();
 if(!open){c.strokeStyle='#423b4b';c.lineWidth=3;for(let i=-19;i<24;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i,-57);c.stroke();}}
 c.fillStyle='#c78096';c.beginPath();c.arc(0,-75,6,0,Math.PI*2);c.fill();
 c.restore();
}
function candle(c,px,py,time,lit){
 c.save();c.translate(px,py);
 const r=35+lit*43,q=c.createRadialGradient(0,-12,0,0,-12,r);
 q.addColorStop(0,lit>.42?'#ffdf9ac4':'#ffaf7951');q.addColorStop(.45,lit>.42?'#ffc77e40':'#d77c5a21');q.addColorStop(1,'#ffbe7100');
 c.globalAlpha=.48+lit*.50;c.fillStyle=q;c.fillRect(-r,-r-12,r*2,r*2);c.globalAlpha=1;
 c.fillStyle=lit>.55?'#d7bd88':'#ada18c';c.fillRect(-3,-10,6,11);
 c.fillStyle=Math.sin(time*.15+px)>.2?'#fff4c0':'#ffd191';c.beginPath();c.ellipse(0,-13-lit,2+lit,4+lit*2,0,0,7);c.fill();c.restore();
}
function roomTile(c,rx,ry){
 if(ready(floor)){c.drawImage(floor,-rx,-ry,rx*2,ry*2);return;}
 for(let j=0;j<20;j++)for(let i=0;i<15;i++){
  const idx=(i*29+j*17)%8;const v=['#343141','#373344','#383448','#393648','#32303e','#3a3445','#373447','#373746'][idx];
  const a=-rx+i*39+(j%2?20:-19),b=-ry+j*27;
  c.fillStyle=v;c.fillRect(a,b,37,25);c.fillStyle='#645b6b24';c.fillRect(a+1,b+1,35,1);
 }
 for(const cy of [-122,110]){
  c.strokeStyle='#ba879852';c.lineWidth=2;c.beginPath();c.arc(0,cy,60,0,7);c.stroke();
  c.strokeStyle='#cf92a16b';c.beginPath();
  for(let i=0;i<=100;i++){const a=i*Math.PI*2/100,r=47*Math.cos(5*a),x=Math.cos(a)*r,y=cy+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
 }
}
function darkFallback(c,rx,ry){
 roomTile(c,rx,ry);
 c.fillStyle='#170d2461';c.fillRect(-rx,-ry,rx*2,ry*2);
 const fissures=[[[-207,-173],[-144,-127],[-138,-102],[-71,-49]],[[-83,-107],[-138,-102],[-198,-80]],[[-52,180],[11,143],[55,142],[141,85],[178,107]],[[11,143],[25,174],[76,198]],[[152,-182],[137,-133],[169,-80],[230,-49]]];
 c.strokeStyle='#250f26a8';c.lineWidth=2.6;
 for(const points of fissures){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 // Muted wine-colored discoloration on disused stone, without anatomical detail.
 for(const [x,y,rx0,ry0] of [[-164,-62,26,10],[160,78,28,13],[-51,175,30,8],[186,-158,23,13]]){
  c.fillStyle='#4c172c89';c.beginPath();c.ellipse(x,y,rx0,ry0,.17,0,7);c.fill();
  c.fillStyle='#280e2258';c.beginPath();c.ellipse(x+12,y+4,rx0*.63,ry0*.71,-.25,0,7);c.fill();
 }
}
function drawBright(c,rx,ry){
 if(ready(brightChapel))c.drawImage(brightChapel,-rx,-ry,rx*2,ry*2);
 else{roomTile(c,rx,ry);c.fillStyle='#dcaa79a6';c.fillRect(-rx,-ry,rx*2,ry*2);}
}
function arena(){
 const c=x,px=A.x-cam.x,py=A.y-cam.y,rx=A.rx,ry=A.ry,s=run,u=lightLevel(s);
 if(u>0)stats.lightFrames++;
 c.save();c.fillStyle=u>.55?'#544353':'#141320';c.fillRect(-W,-H,W*3,H*3);c.translate(px,py);
 c.fillStyle=u>.55?'#c8a97e':'#504859';c.fillRect(-rx-6,-ry-6,2*rx+12,2*ry+12);
 c.fillStyle='#242333';c.fillRect(-rx,-ry,2*rx,2*ry);
 c.save();c.beginPath();c.rect(-rx+5,-ry+5,rx*2-10,ry*2-10);c.clip();
 if(u>=1){drawBright(c,rx,ry);}
 else{
  if(ready(darkChapel))c.drawImage(darkChapel,-rx,-ry,rx*2,ry*2);else darkFallback(c,rx,ry);
  if(u>0){
   const sx=s.q.x-A.x+s.q.face*LANTERN_X,sy=s.q.y-A.y-LANTERN_Y;
   const coverage=Math.max(75,Math.max(Math.abs(sx)+rx,Math.abs(sy)+ry)*1.47),radius=40+coverage*u;
   c.save();c.beginPath();c.arc(sx,sy,radius,0,Math.PI*2);c.clip();
   c.globalAlpha=.56+.44*u;drawBright(c,rx,ry);c.restore();
   const g=c.createRadialGradient(sx,sy,Math.max(1,radius*.69),sx,sy,radius+23);
   g.addColorStop(0,'#ffd49a00');g.addColorStop(.83,'#ffd49a70');g.addColorStop(1,'#ffd49a00');
   c.fillStyle=g;c.fillRect(-rx,-ry,2*rx,2*ry);
  }
 }
 c.strokeStyle=u>.65?'#a27b65':'#211c2a';c.lineWidth=8;c.beginPath();c.moveTo(-rx,-20);c.lineTo(-35,-20);c.moveTo(35,-20);c.lineTo(rx,-20);c.stroke();
 c.strokeStyle=u>.65?'#dfb98d':'#6f6177';c.lineWidth=2;c.stroke();
 if(s.stage<3){c.strokeStyle='#ad9b91';c.lineWidth=4;c.beginPath();c.moveTo(-34,-22);c.lineTo(34,-22);c.stroke();for(let j=-30;j<=30;j+=10)c.fillRect(j,-27,2,12);}
 c.restore();
 for(const xx of [-rx+26,rx-26])for(const yy of [-ry+40,-28,ry-38])candle(c,xx,yy,s.clock,u);
 if(u>.12){
  // The chapel's three upper windows throw softly colored bands into both chambers.
  c.save();c.beginPath();c.rect(-rx+6,-ry+6,rx*2-12,ry*2-12);c.clip();
  for(const [i,color] of [[-1,'#d799d7'],[0,'#ffd58d'],[1,'#91c8db']]){
   const a=i*140,y=-ry+8;
   const g=c.createLinearGradient(a,y,a+i*21,y+364);g.addColorStop(0,color+'78');g.addColorStop(.75,color+'19');g.addColorStop(1,color+'00');
   c.globalAlpha=u*.68;c.fillStyle=g;c.beginPath();c.moveTo(a-14,y);c.lineTo(a+14,y);c.lineTo(a+65+i*37,y+364);c.lineTo(a-65+i*37,y+364);c.closePath();c.fill();
  }
  c.restore();
 }
 c.restore();
}
function exterior(c,px,py){
 if(!ready(portal)){arch(c,px,py,true);return;}
 const h=105,w=h*portal.naturalWidth/portal.naturalHeight;
 c.save();c.imageSmoothingEnabled=true;c.drawImage(portal,px-w/2,py-h,w,h);c.restore();
}
function drawWeapon(c,k,tint){
 c.save();c.lineJoin='round';c.lineCap='round';
 const line=(color,width,points)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  points.forEach(([x,y],i)=>i===0?c.moveTo(x,y):c.lineTo(x,y));c.stroke();
 };
 const poly=(color,points)=>{
  c.fillStyle=color;c.beginPath();
  points.forEach(([x,y],i)=>i===0?c.moveTo(x,y):c.lineTo(x,y));c.closePath();
  c.fill();c.lineWidth=1.5;c.strokeStyle='#21182c';c.stroke();
 };
 if(k==='espada'){
  poly('#d8dbe3',[[0,-50],[5,-37],[4,-5],[-4,-5],[-5,-37]]);
  line(tint,1.7,[[0,-43],[0,-7]]);line('#e6ba76',3,[[-10,-5],[10,-5]]);
  line('#54404b',4,[[0,-4],[0,11]]);line(tint,2,[[-3,12],[3,12]]);
 }else if(k==='maza'){
  line('#462a33',6,[[0,18],[0,-37]]);line('#b78757',2,[[0,16],[0,-33]]);
  poly('#67647c',[[-13,-44],[10,-47],[15,-38],[13,-22],[-12,-20],[-16,-33]]);
  poly(tint,[[-9,-38],[8,-40],[11,-34],[8,-27],[-8,-26],[-11,-34]]);
  line('#e8d5c1',1.8,[[-10,-33],[9,-34]]);
 }else if(k==='ballesta'){
  line('#5d4238',7,[[0,14],[0,-20]]);line('#cba271',2.5,[[0,12],[0,-21]]);
  line('#322b4a',6,[[-20,-23],[-14,-14],[0,-13],[14,-14],[20,-23]]);
  line(tint,2.3,[[-20,-23],[-14,-14],[0,-13],[14,-14],[20,-23]]);
  line('#f8e8d9',1.5,[[-20,-23],[0,-5],[20,-23]]);
  line('#bde1e7',2,[[0,-22],[0,-3]]);
 }else if(k==='baston'){
  line('#584369',5,[[0,21],[-2,-21],[0,-41]]);
  line('#c3a5c8',2,[[0,17],[-2,-21],[0,-39]]);
  poly(tint,[[0,-52],[8,-44],[6,-34],[0,-30],[-5,-35],[-8,-44]]);
  line('#fff2ff',1.4,[[0,-49],[4,-43],[0,-34]]);
 }c.restore();
}
const icons=new Map(),oldPortrait=itemPortrait;
itemPortrait=function(it){
 const k=typeof it?.origin==='string'&&it.origin.startsWith('templo_rosa_')?it.origin.slice('templo_rosa_'.length):null,c=k&&cfg[k];
 if(!c?.weapon)return oldPortrait.apply(this,arguments);
 if(!icons.has(k)){
  const cv=document.createElement('canvas');cv.width=cv.height=96;const cc=cv.getContext('2d');
  const g=cc.createRadialGradient(45,36,7,45,36,66);g.addColorStop(0,'#8e594f');g.addColorStop(1,'#23182f');
  cc.fillStyle=g;cc.fillRect(0,0,96,96);cc.strokeStyle='#c79768';cc.strokeRect(3,3,90,90);
  cc.translate(49,55);cc.rotate(.36);drawWeapon(cc,c.weapon,c.color);
  icons.set(k,cv.toDataURL('image/png'));
 }
 return icons.get(k);
};
function mobSprite(e,alpha=1,noLabel=false){
 const c=x,px=e.x-cam.x,py=e.y-cam.y,o=cfg[e.k],height=o.h,im=arts[e.k],cast=e.wind>0||e.contact>run.clock;
 const beat=o.wind;
 const row=e.wind?(o.mode==='fan'||o.mode==='disc'?2:3):cast?3:e.hit>0?4:e.walk?1:0;
 const col=e.wind?clamp(Math.floor((beat-e.wind)*8/beat),0,7):cast?Math.min(7,Math.floor((run.clock-e.contact+13)/2)):e.hit>0?clamp(9-e.hit,0,7):row===1?Math.floor(e.distance/3.5)%8:Math.floor(run.clock/12)%8;
 c.save();c.globalAlpha*=alpha;c.translate(px,py);c.fillStyle='#130f20a8';c.beginPath();c.ellipse(0,0,height*.38,8,0,0,7);c.fill();
 const oldArt=!demonReady()||demonNo(e.k)<0;
 if(!oldArt){
  const row=e.wind>0||cast?2:e.walk?1:0;
  const u=e.wind>0?smooth(0,1,1-e.wind/o.wind):cast?.35:0;
  const phase=e.walk?e.distance*.44:run.clock*.10;
  const lift=row===1?Math.abs(Math.sin(phase))*2.1:row===0?Math.sin(phase)*.65:Math.sin(u*Math.PI)*1.8;
  const lean=row===1?Math.sin(phase)*.03:row===2?-.09*u:Math.sin(phase)*.015;
  c.save();c.scale(e.face,1);c.translate(row===2?u*4:0,-lift);c.transform(1,0,lean,1,0,0);
  const dim=height*1.11;
  c.imageSmoothingEnabled=true;c.drawImage(demonSheet,demonNo(e.k)*256,row*256,256,256,-dim/2,-dim*235/256,dim,dim);
  c.restore();stats.demonDraws++;
 }else if(ready(im)){
  const iw=im.naturalWidth/8,ih=im.naturalHeight/6;c.save();c.scale(e.face,1);
  c.drawImage(im,col*iw,row*ih,iw,ih,-height*.55,-height+3,height*1.1,height);c.restore();
 }else{
  c.fillStyle='#624c77';c.beginPath();c.moveTo(-.26*height,-.72*height);c.quadraticCurveTo(-.62*height,-.29*height,-.24*height,-4);c.lineTo(.25*height,-4);c.quadraticCurveTo(.48*height,-.3*height,.28*height,-.73*height);c.closePath();c.fill();
  c.fillStyle=o.color;c.fillRect(-12,-height*.65,5,3);c.fillRect(8,-height*.65,5,3);
 }
 if(oldArt&&o.weapon){
  const u=e.wind?1-e.wind/o.wind:e.contact>run.clock?1:0;
  c.save();c.scale(e.face,1);c.translate(height*.23,-height*.37);c.scale(1.04,1.04);
  c.rotate(o.mode==='lane'?(.9+u*.5):o.mode==='ring'?(.19-u*.35):(.28-u*1.02));drawWeapon(c,o.weapon,o.color);c.restore();
 }
 if(!noLabel){
  const bar=75;c.fillStyle='#161320';c.fillRect(-bar/2,-height-7,bar,6);c.fillStyle=o.color;c.fillRect(-bar/2+1,-height-6,(bar-2)*clamp(e.hp/e.mhp,0,1),4);label(c,o.name,0,-height-13,'#ead2fa');
 }
 c.restore();
}
function priestBody(e,lit,alpha){
 const c=x,h=91,bob=Math.sin(run.clock*.09)*.8;
 c.save();c.globalAlpha*=alpha;c.translate(e.x-cam.x,e.y-cam.y);
 c.fillStyle='#160f1fd0';c.beginPath();c.ellipse(0,0,20,7,0,0,7);c.fill();
 c.translate(0,bob);
 if(ready(padre)){const h=98,w=h*padre.naturalWidth/padre.naturalHeight;c.imageSmoothingEnabled=true;c.drawImage(padre,-w/2,-h+3,w,h);c.restore();return;}
 const cloth=c.createLinearGradient(-25,0,25,0);cloth.addColorStop(0,'#171825');cloth.addColorStop(.6,lit?'#535068':'#343042');cloth.addColorStop(1,'#22202e');
 c.fillStyle=cloth;c.strokeStyle='#1a1421';c.lineWidth=2;
 c.beginPath();c.moveTo(-12,-63);c.quadraticCurveTo(-30,-49,-30,-22);c.lineTo(-24,-14);c.lineTo(-19,-17);c.lineTo(-24,0);c.quadraticCurveTo(0,7,23,0);c.lineTo(17,-17);c.lineTo(24,-16);c.lineTo(30,-26);c.quadraticCurveTo(22,-60,13,-63);c.closePath();c.fill();c.stroke();
 c.fillStyle=lit?'#f3d59d':'#caa675';c.beginPath();c.moveTo(-10,-64);c.lineTo(-5,-61);c.lineTo(-7,-8);c.lineTo(-14,-8);c.closePath();c.fill();
 c.beginPath();c.moveTo(10,-64);c.lineTo(5,-61);c.lineTo(7,-8);c.lineTo(14,-8);c.closePath();c.fill();
 c.fillStyle='#f3eadc';c.fillRect(-5,-63,10,4);
 c.fillStyle='#eed1ae';c.beginPath();c.ellipse(0,-73,12,16,0,0,7);c.fill();
 c.fillStyle='#d0c4bb';c.beginPath();c.moveTo(-12,-72);c.quadraticCurveTo(-19,-91,-1,-91);c.quadraticCurveTo(13,-93,13,-78);c.lineTo(5,-84);c.lineTo(-11,-79);c.closePath();c.fill();
 c.fillStyle='#211a2b';c.fillRect(-6,-74,2,2);c.fillRect(5,-74,2,2);
 c.strokeStyle='#be8d78';c.lineWidth=1.3;c.beginPath();c.arc(0,-66,4,0,Math.PI);c.stroke();
 c.restore();
}
function priest(e){
 const s=run,age=s.clock-s.sceneAt;
 if(s.mode==='transform'){
  const u=clamp(age/54,0,1);priestBody(e,false,1-u);mobSprite(e,u,true);
 }else if(s.mode==='purify'){
  const u=clamp((age-53)/45,0,1);mobSprite(e,1-u,true);priestBody(e,true,u);
 }else priestBody(e,s.mode==='free',1);
 label(x,s.mode==='free'?'Padre Elías · libre':'Padre Elías',e.x-cam.x,e.y-cam.y-106,s.mode==='free'?'#ffe7b9':'#ead2fa');
}
function areaMark(c,m,color,u,impact=false){
 c.save();c.translate(m.x-cam.x,m.y-cam.y);
 c.strokeStyle=impact?'#fff1d3':color;c.fillStyle=color;c.lineWidth=impact?3.5:1.8;
 c.beginPath();
 if(m.mode==='fan'){c.rotate(m.angle);c.moveTo(0,0);c.arc(0,0,m.r,-m.half,m.half);c.closePath();}
 else if(m.mode==='lane'){c.rotate(m.angle);c.rect(-2,-m.width,m.r+2,m.width*2);}
 else{c.arc(0,0,m.r,0,Math.PI*2);if(m.mode==='ring'){c.moveTo(m.inner,0);c.arc(0,0,m.inner,0,Math.PI*2,true);}}
 c.globalAlpha=impact?.34*u:.10+.17*u;c.fill('evenodd');c.globalAlpha=impact?.81*u:.72;c.stroke();
 if(!impact&&(m.mode==='disc'||m.mode==='ring')){
  c.beginPath();c.arc(0,0,m.r-4,-Math.PI/2,(-.5+2*u)*Math.PI);c.stroke();
 }
 c.restore();
}
function storyFx(){
 const s=run,e=s.final;if(!e||!['transform','purify'].includes(s.mode))return;
 const dx=e.x-cam.x,dy=e.y-cam.y-46,age=s.clock-s.sceneAt;
 x.save();x.translate(dx,dy);
 if(s.mode==='transform'){
  const u=clamp(age/54,0,1);x.strokeStyle='#d37eb9';x.lineWidth=2.1;x.globalAlpha=Math.sin(Math.PI*u)*.79;
  for(let i=0;i<3;i++){x.beginPath();x.ellipse(0,-i*22,31+u*25+i*8,13+u*7,-.1,0,7);x.stroke();}
 }else{
  const u=clamp(age/118,0,1),q=s.q,f=Math.sin(Math.PI*u),qx=q.x-e.x+q.face*LANTERN_X,qy=q.y-e.y+46-LANTERN_Y;
  x.strokeStyle='#fff0b4';x.fillStyle='#ffee9b';x.lineWidth=2;x.globalAlpha=f*.8;
  x.beginPath();x.moveTo(qx,qy);x.quadraticCurveTo(qx*.54,-89,0,-12);x.stroke();
  for(let i=0;i<3;i++){const r=16+36*u+i*10;x.beginPath();x.ellipse(0,-7-i*12,r,r*.40,-.16,0,7);x.stroke();}
  for(let i=0;i<8;i++){const a=i*Math.PI/4+u*.8,r=15+u*60;x.fillRect(Math.cos(a)*r-1.2,Math.sin(a)*r*.63-1.7,3,3);}
 }
 x.restore();
}
function ally(q){
 if(q.hidden)return;
 const c=x,px=q.x-cam.x,py=q.y-cam.y,w=VICKY;
 c.save();c.translate(px,py);
 if(Number.isFinite(q.appear)){const u=clamp((run.clock-q.appear)/14,0,1);c.globalAlpha*=u;}
 c.fillStyle='#171522a8';c.beginPath();c.ellipse(0,1,12,4.5,0,0,7);c.fill();
 if(run.mode==='ask'){
  const h=w*.87,aspect=ready(babyBottle)?babyBottle.naturalWidth/babyBottle.naturalHeight:1;
  if(ready(babyBottle)){
   const dy=Math.sin(run.clock*.062)*.38;c.imageSmoothingEnabled=true;
   c.drawImage(babyBottle,-h*aspect/2,-h+1+dy,h*aspect,h);
   stats.bottleDraws++;
  }else{
   // Offline asset fallback: same silhouette, swap the prop only for the request.
   if(ready(sprite)&&sprite.naturalWidth===768)c.drawImage(sprite,0,0,125,192,-w*.5,-w+5,w*125/192,w);
   else{
    c.fillStyle='#a74c74';c.beginPath();c.moveTo(0,-25);c.lineTo(-11,0);c.lineTo(11,0);c.closePath();c.fill();
    c.fillStyle='#ebc7a7';c.beginPath();c.arc(0,-33,7.5,0,7);c.fill();
   }
   c.save();c.translate(13,-29);c.rotate(.44);c.strokeStyle='#b484ab';c.lineWidth=2;c.beginPath();c.arc(-5,0,4,1.15,5);c.stroke();
   c.beginPath();c.arc(5,0,4,-2,2);c.stroke();
   c.fillStyle='#ffe8c8';c.fillRect(-4,-6,8,13);c.fillStyle='#efaec5';c.fillRect(-5,-8,10,3);
   c.fillStyle='#ebc190';c.beginPath();c.arc(0,-9.5,2.4,0,7);c.fill();c.restore();
  }
  label(c,'Princesa Victoria',0,-74,'#ffe2ba');c.restore();return;
 }
 if(ready(sprite)&&sprite.naturalWidth===768&&sprite.naturalHeight>=384){
  const row=q.cast>0&&sprite.naturalHeight===576?2:q.walk?1:0,col=q.cast>0&&row===2?(q.cast>20?0:q.cast>16?1:q.cast>12?2:q.cast>4?3:2):q.walk?Math.floor(q.distance/6)%4:Math.floor(run.clock/19)%4;
  c.save();c.scale(q.face,1);
  c.drawImage(sprite,Math.max(0,col)*sw,row*sw,sw,sw,-w/2,-w+5,w,w);c.restore();stats.atlasDraws++;
 }else{c.save();c.scale(VICKY/116,VICKY/116);c.fillStyle='#a74c74';c.beginPath();c.moveTo(0,-29);c.lineTo(-15,0);c.lineTo(15,0);c.closePath();c.fill();c.fillStyle='#eacaa4';c.beginPath();c.arc(0,-38,9,0,7);c.fill();c.fillStyle='#e8bd62';c.fillRect(-7,-49,14,4);c.restore();}
 if(q.cast>0){const u=1-q.cast/24;c.save();c.translate(q.face*(19+u*6)*VICKY/116,(-46-u*28)*VICKY/116);c.scale(VICKY/116,VICKY/116);
  c.strokeStyle='#fff0b4';c.globalAlpha=(1-u)*.68+.18;c.beginPath();c.arc(0,0,6+u*11,-Math.PI*.5,Math.PI*(.4+u*2));c.stroke();
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;const v=8+11*u;c.fillStyle='#fff3cc';c.fillRect(Math.cos(a)*v-1.5,Math.sin(a)*v-1,3,2);}
  c.restore();
 }
 label(c,'Princesa Victoria',0,-75,'#ffe2ba');c.restore();
}
const paintGround=root.newen227PaintArena;
root.newen227PaintArena=function(){if(run){arena();return;}return paintGround?.apply(this,arguments);};
const ent0=drawEnt;
drawEnt=function(e){if(run&&e?.t==='rosePriest'){priest(e);return;}if(run&&e?.roseEnemy&&!e.dead){mobSprite(e);return;}if(run&&e?.t==='roseAlly'){ally(e);return;}if(run&&e?.t==='roseExit'){arch(x,e.x-cam.x,e.y-cam.y,true,true);label(x,'Salida',e.x-cam.x,e.y-cam.y-65);return;}return ent0.apply(this,arguments);};
const fx0=drawFx;
drawFx=function(){
 const value=fx0.apply(this,arguments);if(!P)return value;
 if(!run){
  const e=entry(P);
  if(gw===WORLD&&!root.newen227Dungeon&&e&&Math.abs(e.x-cam.x-W/2)<W/2+160&&Math.abs(e.y-cam.y-H/2)<H/2+160){
   exterior(x,e.x-cam.x,e.y-cam.y);label(x,TEMPLE,e.x-cam.x,e.y-cam.y-112);
  }
  return value;
 }
 for(const e of ent){
  if(e.roseEnemy&&!e.dead&&e.wind&&e.mark){const c=cfg[e.k];areaMark(x,e.mark,c.color,clamp(1-e.wind/c.wind,0,1));}
 }
 if(run.impact)areaMark(x,run.impact.mark,run.impact.color,run.impact.life/15,true);
 storyFx();
 if(run.bolt){
  const b=run.bolt,px=b.x-cam.x,py=b.y-cam.y;x.save();
  for(let i=b.tail.length-1;i>=0;i--){const o=b.tail[i];x.globalAlpha=.5*(1-i/7);x.fillStyle='#ffcf83';x.beginPath();x.arc(o.x-cam.x,o.y-cam.y,Math.max(1,4-i*.55),0,7);x.fill();}
  x.globalAlpha=1;x.shadowColor='#ffc883';x.shadowBlur=14;x.fillStyle='#fff0c3';x.beginPath();x.arc(px,py,5.5,0,7);x.fill();x.restore();
 }
 if(run.flare){const k=run.flare,u=1-k.life/13,x0=k.x-cam.x,y0=k.y-cam.y;
  x.save();x.globalAlpha=1-u;x.strokeStyle='#ffe8a7';x.lineWidth=2;x.beginPath();x.arc(x0,y0,5+22*u,0,7);x.stroke();
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.23,v=9+u*18;x.fillStyle='#fff4c1';x.fillRect(x0+Math.cos(a)*v-1.5,y0+Math.sin(a)*v-1.5,3,3);}x.restore();
 }
 if(run.ward>0||run.guardFlash>0){const px=P.x-cam.x,py=P.y-cam.y-20,hit=run.guardFlash>0,u=hit?1-run.guardFlash/18:0;
  x.save();x.strokeStyle='#ffe0a2';x.lineWidth=hit?3:1.8;x.globalAlpha=hit?(1-u)*.92:.65;
  x.fillStyle='#ffda7f21';x.beginPath();x.ellipse(px,py,29+u*15,38+u*12,0,0,7);x.fill();x.stroke();
  if(!hit){x.setLineDash([2,5]);x.beginPath();x.ellipse(px,py,33,41,0,0,7);x.stroke();}x.restore();
 }
 return value;
};
root.Newen18212Rose={begin,leave,active,canEnter,helpVicky,entry:(a=P)=>entry(a),title:TEMPLE,princess:PRINCESS,world:WORLD,min:MIN,scale:(k,l)=>cfg[k]?values(k,l):null,visual:visualState,stageNames:()=>[...guardians.map(k=>cfg[k].name),cfg.rose_priest.name],stats:()=>({...stats,mode:run?.mode||null,stage:run?.stage||0,stageClock:run?.clock||0,sprite:!!ready(sprite)}),arena:()=>({...A})};
})(window);

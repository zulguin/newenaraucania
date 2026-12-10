/* Newen 18.218: two isolated PvE caves linked to the Europe travel quests. */
(function(root){'use strict';
if(root.Newen18218EuropeCaves)return;
const world=4, data={
 contrabando:{id:'contrabando',name:'Cueva del Contrabando',x:1900,y:1922,min:14,ax:2410,ay:2530,accent:'#df9d58',walls:'#554039',floor:'#403237',motif:'cargo',
  intro:'Sigue las cajas robadas hasta el jefe contrabandista.',boss:'Jefe Contrabandista',onClear:'Recuperaste el libro de pagos. Vuelve con quien te dio el encargo.'},
 peaje:{id:'peaje',name:'Gruta del Peaje',x:3270,y:1000,min:27,ax:3820,ay:2410,accent:'#97bdcb',walls:'#414858',floor:'#313b49',motif:'barrier',
  intro:'Cruza las barricadas y recupera el sello del camino.',boss:'Alcaide del Peaje Falso',onClear:'Recuperaste la orden de embarque. Vuelve con quien te dio el encargo.'}
};
const rx=275,ry=245,div=-17,doorDx=43, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const sprite=new Image();sprite.decoding='async';sprite.src='assets/newen325_english_h_32.webp?v=18218';
const thiefArt=()=>sprite.complete&&sprite.naturalWidth===896&&sprite.naturalHeight===1792;
let cave=null, totals={entered:0,cleared:0,strikes:0};
const hud=document.createElement('aside'), action=document.createElement('button');
hud.id='n18218CaveStatus';hud.setAttribute('aria-live','polite');hud.hidden=true;
hud.style.cssText='position:fixed;z-index:29;left:50%;top:70px;transform:translateX(-50%);padding:5px 12px;max-width:86vw;border:1px solid #b69277;border-radius:8px;background:#211b26ed;color:#fff0dd;text-align:center;font:650 12px system-ui;pointer-events:none';
action.id='n18218CaveAction';action.type='button';action.hidden=true;
action.style.cssText='position:fixed;z-index:48;left:50%;bottom:122px;transform:translateX(-50%);border:1px solid #d0ae8d;border-radius:10px;background:#30273c;color:#fff0db;padding:9px 12px;font:700 13px system-ui;touch-action:manipulation;white-space:nowrap';
document.body.append(hud,action);
const playing=()=>!!(P&&state==='play'&&ov.hidden&&!newenMenuPaused());
const surface=()=>P&&gw===world&&!root.newen227Dungeon&&root.Newen18213Europe?.surface();
const siteNear=()=>surface()&&(Object.values(data).find(s=>dist(s,P)<120)||null);
const clearInput=()=>{want=0;joy.x=joy.y=0;for(const k of Object.keys(keys))keys[k]=false;};
const recam=()=>{cam.x=clamp(P.x-W/2,0,Math.max(0,WW-W));cam.y=clamp(P.y-H/2,0,Math.max(0,WH-H));};
const sayC=(s,c='#ffdda9')=>say(s,c);
function bandit(role,x,y){
 const s=cave.site,hard=s.id==='peaje',boss=role==='boss';
 const hp=(boss?hard?386:206:role==='bolt'?hard?139:94:hard?147:82);
 const names={knife:hard?'Salteador del Puente':'Cuchillo del Contrabando',bolt:hard?'Ballestero del Peaje':'Vigía de la Cueva',boss:s.boss};
 const e={t:'mob',k:'n18218_'+role,n18218CaveEnemy:true,n18218Role:role,name:names[role],x,y,hp,mhp:hp,lvl:s.min+(boss?2:0),tier:0,dmg:boss?hard?27:18:hard?19:12,sp:0,sz:boss?1.2:.95,armor:0,cd:1e8,hit:0,spawn:0,
  face:1,walk:false,distance:0,cool:boss?53:27,wind:0,turn:0};
 if(cave.cross){e.hp=e.mhp=Math.round(e.mhp*2.95);e.dmg=Math.round(e.dmg*1.48);e.lvl=Math.max(100,Math.floor(P.lvl));}
 ent.push(e);return e;
}
const live=()=>ent.filter(e=>e?.n18218CaveEnemy&&!e.dead&&e.hp>0);
function begin(id){
 const s=data[id];
 const bridge=root.Newen18261Crossover,cross=!!bridge?.claim(id,'endgame');
 if(!cross&&bridge&&!bridge.home('europe',P)){sayC('Expedición de otra facción: nivel 100 y solo dificultad Élite.');return false;}
 if(!s||cave||!playing()||room||root.__newenTutorialPractice||(!cross&&(!surface()||dist(s,P)>=120)))return false;
 if(Number(P.lvl)<s.min){sayC(s.name+' · Requiere nivel '+s.min);return false;}
 cave={site:s,cross,owner:P,world:gw,from:{x:P.x,y:P.y,fx:P.fx,fy:P.fy},arena:root.newen227Dungeon,ent,drops,projectiles,zaps,pet,terrainFx,fxs,fl,enemyShots:enemyShots.slice(),sp,clock:0,wave:1,done:false,burst:null,at:0};
 root.newen227Dungeon={newen18218Cave:s.id};
 ent=[{t:'n18218CaveExit',x:s.ax-175,y:s.ay+196}];drops=[];projectiles=[];zaps=[];pet=null;terrainFx=null;fxs=[];fl=[];enemyShots.length=0;
 P.x=s.ax-25;P.y=s.ay+173;P.fx=0;P.fy=-1;
 bandit('knife',s.ax-95,s.ay+49);
 bandit(s.id==='peaje'?'bolt':'knife',s.ax+95,s.ay+46);
 if(s.id==='peaje')bandit('knife',s.ax+18,s.ay+7);
 totals.entered++;sayC(s.intro);clearInput();recam();sync();return true;
}
function leave(reason='exit'){
 if(!cave)return false;
 const s=cave;cave=null;root.newen227Dungeon=s.arena||null;
 ent=s.ent;drops=s.drops;projectiles=s.projectiles;zaps=s.zaps;pet=s.pet;terrainFx=s.terrainFx;fxs=s.fxs;fl=s.fl;sp=s.sp;
 enemyShots.length=0;for(const v of s.enemyShots)enemyShots.push(v);
 if(P===s.owner&&gw===s.world){
  Object.assign(P,s.from);
  if(reason==='death'){P.hp=maxHp();sayC('Te recuperas al salir de la cueva. Puedes volver a intentarlo.','#ffd4a0');}
  recam();
 }
 hud.hidden=action.hidden=true;clearInput();if(reason==='exit'&&P===s.owner)save();return true;
}
function sync(){
 if(cave){
  const s=cave;const text=s.done?s.site.onClear:s.wave===1?'1/2 · Despeja el escondite ('+live().length+')':'2/2 · '+s.site.boss;
  if(hud.textContent!==text)hud.textContent=text;
  hud.hidden=!playing();
  action.hidden=!playing()||(!s.done&&dist(P,{x:s.site.ax-175,y:s.site.ay+196})>=104);
  if(action.textContent!=='Salir de la cueva')action.textContent='Salir de la cueva';
 }else{
  hud.hidden=true;const p=playing()&&!room&&siteNear();
  action.hidden=!p;
  if(p){const text=p.name+' · Nv '+p.min;if(action.textContent!==text)action.textContent=text;}
 }
}
action.addEventListener('click',()=>{if(cave){if(!action.hidden)leave();}else{const p=siteNear();if(p){const go=()=>begin(p.id);if(P.lvl<p.min||!root.Newen18260DungeonLore?.ask(p.id,go))go();}}});
function position(e,u,v){
 const s=cave.site;
 e.x=clamp(u,s.ax-rx+24,s.ax+rx-24);e.y=clamp(v,s.ay+(cave.wave===1?div+13:-ry+24),s.ay+ry-23);
}
function crossing(x,y,ny){const s=cave.site,mid=s.ay+div;if(Math.abs(x-s.ax)>=doorDx&&(y<mid)!==(ny<mid))return mid+(y<mid?-2:2);return ny;}
function telegraph(e){
 const a=Math.atan2(P.y-e.y,P.x-e.x),cross=e.n18218Role==='bolt',boss=e.n18218Role==='boss',hard=cave.site.id==='peaje',n=e.turn++;
 if(cross||(boss&&hard&&n%2===0))return {kind:'lane',x:e.x,y:e.y,a,length:Math.min(235,Math.max(134,dist(P,e)+44)),width:boss?21:12,span:boss?46:41};
 if(boss)return {kind:'disc',x:P.x,y:P.y,a,r:hard?58:53,span:48};
 return {kind:'fan',x:e.x,y:e.y,a,r:59,half:.79,span:32};
}
function contains(shape,p){
 const x=p.x-shape.x,y=p.y-shape.y,d=Math.hypot(x,y);
 if(shape.kind==='disc')return d<=shape.r;
 const a=Math.cos(shape.a),b=Math.sin(shape.a),u=x*a+y*b,v=-x*b+y*a;
 if(shape.kind==='lane')return u>=0&&u<=shape.length&&Math.abs(v)<=shape.width;
 return d<=shape.r&&u>=0&&Math.abs(Math.atan2(v,u))<=shape.half;
}
function sidestep(e,p,sp){
 const s=cave.site,mid=s.ay+div;
 let tx=p.x,ty=p.y;
 if(cave.wave>1&&(ty<mid)!==(e.y<mid)){tx=s.ax;if(Math.abs(e.x-s.ax)>doorDx-12)ty=mid+(e.y<mid?-26:26);}
 const d=Math.hypot(tx-e.x,ty-e.y);if(d<=1)return;
 const u=e.x+(tx-e.x)/d*sp,v=e.y+(ty-e.y)/d*sp;
 e.walk=true;e.distance+=sp;position(e,u,crossing(u,e.y,v));
 if(Math.abs(tx-e.x)>3)e.face=tx<e.x?-1:1;
}
function combat(s){
 for(const e of live()){
  e.walk=false;
  if(e.wind>0){
   if(--e.wind===0){
    if(contains(e.warn,P)){hurt(e.dmg);totals.strikes++;if(cave!==s)return;}
    s.burst={shape:e.warn,life:12};e.nextRecover=s.clock+9;e.cool=e.n18218Role==='boss'?80:66;
   }
   continue;
  }
  if(e.cool>0)e.cool--;
  const d0=dist(P,e),boss=e.n18218Role==='boss',bolt=e.n18218Role==='bolt';
  if(e.cool<=0&&d0<(boss?137:bolt?181:69)){
   e.warn=telegraph(e);e.wind=e.warn.span;e.face=P.x<e.x?-1:1;
  }else if(d0>(bolt?116:boss?45:39)&&s.clock>(e.nextRecover||0))sidestep(e,P,bolt?.88:boss?.92:1.18);
 }
 if(s.burst&&--s.burst.life<=0)s.burst=null;
}
function checkClear(s){
 if(s.done||live().length)return;
 if(s.wave===1){
  s.wave=2;s.at=s.clock+48;sayC('La reja cede. Sigue al cabecilla.');
 }else if(s.wave===2&&s.clock>=s.at){
  s.wave=3;bandit('boss',s.site.ax,s.site.ay-131);
  if(s.site.id==='peaje')bandit('bolt',s.site.ax-122,s.site.ay-107);
 }else if(s.wave===3)clear(s);
}
const update0=update;
update=function(){
 if(cave&&(P!==cave.owner||gw!==cave.world))leave('world');
 if(!cave){const ret=update0.apply(this,arguments);sync();return ret;}
 const s=cave,oldY=P.y,result=update0.apply(this,arguments);
 if(s!==cave)return result;
 if(playing()){
  ent=ent.filter(e=>e?.n18218CaveEnemy||e?.t==='n18218CaveExit');
  position(P,P.x,crossing(P.x,oldY,P.y));recam();s.clock++;
  combat(s);if(cave===s)checkClear(s);
 }
 sync();return result;
};
const kill0=onKill;
onKill=function(e){if(cave&&e?.n18218CaveEnemy){e.dead=1;return;}return kill0.apply(this,arguments);};
const die0=die;die=function(){if(cave){leave('death');return;}return die0.apply(this,arguments);};
const save0=save;
save=function(){if(!cave||P!==cave.owner)return save0.apply(this,arguments);const inside={x:P.x,y:P.y,fx:P.fx,fy:P.fy};Object.assign(P,cave.from);try{return save0.apply(this,arguments);}finally{Object.assign(P,inside);}};
const load0=loadGame;loadGame=function(){if(cave)leave('load');return load0.apply(this,arguments);};
const start0=start;start=function(){if(cave)leave('start');return start0.apply(this,arguments);};
const go0=worldGo;worldGo=function(){if(cave)leave('world');return go0.apply(this,arguments);};
const vil0=newenVillageInside;newenVillageInside=function(){return cave?false:vil0.apply(this,arguments);};
const def0=newenVillageDefense;newenVillageDefense=function(){if(!cave)return def0.apply(this,arguments);};
const tower0=towerStep;towerStep=function(){if(!cave)return tower0.apply(this,arguments);};
const pet0=petStep;petStep=function(){if(!cave)return pet0.apply(this,arguments);};
if(typeof newenHordeStep==='function'){const h=newenHordeStep;newenHordeStep=function(){if(!cave)return h.apply(this,arguments);};}
function clear(s){
 if(s.done)return;
 s.done=true;totals.cleared++;
 if(s.cross){root.Newen18261Crossover?.complete(s.site.id);P.cu=(P.cu||0)+(s.site.id==='peaje'?240:185);sayC('Expedición Élite completada. Volverás a tu punto de origen.','#d2edac');save();return;}
 P.newen18218Caves=P.newen18218Caves||{};
 P.newen18218Caves[s.site.id]=true;
 root.dispatchEvent(new CustomEvent('newen:europe-cave',{detail:{id:s.site.id}}));
 sayC(s.site.onClear,'#d2edac');save();
}
function label(c,t,a,b,fill='#ffe3b2'){
 c.save();c.font='bold 12px system-ui';c.textAlign='center';c.lineWidth=3.4;c.strokeStyle='#191724';c.fillStyle=fill;
 c.strokeText(t,a,b);c.fillText(t,a,b);c.restore();
}
function arch(c,px,py,site,exit){
 c.save();c.translate(px,py);const k=exit?.61:1;c.scale(k,k);
 c.fillStyle='#211c26';c.beginPath();c.ellipse(0,4,54,11,0,0,7);c.fill();
 const q=c.createLinearGradient(-42,-66,39,-4);q.addColorStop(0,'#746575');q.addColorStop(1,site.walls);
 c.fillStyle=q;c.strokeStyle='#302535';c.lineWidth=4;c.beginPath();c.moveTo(-43,0);c.lineTo(-35,-27);c.lineTo(-36,-54);c.lineTo(-22,-72);c.lineTo(0,-79);c.lineTo(25,-70);c.lineTo(39,-48);c.lineTo(36,-30);c.lineTo(46,0);c.closePath();c.fill();c.stroke();
 c.fillStyle='#181522';c.beginPath();c.moveTo(-26,1);c.lineTo(-23,-43);c.quadraticCurveTo(-15,-62,0,-64);c.quadraticCurveTo(19,-62,24,-40);c.lineTo(29,1);c.closePath();c.fill();
 c.strokeStyle=site.accent;c.lineWidth=1.5;c.beginPath();c.moveTo(-23,-7);c.lineTo(-19,-38);c.quadraticCurveTo(-15,-60,0,-60);c.quadraticCurveTo(17,-57,21,-37);c.lineTo(23,-12);c.stroke();
 c.fillStyle='#957058';c.fillRect(-42,-38,6,10);c.fillRect(36,-38,6,10);
 c.fillStyle=site.accent;c.beginPath();c.arc(-39,-40,4,0,7);c.fill();c.beginPath();c.arc(39,-40,4,0,7);c.fill();
 c.restore();
}
function supply(c,x,y,hard,n){
 c.save();c.translate(x,y);c.rotate(n*.17-.3);
 if(hard){
  c.strokeStyle='#827280';c.lineWidth=4;
  c.beginPath();c.moveTo(-18,0);c.lineTo(-17,-34);c.moveTo(19,0);c.lineTo(18,-34);c.moveTo(-18,-26);c.lineTo(18,-24);c.moveTo(-18,-15);c.lineTo(18,-14);c.stroke();
  c.strokeStyle='#555063';c.lineWidth=1;c.beginPath();c.moveTo(-16,-23);c.lineTo(16,-21);c.stroke();
 }else{
  c.fillStyle='#a37358';c.strokeStyle='#58424a';c.lineWidth=2;c.fillRect(-13,-23,25,22);c.strokeRect(-13,-23,25,22);c.beginPath();c.moveTo(-13,-22);c.lineTo(12,-3);c.moveTo(11,-22);c.lineTo(-12,-2);c.stroke();
  c.fillStyle='#ca9265';c.beginPath();c.moveTo(-15,-22);c.lineTo(-8,-29);c.lineTo(16,-29);c.lineTo(12,-22);c.fill();c.stroke();
 }
 c.restore();
}
function torch(c,x,y,accent,t){
 c.save();c.translate(x,y);const r=47+3*Math.sin(t*.12+x);const g=c.createRadialGradient(0,-13,0,0,-13,r);
 g.addColorStop(0,accent+'90');g.addColorStop(.62,accent+'28');g.addColorStop(1,accent+'00');
 c.fillStyle=g;c.fillRect(-r,-r-13,r*2,r*2);
 c.fillStyle='#706071';c.fillRect(-4,-8,8,9);c.fillStyle='#ffe5b2';c.beginPath();c.ellipse(0,-13,3.2,5.4+Math.sin(t*.15+y),.05,0,7);c.fill();c.restore();
}
function paint(){
 const s=cave.site,c=x,hard=s.id==='peaje';
 c.save();c.fillStyle=hard?'#161b27':'#1b1824';c.fillRect(-W,-H,3*W,3*H);c.translate(s.ax-cam.x,s.ay-cam.y);
 c.fillStyle=s.walls;c.fillRect(-rx-9,-ry-9,rx*2+18,ry*2+18);
 c.save();c.beginPath();c.rect(-rx,-ry,rx*2,ry*2);c.clip();
 c.fillStyle=s.floor;c.fillRect(-rx,-ry,rx*2,ry*2);
 for(let j=0;j<22;j++)for(let i=0;i<16;i++){
  const a=-rx+i*39+(j%2?17:-20),b=-ry+j*23,t=(i*13+j*17)%9;
  c.fillStyle=hard?['#47505b','#434b55','#434c5b','#465363','#4a535f','#424a59','#44505d','#45505f','#46505e'][t]:
   ['#55424a','#594750','#5a4a4b','#5a484c','#5e4a4b','#56444f','#5b494d','#54434e','#554248'][t];
  c.fillRect(a,b,36,20);c.fillStyle='#e6cbbb20';c.fillRect(a+1,b+1,34,1);
 }
 c.strokeStyle='#2a2331';c.lineWidth=8;c.beginPath();c.moveTo(-rx,div);c.lineTo(-doorDx,div);c.moveTo(doorDx,div);c.lineTo(rx,div);c.stroke();
 c.strokeStyle=s.accent+'60';c.lineWidth=2;c.stroke();
 if(cave.wave===1){c.strokeStyle='#957d77';c.lineWidth=3;for(let i=-37;i<=38;i+=9){c.beginPath();c.moveTo(i,div-9);c.lineTo(i,div+9);c.stroke();}}
 for(const [a,b,n] of [[-198,116,0],[-217,-115,2],[197,95,3],[221,-134,4],[134,-192,1]])supply(c,a,b,hard,n);
 c.restore();
 for(const a of [-rx+26,rx-26])for(const b of [-ry+32,div+17,ry-37])torch(c,a,b,s.accent,cave.clock);
 if(cave.done){
  c.strokeStyle=s.accent;c.globalAlpha=.65;c.beginPath();c.arc(0,-125,30+Math.sin(cave.clock*.11)*3,0,7);c.stroke();
 }
 c.restore();
}
function darkBandit(e){
 const c=x,s=cave.site,hard=s.id==='peaje',boss=e.n18218Role==='boss',n=e.n18218Role==='bolt';
 const u=e.walk?Math.sin(e.distance*.32):Math.sin(cave.clock*.06)*.16,w=e.wind>0?1-e.wind/e.warn.span:0;
 c.save();c.translate(e.x-cam.x,e.y-cam.y);
 c.fillStyle='#201925a4';c.beginPath();c.ellipse(0,1,boss?19:15,6,0,7);c.fill();
 c.save();c.scale(e.face*(boss?1.27:1),boss?1.27:1);c.translate(0,-Math.abs(u)*1.1);
 c.lineJoin='round';c.lineCap='round';
 if(thiefArt()){
  const pose=e.wind>0?3:e.walk?1:0,frame=e.wind>0?clamp(Math.floor(w*4),0,3):e.walk?Math.floor(e.distance/5)%4:Math.floor(cave.clock/24)%4;
  c.imageSmoothingEnabled=true;c.filter=hard?'saturate(.65) hue-rotate(21deg)':'saturate(.82)';c.drawImage(sprite,frame*224,pose*224,224,224,-53,-98,106,107);
  c.filter='none';
 }else{
 const poly=(col,p)=>{
  c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
  c.strokeStyle='#281c2a';c.lineWidth=1.5;c.stroke();
 };
 poly('#2d283b',[[-9,-23],[-4,-23],[-5+u*3,-4],[-12+u*4,0],[-14+u*3,-3]]);
 poly('#3e3044',[[3,-23],[9,-23],[13-u*3,-1],[7-u*3,1],[5-u*3,-6]]);
 const mantle=c.createLinearGradient(-16,0,17,0);mantle.addColorStop(0,hard?'#35495a':'#714b56');mantle.addColorStop(.63,hard?'#687687':'#9a6a68');mantle.addColorStop(1,hard?'#304559':'#523442');
 poly(mantle,[[-8,-53],[9,-52],[17,-44],[13,-26],[16,-15],[7,-10],[-2,-18],[-14,-15],[-17,-31],[-14,-47]]);
 poly('#dbc099',[[-5,-60],[11,-61],[13,-51],[6,-46],[-1,-49]]);
 poly(hard?'#3f5568':'#775163',[[-9,-57],[-7,-67],[2,-70],[11,-65],[14,-60],[6,-60],[0,-55],[-3,-49],[-8,-49]]);
 poly('#343146',[[2,-54],[13,-54],[11,-49],[6,-46],[1,-51]]);
 c.fillStyle='#352831';c.fillRect(8,-58,2,2);
 poly(n?'#6e4c50':hard?'#768393':'#a9776b',[[7,-49],[13,-47],[18,-39-7*w],[22,-34-12*w],[17,-29-12*w],[11,-34-4*w],[4,-43]]);
 c.save();c.translate(21,-31-12*w);c.rotate(n?.89:.47-w*1.08);
 c.strokeStyle='#563549';c.lineWidth=4;c.beginPath();c.moveTo(0,10);c.lineTo(0,-20);c.stroke();
 if(n){c.strokeStyle='#d6b59c';c.lineWidth=2;c.beginPath();c.moveTo(-11,-19);c.lineTo(0,-12);c.lineTo(11,-19);c.lineTo(0,-3);c.closePath();c.stroke();}
 else{poly(boss?'#b9b7ba':'#cab5ab',[[0,-30],[5,-20],[4,-4],[-4,-4],[-4,-20]]);c.fillStyle=s.accent;c.fillRect(-7,-5,14,2);}
 c.restore();
 c.fillStyle='#46333c';c.fillRect(-13,-29,23,4);c.fillStyle=s.accent;c.fillRect(0,-30,4,5);
 }
 c.restore();
 const bw=boss?86:55,h=boss?91:73;c.fillStyle='#232030';c.fillRect(-bw/2,-h,bw,6);c.fillStyle=hard?'#8dbec9':'#d29b75';c.fillRect(-bw/2+1,-h+1,(bw-2)*clamp(e.hp/e.mhp,0,1),4);
 label(c,e.name,0,-h-6,'#ffdfbc');c.restore();
}
function area(c,s,u,impact){
 c.save();c.translate(s.x-cam.x,s.y-cam.y);c.beginPath();
 if(s.kind==='lane'){c.rotate(s.a);c.rect(0,-s.width,s.length,s.width*2);}
 else if(s.kind==='fan'){c.rotate(s.a);c.moveTo(0,0);c.arc(0,0,s.r,-s.half,s.half);c.closePath();}
 else c.arc(0,0,s.r,0,7);
 c.fillStyle=cave.site.accent;c.globalAlpha=impact?.25*u:.10+.17*u;c.fill();
 c.strokeStyle=impact?'#fff1c5':cave.site.accent;c.globalAlpha=impact?u*.88:.83;c.lineWidth=impact?3:1.8;c.stroke();c.restore();
}
const paint0=root.newen227PaintArena;
root.newen227PaintArena=function(){if(cave){paint();return;}return paint0?.apply(this,arguments);};
const entity0=drawEnt;
drawEnt=function(e){
 if(cave&&e?.n18218CaveEnemy){if(!e.dead)darkBandit(e);return;}
 if(cave&&e?.t==='n18218CaveExit'){arch(x,e.x-cam.x,e.y-cam.y,cave.site,true);label(x,'Salida',e.x-cam.x,e.y-cam.y-57);return;}
 return entity0.apply(this,arguments);
};
const fx0=drawFx;
drawFx=function(){
 const ret=fx0.apply(this,arguments);if(!P)return ret;
 if(cave){for(const e of live())if(e.warn&&e.wind>0)area(x,e.warn,1-e.wind/e.warn.span,false);
  if(cave.burst)area(x,cave.burst.shape,cave.burst.life/12,true);return ret;
 }
 if(root.Newen18213Europe?.surface())for(const e of Object.values(data)){
  const a=e.x-cam.x,b=e.y-cam.y;if(a<-120||a>W+120||b<-120||b>H+175)continue;
  arch(x,a,b,e,false);label(x,e.name+' · Nv '+e.min,a,b-86);
 }
 return ret;
};
root.Newen18218EuropeCaves={sites:()=>Object.fromEntries(Object.entries(data).map(([id,v])=>[id,{id,x:v.x,y:v.y,min:v.min,name:v.name}])),active:()=>!!cave,begin,leave,stats:()=>({...totals,id:cave?.site.id||null,wave:cave?.wave||0,done:!!cave?.done,foes:cave?live().length:0})};
})(window);

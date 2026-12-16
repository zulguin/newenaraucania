/* Newen 18.67 · Kyma, protectora de los bosques.
 * Two 16-frame atlases; independent ground/body/weapon/projectile/particle passes.
 * The 25% HP boundary is enforced at the damage property, including lethal hits.
 */
(function(root){'use strict';
if(root.Newen67Kyma)return;
const TAU=Math.PI*2,KEY='kyma67',COOLDOWN=30*60*1000;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const doc=typeof document==='undefined'?null:document;
const instance=()=>root.newen227Dungeon||root.newen234CaveState?.inside||root.newen233CaveState?.inside||null;
const worldOK=()=>typeof gw!=='undefined'&&(gw===1||gw===2);
const playing=()=>typeof P!=='undefined'&&P&&state==='play'&&P.hp>0;
const paused=()=>!playing()||!!doc?.hidden||(typeof newenMenuPaused==='function'&&newenMenuPaused());
const active=()=>playing()&&worldOK()&&!instance()&&!(typeof room!=='undefined'&&room)&&!root.__newenTutorialPractice;
const safe=(p,r=30)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>r&&p.x<WW-r&&p.y>r+60&&p.y<WH-r&&(!root.newen319||root.newen319.land(p.x,p.y,r))&&!newenVillageInside(p.x,p.y,60)&&!root.newen305Safety?.contains(p.x,p.y);
const definitions={
 slash:{name:'Corte de zarza',phase:1,warn:24,duration:52,range:114,mult:.9,row:2},
 roots:{name:'Raíces guardianas',phase:1,warn:48,duration:94,range:310,mult:1.05,row:3},
 leaves:{name:'Hojas en espiral',phase:1,warn:32,duration:106,range:330,mult:1,row:3},
 tail:{name:'Barrido de cola',phase:2,warn:34,duration:67,range:182,mult:1.15,row:2},
 fangs:{name:'Colmillos del santuario',phase:2,warn:38,duration:114,range:390,mult:1.25,row:3},
 spores:{name:'Lluvia de esporas',phase:2,warn:54,duration:130,range:350,mult:.6,row:3}
};
const colors={forest:'#8cdb89',gold:'#e5cf91',water:'#81e8e6',pink:'#da81c1',ink:'#243b45'};
const art={};for(const [key,file] of Object.entries({human:'newen1867_kyma_human.png',serpent:'newen1867_kyma_serpent.png',shrine:'newen1867_serpent_shrine.png'})){const im=new Image();im.decoding='async';im.src='assets/'+file+'?v=1867';art[key]=im;}
const stats={spawns:0,transforms:0,kills:0,casts:0,hits:0,cancelled:0,frames:0};
const casts=[],sparks=[];let owner=null,world=-1,place=null,current=null,siteCache=null;
if(typeof NAMES!=='undefined')NAMES[KEY]='Kyma · Protectora de los bosques';
function data(){if(!P)return null;const d=P.newen1867Kyma||(P.newen1867Kyma={sites:{},wins:{},next:{}});d.sites??={};d.wins??={};d.next??={};return d;}
function reserved(){const myth=root.newen285MythSites?.(),s=root.newen314?.sites?.();return [P.camp,myth?.cascada,myth?.volcan,s?.rabbit,gw===1?s?.sea:null,gw===2?root.newen300World3?.layout?.(P.newen300Story?.seed||0)?.altar:null].filter(Boolean);}
function site(){
 if(!P||!worldOK()||instance())return null;if(siteCache)return siteCache;
 const d=data(),saved=d.sites[gw];if(saved&&safe(saved,180)){siteCache={x:saved.x,y:saved.y};return siteCache;}
 const trees=ent.filter(e=>e.t==='tree'&&!e.dead),others=reserved(),anchor={x:WW*(gw===1?.34:.59),y:WH*.47};
 const candidates=trees.slice(0,180).map(e=>({x:e.x+125,y:e.y+95}));
 for(let y=350;y<WH-300;y+=210)for(let x0=350;x0<WW-300;x0+=260)candidates.push({x:x0,y});
 let chosen=null,best=-Infinity;
 for(const p of candidates){if(!safe(p,195)||others.some(a=>distance(a,p)<520)||root.newen319&&!root.newen319.footprint(p.x,p.y,145,225))continue;
  let nearby=0,blocked=0;for(const t of trees){const n=distance(t,p);if(n<380)nearby++;if(n<110)blocked++;}
  const score=nearby*24-blocked*95-distance(p,anchor)*.012;
  if(score>best){best=score;chosen=p;}
 }
 if(!chosen)return null;
 siteCache={x:Math.round(chosen.x),y:Math.round(chosen.y)};d.sites[gw]={...siteCache};if(typeof save==='function')save();return siteCache;
}
function flashAt(p,color,count=16){sparks.push({x:p.x,y:p.y,color,age:0,count});if(sparks.length>16)sparks.shift();}
function clearBossCasts(e){for(let i=casts.length-1;i>=0;i--)if(!e||casts[i].boss===e){casts.splice(i,1);stats.cancelled++;}}
function transform(e){
 if(!e||e.phase!==1||e.dead)return false;
 e.phase=2;e.transformLeft=90;e.action='transform';e.actionAt=e.age;e.nextAttack=e.age+115;e.engaged=true;e.hit=0;e.sz=1.4;
 clearBossCasts(e);stats.transforms++;flashAt(e,colors.water,24);
 if(typeof say==='function')say('Kyma revela su forma serpiente',colors.water);
 return true;
}
function attachHealth(e){
 let health=e.mhp;
 Object.defineProperty(e,'hp',{enumerable:true,configurable:true,get:()=>health,set(value){
  if(!Number.isFinite(Number(value)))return;let n=Number(value);
  if(e.rearming){health=clamp(n,0,e.mhp);return;}
  if(e.phase===1&&health>0&&n<=e.mhp*.25){health=e.mhp*.25;transform(e);return;}
  if(e.transformLeft>0&&n<health)return;
  health=clamp(n,0,e.mhp);
 }});
}
function spawn(s=site()){
 if(!active()||!s||current&&!current.dead&&ent.includes(current)||(data().next[gw]||0)>Date.now())return null;
 const level=Math.max(P.lvl||1,gw===1?26:61),hp=Math.round((gw===1?1500:2100)+level*(gw===1?44:52));
 const e=mk(KEY,Math.max(1,level-gw*3),1);
 Object.assign(e,{k:KEY,t:'mob',newen1867Kyma:true,world67:gw,x:s.x+22,y:s.y+112,homeX:s.x+22,homeY:s.y+112,lvl:level,mhp:hp,dmg:Math.max(12,Math.min(Math.round(14+level*.68),Math.round(maxHp()*.2))),sz:1.12,sp:0,cd:1e8,zc:1e8,spawn:0,phase:1,transformLeft:0,age:0,action:'idle',actionAt:0,nextAttack:75,face:1,engaged:false,step67:0,leash:0});
 Object.defineProperty(e,'kymaOwner',{value:P,enumerable:false});attachHealth(e);ent.push(e);current=e;stats.spawns++;return e;
}
function resetBoss(e){
 clearBossCasts(e);e.rearming=true;e.hp=e.mhp;e.rearming=false;e.phase=1;e.transformLeft=0;e.sz=1.12;e.engaged=false;e.action='idle';e.actionAt=e.age;e.nextAttack=e.age+90;e.x=e.homeX;e.y=e.homeY;e.leash=0;e.hit=0;
}
function cast(e,kind){
 const cfg=definitions[kind];if(!e||e.dead||e.transformLeft>0||!cfg||cfg.phase!==e.phase||!active()||paused()||!ent.includes(e))return null;
 const dx=P.x-e.x,dy=P.y-e.y,n=Math.hypot(dx,dy)||1;
 const c={boss:e,owner:P,world:gw,place:instance(),kind,cfg,age:0,x:e.x,y:e.y,tx:P.x,ty:P.y,dx:dx/n,dy:dy/n,damageHits:0,projectiles:[],points:[],lastPulse:-99};
 if(kind==='roots')for(const k of [-1,0,1])c.points.push({x:P.x+k*c.dy*92,y:P.y-k*c.dx*92,r:43,at:cfg.warn+(k+1)*8,hit:false});
 if(kind==='spores')for(const [a,b] of [[0,0],[-90,5],[90,-10],[0,85]])c.points.push({x:clamp(P.x+a,30,WW-30),y:clamp(P.y+b,70,WH-30),r:46,at:cfg.warn,hit:false});
 if(kind==='leaves'||kind==='fangs'){
  const count=kind==='leaves'?5:3;
  for(let i=0;i<count;i++){const offset=(i-(count-1)/2),turn=offset*(kind==='leaves'?.14:.20),a=Math.atan2(c.dy,c.dx)+turn;
   c.projectiles.push({start:cfg.warn+(kind==='fangs'?i*9:0),age:0,x:c.x,y:c.y,dx:Math.cos(a),dy:Math.sin(a),offset,dead:false});
  }
 }
 e.action=kind;e.actionAt=e.age;e.nextAttack=e.age+cfg.duration+(e.phase===2?32:42);casts.push(c);if(casts.length>12)casts.shift();stats.casts++;return c;
}
function hurtPlayer(c,mult=c.cfg.mult){
 if(c.damageHits>=(c.kind==='spores'?2:1)||!active()||paused()||c.owner!==P||c.world!==gw||c.place!==instance()||c.boss.dead||root.newen305Safety?.contains(P.x,P.y))return false;
 c.damageHits++;stats.hits++;hurt(Math.round(c.boss.dmg*mult));flashAt(P,c.boss.phase===1?colors.forest:colors.pink,10);return true;
}
function hitCone(c,range,arc){const dx=P.x-c.x,dy=P.y-c.y,n=Math.hypot(dx,dy);return n<=range&&(n<1||(dx*c.dx+dy*c.dy)/n>=arc);}
function stepCast(c){
 c.age++;const a=c.age;
 if(c.kind==='slash'&&a===c.cfg.warn&&hitCone(c,c.cfg.range,.05))hurtPlayer(c);
 if(c.kind==='tail'&&a===c.cfg.warn&&distance(P,c)<=c.cfg.range)hurtPlayer(c);
 if(c.kind==='roots')for(const p of c.points)if(a===p.at&&!p.hit){p.hit=true;if(distance(P,p)<p.r)hurtPlayer(c);flashAt(p,colors.forest,9);}
 if(c.kind==='spores'&&a>=c.cfg.warn&&a<=c.cfg.duration-12&&a-c.lastPulse>=36&&c.points.some(p=>distance(P,p)<p.r)){
  c.lastPulse=a;hurtPlayer(c);
 }
 for(const p of c.projectiles){if(p.dead||a<p.start)continue;p.age++;
  const d=p.age*(c.kind==='fangs'?6:5.5),bend=Math.sin(p.age/48*Math.PI)*p.offset*(c.kind==='fangs'?9:15);
  p.x=c.x+p.dx*d-p.dy*bend;p.y=c.y+p.dy*d+p.dx*bend;
  if(distance(P,p)<(c.kind==='fangs'?23:18)){hurtPlayer(c);p.dead=true;flashAt(p,c.kind==='fangs'?colors.water:colors.forest,8);}
  if(p.age>56||!safe(p,8))p.dead=true;
 }
}
function stepBoss(e){
 if(e.dead||e.kymaOwner!==P)return;e.age++;e.cd=e.zc=1e8;e.sp=0;
 if(e.transformLeft>0){e.transformLeft--;if(e.transformLeft===0){e.action='idle';e.actionAt=e.age;flashAt(e,colors.pink,22);}return;}
 const home={x:e.homeX,y:e.homeY},d=distance(P,e),away=distance(P,home)>670;
 if(away){e.leash++;if(e.leash>100)resetBoss(e);return;}e.leash=0;
 if(!e.engaged&&d<285&&!root.newen305Safety?.contains(P.x,P.y)){e.engaged=true;e.nextAttack=e.age+55;say('Kyma · Protectora de los bosques',colors.gold);}
 e.face=P.x<e.x?-1:1;
 if(!e.engaged){
  const tx=e.homeX+Math.sin(e.age*.016)*42,ty=e.homeY+Math.cos(e.age*.013)*18;
  const v={x:e.x+(tx-e.x)*.024,y:e.y+(ty-e.y)*.024};e.action=distance(e,v)>.09?'move':'idle';if(safe(v,25)){e.x=v.x;e.y=v.y;}return;
 }
 const ownCast=casts.find(c=>c.boss===e);if(ownCast)return;
 if(e.age>=e.nextAttack&&d<350){const group=e.phase===1?['slash','roots','leaves']:['tail','fangs','spores'];let kind=group[e.step67++%group.length];if(kind==='slash'&&d>130)kind='roots';cast(e,kind);return;}
 const reach=e.phase===1?85:130;
 if(d>reach){const speed=e.phase===1?1.1:1.3,n=d||1,p={x:e.x+(P.x-e.x)/n*speed,y:e.y+(P.y-e.y)/n*speed};
  if(safe(p,28)&&distance(p,home)<430){e.x=p.x;e.y=p.y;e.action='move';}else e.action='idle';
 }else e.action='idle';
}
function ensure(){
 const s=site();if(!s)return;
 // Existing melee code already excludes shrine markers from resource harvesting.
 if(!ent.some(e=>e.newen1867Shrine))ent.push({t:'kymaShrine',newen1867Shrine:true,newen314Shrine:'kyma',x:s.x,y:s.y,world:gw,cd:1e8});
 if(!current||!ent.includes(current)||current.dead){current=ent.find(e=>e.newen1867Kyma&&!e.dead)||null;if(!current&&distance(P,s)<760)spawn(s);}
}
function context(){
 const p=typeof P==='undefined'?null:P,g=typeof gw==='undefined'?-1:gw,placeNow=instance()||(typeof room!=='undefined'&&room?'room:'+room:null)||(root.__newenTutorialPractice?'practice':null);
 if(owner!==p||world!==g||place!==placeNow){clearBossCasts();sparks.length=0;siteCache=null;current=null;
  if(typeof ent!=='undefined'&&Array.isArray(ent))ent=ent.filter(e=>e.newen1867Kyma?active()&&e.kymaOwner===p&&e.world67===g:e.newen1867Shrine?!placeNow&&e.world===g:true);
  owner=p;world=g;place=placeNow;
 }
}
function step(){
 context();if(paused())return;
 if(!active()){clearBossCasts();return;}
 ensure();
 if(current&&ent.includes(current))stepBoss(current);
 for(let i=casts.length-1;i>=0;i--){const c=casts[i];if(c.boss.dead||c.owner!==P||c.world!==gw||c.place!==instance()||!ent.includes(c.boss)||!c.boss.engaged){casts.splice(i,1);continue;}stepCast(c);if(c.age>=c.cfg.duration)casts.splice(i,1);}
 for(let i=sparks.length-1;i>=0;i--)if(++sparks[i].age>30)sparks.splice(i,1);
 updateBar();
}
const previousUpdate=update;update=function(){context();if(current&&!current.dead){current.cd=current.zc=1e8;current.sp=0;}const result=previousUpdate.apply(this,arguments);step();return result;};
const previousGen=gen;gen=function(){const result=previousGen.apply(this,arguments);siteCache=null;current=null;clearBossCasts();sparks.length=0;return result;};
const previousKill=onKill;onKill=function(e){
 if(!e?.newen1867Kyma)return previousKill.apply(this,arguments);
 if(!active()||e.kymaOwner!==P||e.world67!==gw)return;
 if(e.reward67)return;
 if(e.phase===1){e.dead=0;e.hp=e.mhp*.25;return;}
 if(e.transformLeft>0){e.dead=0;return;}
 e.reward67=true;clearBossCasts(e);stats.kills++;
 const d=data();d.wins[gw]=(d.wins[gw]||0)+1;d.next[gw]=Date.now()+COOLDOWN;
 const result=previousKill.apply(this,arguments);flashAt(e,colors.gold,24);if(typeof save==='function')save();return result;
};
// ------- Runtime art: ground telegraph -> body -> foreground impact. -------
function line(c,points,color,width=2,alpha=1){c.save();c.globalAlpha*=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.stroke();c.restore();}
function ring(c,x0,y0,r,color,alpha=.7,width=2,ratio=.44){if(r<=0)return;c.save();c.globalAlpha*=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x0,y0,r,r*ratio,0,0,TAU);c.stroke();c.restore();}
function leaf(c,x0,y0,angle,size,color,alpha=1){c.save();c.translate(x0,y0);c.rotate(angle);c.globalAlpha*=clamp(alpha);c.fillStyle=color;c.beginPath();c.moveTo(-size,0);c.quadraticCurveTo(-size*.2,-size*.65,size,0);c.quadraticCurveTo(size*.2,size*.65,-size,0);c.fill();line(c,[[-size*.7,0],[size*.7,0]],'#eff2cd',Math.max(.6,size*.08),.5);c.restore();}
// Visual budgets never alter attack warnings, collision or reward logic.
function visualQuality(){if(root.Newen65Mounts?.quality)return root.Newen65Mounts.quality();try{const q=root.localStorage?.getItem('newen.vfx.quality');if(q==='low'||q==='high')return q;}catch(_){}return (root.navigator?.deviceMemory>0&&root.navigator.deviceMemory<=4)||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'low':'high';}
function particles(c,p,u,color,count=14,size=60){const n=visualQuality()==='low'?Math.min(count,6):count;for(let i=0;i<n;i++){const a=i*2.399963+u*1.4,r=(.45+(i%4)*.13)*size*u;leaf(c,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.44-26*Math.sin(u*Math.PI),a+u*6,3+(i%3),color,Math.sin(Math.PI*u)*.85);}}
function castColor(c){return c.boss.phase===1?colors.forest:c.kind==='spores'?colors.pink:colors.water;}
function paintFloor(ctx=x){
 if(!playing()||!worldOK()||instance())return;
 const s=siteCache||site();if(!s)return;const px=s.x-cam.x,py=s.y-cam.y;
 ctx.save();ctx.translate(px,py+14);ctx.scale(1,.63);
 const g=ctx.createRadialGradient(0,0,45,0,0,295);g.addColorStop(0,'#34593c77');g.addColorStop(.55,'#3c674845');g.addColorStop(1,'#3c674800');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,295,0,TAU);ctx.fill();ctx.restore();
 ring(ctx,px,py+8,110,'#78966a',.25,2);
 const low=visualQuality()==='low';
 // Localized sanctuary atmosphere: soft warm motes, no terrain/water mutation.
 if(!low){for(let i=0;i<8;i++){const a=i*2.399963+T*.006,r=50+(i%4)*28;
  const ox=px+Math.cos(a)*r,oy=py+Math.sin(a)*r*.58-15-(i%3)*9;
  ctx.save();ctx.globalAlpha*=.28+.16*Math.sin(T*.025+i);ctx.fillStyle='#e7dda0';
  ctx.beginPath();ctx.arc(ox,oy,2+(i%3)*.5,0,TAU);ctx.fill();ctx.restore();
 }}
 for(let i=0;i<(low?7:14);i++){const a=i*2.399963,r=150+(i%3)*27;leaf(ctx,px+Math.cos(a)*r,py+Math.sin(a)*r*.65,a+Math.sin(T*.015+i)*.10,10+(i%4)*2,'#789d6f',.7);}
 for(const c of casts){const col=castColor(c),u=clamp(c.age/c.cfg.warn),p={x:c.x-cam.x,y:c.y-cam.y};
  if(c.kind==='slash'&&c.age<c.cfg.warn){const angle=Math.atan2(c.dy,c.dx);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.fillStyle='rgba(219,190,111,.12)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,c.cfg.range,-1.5,1.5);ctx.closePath();ctx.fill();ctx.restore();ring(ctx,p.x+c.dx*65,p.y+c.dy*65,28+u*13,colors.gold,.4+u*.4,2);}
  if(c.kind==='tail'&&c.age<c.cfg.warn)ring(ctx,p.x,p.y,c.cfg.range,col,.3+u*.6,2+u*2,1);
  for(const q of c.points){const a=clamp((c.age-q.at)/42),warn=c.age<q.at;ring(ctx,q.x-cam.x,q.y-cam.y,q.r,col,warn?.35+u*.55:(1-a)*.6,warn?2:4,1);
   if(warn)ring(ctx,q.x-cam.x,q.y-cam.y,q.r*clamp(c.age/q.at),col,.4,1,1);
   else{ctx.save();ctx.globalAlpha=(1-a)*.16;ctx.fillStyle=col;ctx.beginPath();ctx.arc(q.x-cam.x,q.y-cam.y,q.r,0,TAU);ctx.fill();ctx.restore();}
  }
 }
}
function frameFor(e){
 const elapsed=e.age-e.actionAt,c=casts.find(a=>a.boss===e);
 if(c){const row=c.cfg.row,u=clamp(c.age/c.cfg.duration);let col=c.age<c.cfg.warn?Math.min(1,Math.floor(c.age/c.cfg.warn*2)):2+Math.min(1,Math.floor((c.age-c.cfg.warn)/(c.cfg.duration-c.cfg.warn)*2));return {row,col,u};}
 if(e.action==='move')return {row:1,col:Math.floor(e.age/7)%4,u:0};
 return {row:0,col:Math.floor(e.age/18)%4,u:0};
}
function sprite(ctx,e,key,alpha=1,scale=1){
 const im=art[key];if(!im?.complete||!im.naturalWidth)return false;
 const f=frameFor(e),size=(key==='human'?164:211)*scale,base=key==='human'?.95:.98;
 const fw=im.naturalWidth/4,fh=im.naturalHeight/4,sx=Math.round(f.col*fw),sy=Math.round(f.row*fh),sw=Math.round((f.col+1)*fw)-sx,sh=Math.round((f.row+1)*fh)-sy;
 ctx.save();ctx.scale(e.face||1,1);ctx.globalAlpha*=alpha;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,sx,sy,sw,sh,-size/2,-size*base,size,size);ctx.restore();stats.frames++;return true;
}
function drawBoss(e,ctx=x,point={x:e.x-cam.x,y:e.y-cam.y}){
 if(e.dead)return;ctx.save();ctx.translate(point.x,point.y);
 ctx.fillStyle='#0b211b66';ctx.beginPath();ctx.ellipse(0,3,e.phase===1?28:53,10,0,0,TAU);ctx.fill();
 if(e.transformLeft>0){const u=1-e.transformLeft/90;ring(ctx,0,3,32+Math.sin(u*Math.PI)*75,colors.water,.8,3);sprite(ctx,e,'human',1-smooth((u-.18)/.5));sprite(ctx,e,'serpent',smooth((u-.3)/.5));}
 else sprite(ctx,e,e.phase===1?'human':'serpent');
 if(!e.engaged){ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#132d28';ctx.strokeText('Kyma',0,-160);ctx.fillStyle='#e6d6a8';ctx.fillText('Kyma',0,-160);}
 ctx.restore();
}
function drawShrine(e,ctx=x,point={x:e.x-cam.x,y:e.y-cam.y}){
 const im=art.shrine;if(!im?.complete||!im.naturalWidth)return;
 const h=312,w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(point.x,point.y);ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-w/2,-h*.97,w,h);
 const u=T*.024;for(const side of [-1,1]){ctx.fillStyle='#f3d98f';ctx.beginPath();ctx.ellipse(side*72,-73,2.8+Math.sin(u*2+side)*.8,5,0,0,TAU);ctx.fill();}
 ring(ctx,0,-6,75,colors.forest,.12+Math.sin(u)*.04,2);ctx.restore();
}
const oldEnt=drawEnt;drawEnt=function(e){if(e?.newen1867Kyma)return drawBoss(e);if(e?.newen1867Shrine)return drawShrine(e);return oldEnt.apply(this,arguments);};
const oldTerrain=newen181DrawTerrain;newen181DrawTerrain=function(){const r=oldTerrain.apply(this,arguments);paintFloor();return r;};
function paintAir(ctx=x,project=(a,b)=>({x:a-cam.x,y:b-cam.y})){
 if(!playing()||!worldOK()||instance())return;
 for(const c of casts){const col=castColor(c),p=project(c.x,c.y);if(!p)continue;
  if(c.age<c.cfg.warn){const u=c.age/c.cfg.warn;ring(ctx,p.x,p.y-58,8+u*19,col,.3+u*.5,2);if(visualQuality()!=='low')ring(ctx,p.x,p.y-58,12+u*24,'#f2f4d9',.2+u*.25,1);for(let i=0;i<(visualQuality()==='low'?4:7);i++){const a=i*TAU/7+c.age*.07;leaf(ctx,p.x+Math.cos(a)*(32-u*15),p.y-55+Math.sin(a)*15-i*3,a,3+u*2,col,.7);}}
  const release=(c.age-c.cfg.warn)/Math.max(1,c.cfg.duration-c.cfg.warn);
  if((c.kind==='slash'||c.kind==='tail')&&release>=0&&release<.65){const u=clamp(release/.65),r=c.cfg.range,angle=Math.atan2(c.dy,c.dx),a=angle-1.6+u*3.2;
   const pts=[];for(let i=0;i<18;i++){const v=i/17,aa=a-v*.9;pts.push([p.x+Math.cos(aa)*r*(.6+v*.4),p.y-28+Math.sin(aa)*r*(c.kind==='tail'?.5:.8)]);}line(ctx,pts,col,12*(1-u)+2,(1-u)*.28);line(ctx,pts,'#f2f4d9',3*(1-u)+1,(1-u)*.9);particles(ctx,{x:pts[17][0],y:pts[17][1]},u,col,12,55);
  }
  for(const q of c.points){const d=c.age-q.at;if(d<0||d>60)continue;const point=project(q.x,q.y);if(!point)continue;const u=clamp(d/(c.kind==='roots'?44:76));
   if(c.kind==='roots'){for(let i=0;i<7;i++){const a=i*2.4,h=Math.sin(Math.min(1,u*2)*Math.PI)*44*(.6+i%3*.18);const dx=Math.cos(a)*q.r*.66;line(ctx,[[point.x+dx,point.y+Math.sin(a)*14],[point.x+dx*1.15,point.y-h*.58],[point.x+dx*.8+Math.sin(a)*9,point.y-h]],i%2?'#608359':'#c2d492',3,(1-u)*.9);}particles(ctx,point,u,colors.forest,10,57);}
   else{for(let i=0;i<12;i++){const a=i*2.399963+T*.035,rr=(i%4+1)*9;leaf(ctx,point.x+Math.cos(a)*rr,point.y-12-Math.sin((d+i*5)*.04)*25-i%3*8,a,2+i%2,colors.pink,(1-u)*.6);}}
  }
  for(const q of c.projectiles){if(q.dead||c.age<q.start||q.age<=0)continue;const point=project(q.x,q.y);if(!point)continue;
   line(ctx,[[point.x-q.dx*26,point.y-q.dy*26-18],[point.x-q.dx*12,point.y-q.dy*12-18],[point.x,point.y-18]],col,c.kind==='fangs'?7:3,.4);
   if(c.kind==='leaves')leaf(ctx,point.x,point.y-18,Math.atan2(q.dy,q.dx)+q.age*.22,10,colors.forest);
   else{ctx.save();ctx.translate(point.x,point.y-18);ctx.rotate(Math.atan2(q.dy,q.dx));line(ctx,[[-14,-8],[6,-10],[16,0],[6,10],[-14,8]],colors.water,3,.9);line(ctx,[[4,-9],[9,-2],[6,-4]],'#f5d6ed',2);line(ctx,[[4,9],[9,2],[6,4]],'#f5d6ed',2);ctx.restore();}
  }
 }
 if(current?.transformLeft>0){const e=current,p=project(e.x,e.y),u=1-e.transformLeft/90;if(p){const f=Math.sin(u*Math.PI);const low=visualQuality()==='low';if(!low)ring(ctx,p.x,p.y+4,42+f*55,'#f5d6ed',f*.3,7);for(let i=0;i<(low?8:20);i++){const a=i*2.399963+u*8,r=(28+(i%5)*11)*(1-u*.45);leaf(ctx,p.x+Math.cos(a)*r,p.y-30-i*6*u+Math.sin(a)*20,a+u*6,3+i%3,i%2?colors.water:colors.pink,f);}
   for(let i=0;i<3;i++)ring(ctx,p.x,p.y-12-i*28*f,30+f*(30+i*8),i%2?colors.pink:colors.water,f*.7,3);
 }}
 for(const s of sparks){const p=project(s.x,s.y);if(p)particles(ctx,p,s.age/30,s.color,s.count,65);}
}
const oldFx=drawFx;drawFx=function(){const r=oldFx.apply(this,arguments);paintAir();return r;};
if(root.newen314?.mapPaint){const previous=root.newen314.mapPaint;root.newen314.mapPaint=function(ctx,w,h,mini=false){const r=previous.apply(this,arguments);if(!worldOK()||instance())return r;const s=site();if(!s)return r;const px=s.x/WW*w,py=s.y/WH*h;ctx.save();ctx.fillStyle='#a3d5a0';ctx.strokeStyle='#173c35';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,mini?4:7,0,TAU);ctx.fill();ctx.stroke();if(!mini){ctx.font='600 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#e6dfaf';ctx.fillText('Kyma · Santuario de las Serpientes',px,py-13);}ctx.restore();return r;};}
if(root.newen314?.paint25D){const previous=root.newen314.paint25D;root.newen314.paint25D=function(ctx,project){const r=previous.apply(this,arguments);if(!worldOK()||instance())return r;const s=siteCache;if(s){const p=project(s.x,s.y);if(p)drawShrine(s,ctx,p);}if(current&&!current.dead){const p=project(current.x,current.y);if(p)drawBoss(current,ctx,p);}paintAir(ctx,project);return r;};}
const bar=doc?doc.createElement('section'):null;
if(bar){bar.id='n67-kyma-bar';bar.hidden=true;bar.setAttribute('aria-label','Vida de Kyma');bar.innerHTML='<div><strong>Kyma</strong><span>Protectora de los bosques</span><small></small></div><div class="n67-hp"><i></i><b></b><em></em></div>';doc.body.appendChild(bar);}
function updateBar(){if(!bar)return;const e=current,visible=active()&&!paused()&&e&&!e.dead&&e.engaged&&ent.includes(e);bar.hidden=!visible;if(!visible)return;const ratio=clamp(e.hp/e.mhp);bar.querySelector('i').style.width=(ratio*100)+'%';bar.querySelector('b').textContent=Math.ceil(e.hp)+' / '+e.mhp;bar.querySelector('small').textContent=e.transformLeft>0?'Transformación · 25 %':e.phase===1?'Guardiana humana':'Guardiana serpiente';bar.dataset.phase=String(e.phase);}
if(doc){const css=doc.createElement('style');css.textContent='#n67-kyma-bar{position:fixed;z-index:16700;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(400px,40vw);padding:9px 13px;box-sizing:border-box;border:1px solid #bac59088;border-radius:13px;background:linear-gradient(120deg,#183b35e8,#182d3de8);box-shadow:0 5px 15px #0005;color:#efe9cb;font:12px/1.25 system-ui;pointer-events:none}#n67-kyma-bar[hidden]{display:none!important}#n67-kyma-bar>div:first-child{display:flex;align-items:center;gap:9px}#n67-kyma-bar strong{font:700 18px Georgia}#n67-kyma-bar span{font-size:10px;color:#b7cbb7}#n67-kyma-bar small{margin-left:auto;font-size:8px;color:#a6dfc4}#n67-kyma-bar .n67-hp{height:13px;position:relative;overflow:hidden;background:#0e2428;margin-top:6px;border-radius:4px;border:1px solid #91aa7388}#n67-kyma-bar .n67-hp i{display:block;height:100%;background:linear-gradient(90deg,#648b6c,#c7d996)}#n67-kyma-bar[data-phase="2"] .n67-hp i{background:linear-gradient(90deg,#994e94,#7fd8dd)}#n67-kyma-bar .n67-hp b{position:absolute;inset:0;text-align:center;font:600 8px/11px system-ui;color:#fff6de;text-shadow:0 1px 2px #000}#n67-kyma-bar .n67-hp em{position:absolute;left:25%;top:0;bottom:0;border-left:1px solid #fff3b799}@media(max-width:600px){#n67-kyma-bar{top:84px;width:230px;padding:7px 10px}#n67-kyma-bar strong{font-size:16px}#n67-kyma-bar span{font-size:8px}#n67-kyma-bar small{font-size:7px}}@media(max-height:500px) and (orientation:landscape){#n67-kyma-bar{top:10px;width:min(310px,38vw);padding:6px 9px}#n67-kyma-bar strong{font-size:15px}#n67-kyma-bar span{font-size:8px}}';doc.head.appendChild(css);setInterval(updateBar,180);}
root.Newen67Kyma={visualQuality,version:'317.18.67',definitions,stats,art,site,spawn,step,cast,transform,resetBoss,frameFor,sprite,drawBoss,drawShrine,paintFloor,paintAir,activeCasts:()=>casts.slice(),current:()=>current,reset:()=>{siteCache=null;current=null;clearBossCasts();sparks.length=0;}};
})(window);

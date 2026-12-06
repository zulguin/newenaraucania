/* Newen 18.65: one input path, visible impacts and damage for every mount.
 * Loaded after the character modules. Save IDs, unlocks and hero skills stay intact.
 */
(function(root){'use strict';
if(root.Newen65Mounts)return;
const TAU=Math.PI*2,STEP=1000/60,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const configs={
 c:{name:'Surf',icon:'🌊',range:145,radius:48,mult:1.5,level:.7,push:10,color:'#83e9ff',style:'surf',cooldown:360},
 m:{name:'Látigo del río',icon:'🌊',range:205,arc:.35,mult:1.65,push:38,color:'#66e7e8',style:'whip'},
 k:{name:'Aletazo',icon:'🦢',range:138,arc:.1,mult:1.5,push:25,color:'#f5f5e8',style:'feathers'},
 n:{name:'Chorro de agua',icon:'🐋',range:235,arc:.88,mult:1.55,push:18,color:'#6fe5ff',style:'jet'},
 s:{name:'Escupo',icon:'🦙',range:190,radius:25,mult:1.25,push:10,color:'#e7e58d',style:'spit'},
 b:{name:'Pisón marino',icon:'🌊',range:105,arc:-1,mult:1.9,push:30,color:'#70e0c9',style:'stomp'},
 carm:{name:'Eclipse del Ocaso',icon:'🦇',range:210,arc:-1,mult:1.95,push:38,color:'#d7b9ff',style:'eclipse'},
 kong:{name:'Ráfaga de alas',icon:'🐉',range:240,arc:.35,mult:1.75,push:65,color:'#b3eaff',style:'gust'},
 quetz300:{name:'Torbellino emplumado',icon:'⚡',range:232,arc:-.15,mult:1.75,level:.6,push:0,color:'#71e8ee',style:'tornado'},
 camahueto:{name:'Arremontada',icon:'🌊',range:160,radius:76,mult:2.25,level:.8,push:0,color:'#92efff',style:'charge'},
 cipactli:{name:'Mordida de marea',icon:'🌊',range:175,arc:.1,mult:1.8,push:30,color:'#8ee8ff',style:'bite'},
 n320_sharkmount:{name:'Embestida del tiburón',icon:'🦈',range:175,arc:.1,mult:1.7,push:30,color:'#8ee8ff',style:'shark'},
 n320_elementmount:{name:'Oleaje elemental',icon:'🌊',range:160,arc:-1,mult:1.7,push:25,color:'#8ee8ff',style:'tide'}
};
// Graphics quality affects drawing only, never hit timing or damage.
const quality=()=>{try{const q=root.localStorage?.getItem('newen.vfx.quality');if(q==='low'||q==='high')return q;}catch(_){}return (root.navigator?.deviceMemory>0&&root.navigator.deviceMemory<=4)||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'low':'high';};
const casts=[],impacts=[],stats={casts:0,hits:0,kills:0,rendered:0,cancelled:0,byMount:{}};
let lastTick=performance.now();
const instance=()=>root.newen227Dungeon||root.newen234CaveState?.inside||root.newen233CaveState?.inside||null;
const active=()=>typeof P!=='undefined'&&!!P&&state==='play'&&P.hp>0;
const paused=()=>!active()||document.hidden||(typeof newenMenuPaused==='function'&&newenMenuPaused());
const same=c=>active()&&c.world===gw&&c.instance===instance()&&(c.remote||(c.owner===P&&newenIsRiding()&&P.tribeMount===c.id));
function enemy(e){return e?.t==='mob'&&e.k!=='llama'&&!e.dead&&e.hp>0&&!(e.spawn>0)&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&!root.newen305Safety?.contains(e.x,e.y);}
function aim(a){const dx=Number(a.fx)||0,dy=Number(a.fy)||0,n=Math.hypot(dx,dy);return n?{dx:dx/n,dy:dy/n}:{dx:1,dy:0};}
function hit(c,e){
 if(c.hit.size>=12||c.hit.has(e)||!enemy(e))return;
 c.hit.add(e);const a=c.cfg,damage=Math.max(1,Math.round(c.power*a.mult+c.level*(a.level??.45)-(e.armor||0)));
 e.hp-=damage;e.hit=14;e.cd=Math.max(e.cd||0,32);
 const dx=e.x-c.owner.x,dy=e.y-c.owner.y,n=Math.hypot(dx,dy)||1;
 e.x=clamp(e.x+dx/n*a.push,10,WW-10);e.y=clamp(e.y+dy/n*a.push,50,WH-10);
 fl.push({x:e.x,y:e.y-40,s:'-'+damage,c:a.color,t:40});
 impacts.push({owner:c.owner,world:c.world,instance:c.instance,x:e.x,y:e.y,color:a.color,age:0});
 stats.hits++;stats.byMount[c.id].hits++;
 if(e.hp<=0){e.dead=1;stats.kills++;playSound('kill');onKill(e);}
}
function chargeStep(c){
 if(c.age>25)return;
 const p=c.owner,nx=clamp(p.x+c.dx*6.4,20,WW-20),ny=clamp(p.y+c.dy*6.4,65,WH-20);
 // Preserve terrain restrictions of the original Camahueto charge.
 const blocked=(!instance()&&((root.newen319&&!root.newen319.land(nx,ny,18))||root.newen305Safety?.contains(nx,ny)||newenVillageInside(nx,ny,0)||inRiver(nx,ny,65)||(gw===1&&ny>=root.newen314.seaCoast(nx)+12)));
 if(!blocked&&!instance()){p.x=nx;p.y=ny;}
 for(const e of ent)if(enemy(e)&&Math.hypot(e.x-p.x,e.y-p.y)<c.cfg.radius)hit(c,e);
}
function tick(){
 lastTick=performance.now();
 for(let i=casts.length-1;i>=0;i--)if(!same(casts[i])){casts.splice(i,1);stats.cancelled++;}
 for(let i=impacts.length-1;i>=0;i--){const f=impacts[i];if(!active()||f.owner!==P||f.world!==gw||f.instance!==instance())impacts.splice(i,1);}
 if(paused())return;
 for(const c of casts){
  c.age++;
  if(c.remote)continue; // Received powers are visual only; the owner owns hits.
  if(c.cfg.style==='charge')chargeStep(c);
  else if(c.cfg.style==='surf'||c.cfg.style==='spit'){
   if(c.age>=8&&c.age<=44){const d=c.cfg.range*clamp((c.age-8)/36),px=c.x+c.dx*d,py=c.y+c.dy*d;
    for(const e of ent)if(enemy(e)&&Math.hypot(e.x-px,e.y-py)<=c.cfg.radius+8*(e.sz||1))hit(c,e);
   }
  }else if(c.age===10){
   for(const e of ent){if(!enemy(e))continue;const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy);
    if(d<=c.cfg.range+12*(e.sz||1)&&(c.cfg.arc<0||d<1||(dx*c.dx+dy*c.dy)/d>=c.cfg.arc))hit(c,e);
   }
  }
 }
 for(let i=casts.length-1;i>=0;i--)if(casts[i].age>=48)casts.splice(i,1);
 for(let i=impacts.length-1;i>=0;i--)if(++impacts[i].age>=22)impacts.splice(i,1);
}
function cast(){
 if(paused()||!newenIsRiding()||P.mountCd>0||root.newen314?.stunned?.())return false;
 const id=P.tribeMount,cfg=configs[id];if(!cfg)return false;
 const c={id,cfg,owner:P,world:gw,instance:instance(),x:P.x,y:P.y,...aim(P),age:0,power:atkV(),level:P.lvl||1,hit:new Set()};
 casts.push(c);P.mountCd=cfg.cooldown||480;P.mountAttackAnim=48;P.mountAttackKind=id;
 if(typeof conns!=='undefined'&&conns.some(c=>c.open)&&typeof coopSend==='function')coopSend({t:'mount_fx',id:myId,g:gw,kind:id,x:c.x,y:c.y,fx:c.dx,fy:c.dy});
 stats.casts++;stats.byMount[id]??={casts:0,hits:0};stats.byMount[id].casts++;
 say(cfg.icon+' ¡'+cfg.name+'!',cfg.color);newenMountButtons();return true;
}
// The original click listener captured the pre-Chono/pre-Camahueto function.
// Capture at the button so desktop clicks, touch-generated clicks and F share
// this dispatcher without cloning cached controls or firing legacy damage twice.
newenMountAttack=cast;
if(typeof newen180QueueMountSkill==='function'){
 const previousQueue=newen180QueueMountSkill;
 newen180QueueMountSkill=function(id,a,remote){
  if(!remote||!configs[id])return previousQueue.apply(this,arguments);
  casts.push({id,cfg:configs[id],owner:remote,remote:true,world:gw,instance:instance(),x:remote.x,y:remote.y,...aim(remote),age:0,hit:new Set()});
  if(casts.length>32)casts.splice(0,casts.length-32);
 };
}
function bind(){const b=document.getElementById('newenMountStrike');if(!b||b.dataset.n65Bound)return;b.dataset.n65Bound='1';
 b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();newenMountAttack();},true);
}
const previousButtons=newenMountButtons;
newenMountButtons=function(){const r=previousButtons.apply(this,arguments);bind();const b=document.getElementById('newenMountStrike'),cfg=configs[P?.tribeMount];
 if(b&&cfg){const cd=Math.max(0,P.mountCd||0),label=cd?Math.ceil(cd/60)+'s':cfg.name;
  b.setAttribute('aria-label','Poder de montura: '+cfg.name+(cd?' · '+label:''));b.title=cfg.name+' · F';
  // The old HUD hides raw text and expects these three spans. Updating
  // textContent alone left a blank slot until its next decoration interval.
  if(!b.querySelector('.n239-ico'))b.innerHTML='<span class="n239-ico"></span><span class="n239-lbl"></span><span class="n239-key"></span>';
  b.querySelector('.n239-ico').textContent=cfg.icon;b.querySelector('.n239-lbl').textContent=label;b.querySelector('.n239-key').textContent='F';
  b.style.setProperty('flex-direction','column','important');b.style.setProperty('gap','1px','important');
  for(const [selector,size] of [['.n239-ico','17px'],['.n239-lbl','9px'],['.n239-key','8px']]){
   const span=b.querySelector(selector);span.style.setProperty('display','block','important');span.style.setProperty('visibility','visible','important');span.style.setProperty('font-size',size,'important');span.style.setProperty('line-height','1.05','important');span.style.setProperty('max-width','100%','important');span.style.setProperty('overflow','hidden','important');span.style.setProperty('text-overflow','ellipsis','important');span.style.setProperty('white-space','nowrap','important');
  }
  b.disabled=!newenIsRiding()||cd>0;
 }return r;
};
const previousUpdate=update;update=function(){const r=previousUpdate.apply(this,arguments);tick();return r;};
function line(ctx,points,color,width,alpha=1){ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.stroke();ctx.restore();}
function ring(ctx,px,py,r,color,width=2,alpha=1,ratio=.42){if(r<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(px,py,r,r*ratio,0,0,TAU);ctx.stroke();ctx.restore();}
function particles(ctx,px,py,u,color,count=12,size=55){const low=quality()==='low';count=low?Math.ceil(count*.5):count;for(let i=0;i<count;i++){const a=i*2.399963,r=(.4+i%3*.2)*size*u;ctx.fillStyle=i%3?color:'#f2ffff';ctx.beginPath();ctx.ellipse(px+Math.cos(a)*r,py+Math.sin(a)*r*.5-18*Math.sin(u*Math.PI),2+(1-u)*3,1.2+(1-u)*2,a,0,TAU);ctx.fill();}}
function paint(ctx,c,age,origin){
 const a=c.cfg,u=clamp(age/48),release=clamp((age-7)/30),fade=Math.sin(Math.PI*u),angle=Math.atan2(c.dy,c.dx),len=a.range;
 const dx=c.dx,dy=c.dy,col=a.color;
 ctx.save();ctx.translate(origin.x,origin.y);ctx.globalAlpha*=clamp(fade*1.4);ctx.lineCap='round';
 // Layered anticipation: grounded aura, luminous inner edge and outward motes.
 // No persistent textures or additional image downloads are required.
 const low=quality()==='low', wind=clamp(age/12), pulse=Math.sin(Math.PI*wind);
 if(age<15){
  ring(ctx,0,6,17+wind*28,col,low?3:9,.23*pulse);
  ring(ctx,0,6,15+wind*23,'#f5ffff',1.5,.65*pulse);
  if(!low)particles(ctx,0,0,wind,col,9,36);
 }
 // Anticipation stays at the caster; the projectile/impact is separate.
 ring(ctx,0,6,22+Math.min(age,10)*2,col,2,.55);
 if(a.style==='surf'||a.style==='tide'){
  const d=a.style==='surf'?len*clamp((age-8)/36):len*.58*release;
  ctx.translate(dx*d,dy*d);ctx.rotate(angle);const r=a.style==='surf'?47:70;
  ctx.fillStyle='rgba(42,169,223,.35)';ctx.beginPath();ctx.ellipse(0,-6,r*.42,r,0,0,TAU);ctx.fill();
  for(let j=0;j<4;j++){const pts=[];for(let i=0;i<=20;i++){const t=i/20,yy=(t-.5)*r*2;pts.push([Math.sin(t*Math.PI)*24+Math.sin(t*11+u*10)*3-j*8,-10+yy]);}line(ctx,pts,j%2?'#e8ffff':col,6-j,.88);}
  particles(ctx,6,-8,release,col,14,r);
 }else if(a.style==='spit'){
  const p=clamp((age-8)/36),d=len*p,yy=-28-Math.sin(p*Math.PI)*34;
  line(ctx,[[dx*Math.max(0,d-24),dy*Math.max(0,d-24)+yy],[dx*d,dy*d+yy]],col,7,.5);
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(dx*d,dy*d+yy,8,0,TAU);ctx.fill();ring(ctx,dx*d,dy*d,9,col,2,.7);
 }else if(a.style==='jet'){
  ctx.rotate(angle);const reach=len*clamp((age-5)/8),pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push([t*reach,-30+Math.sin(t*16-u*24)*4]);}
  line(ctx,pts,col,17,.25);line(ctx,pts,col,8,.9);line(ctx,pts,'#efffff',2,.9);particles(ctx,reach,-28,u,col,16,43);
 }else if(a.style==='stomp'||a.style==='eclipse'){
  const r=len*clamp((age-6)/18);ring(ctx,0,0,r,col,7*(1-u)+2,.95);ring(ctx,0,0,r*.72,'#f3ffff',2,.8);
  particles(ctx,0,0,release,col,16,len);
  if(a.style==='eclipse'){for(let i=0;i<8;i++){const aa=i*TAU/8+u*2;line(ctx,[[Math.cos(aa)*25,-35+Math.sin(aa)*12],[Math.cos(aa+.25)*r,-35+Math.sin(aa+.25)*r*.5]],col,3,.7);}}
 }else if(a.style==='tornado'){
  const d=len*.6*release,px=dx*d,py=dy*d;
  for(let j=0;j<7;j++){const r=14+j*7;ctx.save();ctx.translate(px+Math.sin(u*12+j*.6)*8,py-j*12);ctx.rotate(Math.sin(u*7+j)*.12);ctx.strokeStyle=j%2?'#e5fff9':col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,r,r*.28,0,u*16+j,u*16+j+Math.PI*1.65);ctx.stroke();ctx.restore();}particles(ctx,px,py-35,u,col,16,65);
 }else if(a.style==='charge'||a.style==='shark'||a.style==='bite'){
  ctx.rotate(angle);const front=a.style==='charge'?65:len*.62*release;
  for(let side of [-1,1]){const pts=[];for(let i=0;i<=12;i++){const p=i/12;pts.push([front+(1-Math.cos(p*Math.PI))*35,-27+side*Math.sin(p*Math.PI)*30]);}line(ctx,pts,col,5,.9);}
  for(let i=0;i<4;i++)line(ctx,[[-50-i*10,-18+i*13],[front-25,-12+i*9]],col,3,.6);
  particles(ctx,front,-20,release,col,10,55);
 }else{
  // A moving crescent for river whip, feathers and storm gust.
  ctx.rotate(angle);const d=len*clamp((age-6)/18),wide=a.style==='whip'?37:52;
  for(let j=0;j<3;j++){const pts=[];for(let i=0;i<=24;i++){const t=i/24,yy=(t-.5)*wide*2;pts.push([d+Math.sin(t*Math.PI)*22-j*12,-28+yy]);}line(ctx,pts,j===1?'#f2ffff':col,(a.style==='whip'?6:4)-j,.9-j*.18);}
  if(a.style==='feathers'||a.style==='gust')for(let i=0;i<7;i++){ctx.save();ctx.translate(d-25-i%3*14,-28+Math.sin(i*2.1)*wide);ctx.rotate(-.4+u*2+i);ctx.fillStyle=i%2?col:'#fff7da';ctx.beginPath();ctx.ellipse(0,0,8,2.5,0,0,TAU);ctx.fill();ctx.restore();}
 }
 ctx.restore();
}
function render(ctx,project,projected=false){
 if(!active())return;const extra=paused()?0:clamp((performance.now()-lastTick)/STEP);
 for(const c of casts){if(!same(c))continue;const p=project(c.cfg.style==='charge'?c.owner.x:c.x,c.cfg.style==='charge'?c.owner.y:c.y);if(!p)continue;
  // Cull distant/off-screen effects without discarding their gameplay casts.
  if(!projected&&ctx.canvas&&Number.isFinite(ctx.canvas.width)&&Number.isFinite(ctx.canvas.height)){
   const margin=c.cfg.range+120;
   if(p.x < -margin||p.y < -margin||p.x > ctx.canvas.width+margin||p.y > ctx.canvas.height+margin)continue;
  }
  ctx.save();if(projected)ctx.scale(1,1);paint(ctx,c,c.age+extra,p);ctx.restore();stats.rendered++;
 }
 for(const f of impacts){const p=project(f.x,f.y);if(!p)continue;const u=clamp((f.age+extra)/22);ctx.save();ctx.globalAlpha*=1-u;
  const low=quality()==='low';
  ring(ctx,p.x,p.y-5,10+u*43,f.color,low?2:5,.48);
  ring(ctx,p.x,p.y-18,7+u*30,f.color,3);
  ring(ctx,p.x,p.y-18,4+u*18,'#f5ffff',1.5,.8);
  particles(ctx,p.x,p.y-20,u,f.color,low?8:16,40);ctx.restore();}
}
const previousFx=drawFx;drawFx=function(){const r=previousFx.apply(this,arguments);render(x,(wx,wy)=>({x:wx-cam.x,y:wy-cam.y}));return r;};
if(root.newen314?.paint25D){const previous25D=root.newen314.paint25D;root.newen314.paint25D=function(ctx,project){const r=previous25D.apply(this,arguments);render(ctx,project,true);return r;};}
// The ocean atlases contain idle/move/attack rows. The old renderer always
// sampled row zero, including during powers.
const seaArt={};for(const id of ['sharkmount','elementmount']){const im=new Image();im.src='assets/newen320_'+id+'.webp';seaArt[id]=im;}
const previousMount=newen180DrawMount;
newen180DrawMount=function(a=P,moving=!!mv){
 const key=a?.tribeMount==='n320_sharkmount'?'sharkmount':a?.tribeMount==='n320_elementmount'?'elementmount':null;
 if(!key)return previousMount.apply(this,arguments);const im=seaArt[key];if(!im.complete||!im.naturalWidth)return previousMount.apply(this,arguments);
 const fw=im.naturalWidth/4,fh=im.naturalHeight/4,attack=a.mountAttackAnim>0,row=attack?2:moving?1:0,col=attack?Math.min(3,Math.floor((48-clamp(a.mountAttackAnim,0,48))/12)):Math.floor(T/(moving?8:20))%4;
 const w=key==='sharkmount'?218:200,offset=key==='sharkmount'?5:25,top=key==='sharkmount'?-135:-178;
 const u=attack?clamp((48-a.mountAttackAnim)/48):0;
 x.save();x.translate(attack?Math.sin(Math.PI*u)*9:0,10+Math.sin(T*.14)*1.4-(attack?Math.sin(Math.PI*u)*4:0));x.scale((a.fx||1)<0?-1:1,1);x.drawImage(im,col*fw,row*fh,fw,fh,-w/2+offset,top,w,w);x.restore();return true;
};
root.Newen65Mounts={version:'317.18.65-vfx2',quality,ids:Object.keys(configs),configs,stats,active:()=>casts.slice(),tick,paint,
 paint25D:(ctx,project)=>render(ctx,project,true)};
bind();newenMountButtons();
})(window);

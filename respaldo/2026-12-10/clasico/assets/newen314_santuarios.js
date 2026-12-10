/* V314: optional solo encounters, persistent rewards and coastal quest line. */
(function(){'use strict';if(window.newen314)return;
const TAU=Math.PI*2, cooldown=1800000, defs={rabbit:{name:'Conejo lunar gigante',color:'#ffb3e8',hp:800,scale:144,speed:1.65},kuyen:{name:'Küyen · Guardiana lunar',color:'#fce5aa',hp:2200,scale:122,speed:1.35},maite:{name:'Hechicera Maite',color:'#bca0ff',hp:4200,scale:130,speed:1.25},millalobo:{name:'Millalobos · Dios del mar',color:'#8eefff',hp:8500,scale:180,speed:1.15}};
const imgs={};for(const k of [...Object.keys(defs),'beast','camahueto','pet_rabbit','pet_crow','shrine_rabbit','shrine_sea','totem_rabbit','totem_sea']){imgs[k]=new Image();imgs[k].src='assets/newen314_'+k+'.webp?v=1860';}
const ready=k=>imgs[k]?.complete&&imgs[k].naturalWidth>0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),inside=()=>!!(window.newen227Dungeon||window.newen234CaveState?.inside||window.newen233CaveState?.inside),live=()=>P&&state==='play'&&!room&&!inside()&&!window.__newenTutorialPractice;
const safe=(a)=>(!window.newen319||window.newen319.land(a.x,a.y,18))&&!window.newen305Safety?.contains(a.x,a.y)&&!newenVillageInside(a.x,a.y,0)&&!inRiver(a.x,a.y,65)&&(gw!==1||a.y<seaCoast(a.x)+12);
function safeNear(pos){if(safe(pos))return pos;for(let r=80;r<=640;r+=80)for(let j=0;j<12;j++){const a=j*TAU/12,v={x:clamp(pos.x+Math.cos(a)*r,120,WW-120),y:clamp(pos.y+Math.sin(a)*r,200,WH-120)};if(safe(v))return v;}return pos;}
const stats={spawns:0,kills:0,phases:0,stuns:0,charges:0};let hazards=[],charge=null,owner=null,lastWorld=-1,lastEnt=null,stun=0;
function data(){if(!P)return null;const d=P.newen314||(P.newen314={wins:{},rabbitClaimed:false,crowClaimed:false,moon:false,mount:false,quest:0,accepted:false,count:0,forest:{},next:{}});d.wins??={};d.forest??={};d.next??={};return d;}
function seaCoast(wx){return WH*.875+Math.sin(wx/310)*18;}
let siteCache=null,siteKey='';function sites(){const key=[gw,WW,WH,P?.camp?.x,P?.camp?.y].join(':');if(siteCache&&key===siteKey)return siteCache;siteKey=key;const eco=window.newen319;const sea=eco?.site('sea',{x:WW*.77,y:WH*.815})||{x:WW*.77,y:WH*.815};const myth=window.newen285MythSites?.();const mid=eco?.site('rabbit',{x:WW/2,y:WH/2},[myth?.cascada,myth?.volcan,gw===1?sea:null])||safeNear({x:WW/2,y:WH/2});const guardian=eco?.findLand({x:sea.x-105,y:sea.y+85},18)||{x:sea.x-105,y:sea.y+85};const shore=eco?.findLand({x:sea.x+180,y:sea.y+80},15)||{x:sea.x+180,y:sea.y+80};return siteCache={rabbit:mid,sea,guardian,shore};}
function say314(s,c='#ffe2af'){say(s,c);}
for(const [k,v] of Object.entries(defs)){const id='n314_'+k;BOSS[id]={n:v.name,a:'beast',c:v.color,ec:v.color,s:v.speed,tier:k==='millalobo'?2:1};BOSS_ELEMENT[id]=k==='millalobo'?'agua':'viento';}
for(const [k,name,skill,icon] of [['rabbit','Conejo lunar','Salto lunar','🐇'],['crow','Cuervo de Maite','Picotazo sombrío','🐦‍⬛']]){const id='n314_'+k;PETS[id]={n:name,cost:0,skills:[skill]};PET_STAR_BASE[id]=2;PET_PORTRAITS[id]=['#403452',icon];DARK_MYTH_ART[id]='assets/newen314_pet_'+k+'.webp?v=1860';}
NPC.n314_guardian={n:'Guardián de las mareas',i:'🌊',o:'Santuario marino',c:'#91e7ea',q:[],g:[],t:[],qt:[],s:['El dios del mar aguarda tus cinco ofrendas.']};
if(!NEWEN180_MOUNTS.includes('camahueto'))NEWEN180_MOUNTS.push('camahueto');
// Unique entries are earned only by victories, not in shops.
const genShop=genStock;genStock=function(){const r=genShop.apply(this,arguments);stock=stock.filter(a=>!String(a.pet||'').startsWith('n314_'));return r;};
function cooldownKey(k){return k==='rabbit'?'rabbit'+gw:k;}
function spawn(k,pos){if(!live()||!defs[k]||ent.some(e=>e.newen314Boss&&!e.dead&&e.newen314Boss===k))return false;const cfg=defs[k],lv=Math.max(1,P.lvl||1),e=mk('n314_'+k,Math.max(1,lv-gw*3),k==='millalobo'?2:1);e.x=pos.x;e.y=pos.y;e.homeX=pos.x;e.homeY=pos.y;e.hp=e.mhp=Math.round(cfg.hp+lv*(k==='millalobo'?105:k==='maite'?75:42));if(k!=='millalobo')e.hp=e.mhp=e.mhp*3;e.dmg=Math.round(8+lv*(k==='millalobo'?1.4:1.05));e.sp=cfg.speed;e.spawn=0;e.newen314Boss=k;e.phase=1;e.age=0;e.action='idle';e.actionAt=0;e.nextAttack=65;e.face=1;e.sz=k==='millalobo'?2:1.4;ent.push(e);stats.spawns++;say314('⚔ '+cfg.name+' despierta',cfg.color);return true;}
function petReward(d,k){const id='n314_'+k;P.pets=Array.isArray(P.pets)?P.pets:[];P.petStars??={};if(!P.pets.includes(id)){P.pets.push(id);P.petStars[id]=2;P.pa=P.pa||id;say314('🐾 Nueva mascota: '+PETS[id].n,'#b7ffdc');}}
function loot(e){const options=['madera','piedra','hueso','cuero','maqui','pinon'];for(let i=0;i<3;i++)dropAt(e,options[Math.floor(Math.random()*options.length)],2+Math.floor(Math.random()*5));dropAt(e,'$',60+Math.round((P.lvl||1)*12));}
function transform(e){if(e.phase!==1)return;e.phase=2;e.hp=Math.max(1,Math.round(e.mhp*.25));e.dead=0;e.action='transform';e.actionAt=e.age;e.nextAttack=e.age+100;e.hit=0;hazards=hazards.filter(h=>h.boss!==e);stats.phases++;shake=Math.max(shake||0,16);say314('🌊 ¡Millalobos revela su forma de bestia marina!','#9afaff');}
function reward(e){if(e.newen314Boss==='millalobo'&&e.phase===1){transform(e);return;}if(e.newen314Boss==='millalobo'&&e.action==='transform'){e.dead=0;e.hp=Math.round(e.mhp*.25);return;}if(e.reward314)return;e.reward314=true;const k=e.newen314Boss,d=data(),key=cooldownKey(k);d.wins[key]=(d.wins[key]||0)+1;d.next[key]=Date.now()+cooldown;delete d.forest[k];stats.kills++;kills++;if(k==='millalobo')P.bossesDefeated=(P.bossesDefeated||0)+1;else P.minibossesDefeated=(P.minibossesDefeated||0)+1;
 gainXp(Math.round(180+P.lvl*(k==='millalobo'?40:15)),'combat');loot(e);
 if(k==='rabbit'&&!d.rabbitClaimed){d.rabbitClaimed=true;petReward(d,'rabbit');}
 if(k==='kuyen'&&!d.moon){d.moon=true;say314('☾ Bendición de la luna adquirida · aura permanente','#fff0b9');}
 if(k==='maite'&&!d.crowClaimed){d.crowClaimed=true;petReward(d,'crow');}
 if(k==='millalobo'&&!d.mount){d.mount=true;P.world2Mounts??={};P.world2Mounts.camahueto=true;say314('🐾 Montura Camahueto desbloqueada · menú Monturas','#a8f5e9');}
 hazards=hazards.filter(h=>h.boss!==e);save();}
const kill0=onKill;onKill=function(e){if(e?.newen314Boss)return reward(e);if(live()&&gw===1&&e?.t==='mob'&&e.tier===0&&e.k!=='llama'){const d=data();if(d.quest===2&&d.accepted)d.count=Math.min(6,(d.count||0)+1);}return kill0.apply(this,arguments);};
function addHazard(e,kind,delay,r,mult){hazards.push({boss:e,kind,x:P.x,y:P.y,ox:e.x,oy:e.y,age:0,delay,r,mult,hit:false});}
function chooseAttack(e){const k=e.newen314Boss;let n=e.step314=(e.step314||0)+1;const r=dist(P,e);e.actionAt=e.age;
 if(k==='rabbit'){e.action=n%3===0?'skill':'attack';addHazard(e,n%3===0?'moon':'slam',n%3===0?44:26,n%3===0?94:64,1.1);}
 else if(k==='kuyen'){e.action=n%3===0?'skill':'attack';addHazard(e,n%3===0?'moon':'orb',n%3===0?48:34,n%3===0?115:38,.95);}
 else if(k==='maite'){
  e.action=n%3===1?'dance':n%3===2?'summon':'attack';
  if(e.action==='dance')addHazard(e,'stun',36,142,.40);
  else if(e.action==='summon'){
   // V1860: Maite now attacks with a more readable crow pattern: three shadow crows
   // sweep in staggered arcs while two dark orbs pressure the landing zone.
   addHazard(e,'crow',28,48,1.00);addHazard(e,'crow',50,52,1.05);addHazard(e,'crow',74,56,1.10);
   addHazard(e,'orb',44,42,.92);addHazard(e,'orb',68,44,.96);
  }else{
   for(let i=0;i<4;i++)addHazard(e,'orb',24+i*15,42,.80+i*.03);
  }
 }
 else {e.action=n%3===0?'skill':'attack';if(e.phase===2){addHazard(e,n%3===0?'wave':'slam',34,125,1.25);addHazard(e,'wave',68,105,1.0);}else addHazard(e,n%3===0?'wave':'slam',42,n%3===0?120:75,1.2);}
 e.nextAttack=e.age+(k==='maite'?145:k==='millalobo'&&e.phase===2?94:105);}
function bossTick(e){if(e.dead)return;e.age++;if(e.hit>0)e.hit--;if(e.newen314Boss==='millalobo'&&e.phase===1&&e.hp<=e.mhp*.25)transform(e);
 const elapsed=e.age-e.actionAt,d=dist(e,P);e.face=P.x<e.x?-1:1;
 if(e.action==='transform'){if(elapsed<90){e.hp=Math.round(e.mhp*.25);return;}e.action='idle';}
 if(e.action!=='idle'&&e.action!=='move'&&elapsed<(e.action==='summon'?90:55))return;
 if(d>650){e.action='idle';return;}
 if(d<260&&e.age>=e.nextAttack){chooseAttack(e);return;}
 const ranged=['maite','kuyen'].includes(e.newen314Boss),reach=ranged?145:50;
 if(d>reach){e.action='move';const nx=e.x+(P.x-e.x)/Math.max(1,d)*e.sp,ny=e.y+(P.y-e.y)/Math.max(1,d)*e.sp;if(safe({x:nx,y:ny})){e.x=nx;e.y=ny;}}else e.action='idle';}
function tickHazards(){
 for(const h of hazards){
  h.age++;if(h.hit||h.boss.dead)continue;
  if(h.age<h.delay){
   if(h.kind==='orb'||h.kind==='crow'){
    const u=h.age/h.delay,ease=u*u*(3-2*u),lead=h.kind==='crow'?22:10;
    const tx=h.x+(P.fx||0)*lead,ty=h.y+(P.fy||0)*lead*.55;
    const px=h.ox+(tx-h.ox)*ease,py=h.oy+(ty-h.oy)*ease;
    if(u>.18&&dist(P,{x:px,y:py})<h.r*(h.kind==='crow' ? .74 : .68)){h.x=px;h.y=py;h.age=h.delay;}
    else continue;
   }else continue;
  }
  h.hit=true;
  if(dist(P,h)<h.r){
   hurt(Math.round(h.boss.dmg*h.mult));
   if(h.kind==='stun'){stun=Math.max(stun,105);stats.stuns++;say314('✦ Aturdido por la danza de Maite','#dab4ff');}
  }
  fxs.push({k:'ring',x:h.x,y:h.y,t:0,m:25,r:h.r,c:defs[h.boss.newen314Boss].color,lw:4});
 }
 hazards=hazards.filter(h=>!h.boss.dead&&h.age<h.delay+24&&ent.includes(h.boss));
}
const quests=[{title:'Madera para el altar',desc:'Entrega 12 maderas al guardián.',item:'madera',qty:12},{title:'Piedras de la marea',desc:'Entrega 10 piedras para restaurar el círculo.',item:'piedra',qty:10},{title:'Purifica el bosque',desc:'Derrota 6 enemigos comunes del Mundo 2.',qty:6},{title:'Escucha al océano',desc:'Visita el marcador de la orilla al este del santuario.',qty:1},{title:'Ofrenda del mar',desc:'Entrega 5 maqui para completar el ritual.',item:'maqui',qty:5}];
function progress(d){const q=quests[d.quest];return !q?0:q.item?Math.min(q.qty,inv[q.item]||0):Math.min(q.qty,d.count||0);}
function questAction(){if(!live()||gw!==1||dist(P,sites().guardian)>150)return;const d=data(),q=quests[d.quest];if(!q){const s=sites().sea;if(Date.now()<(d.next.millalobo||0)){say314('El altar se recarga durante 30 minutos.');return;}if(dist(P,s)>230){say314('Acércate al altar del mar.');return;}spawn('millalobo',safeNear({x:s.x,y:s.y+30}));return;}
 if(!d.accepted){d.accepted=true;d.count=0;say314('Encargo aceptado: '+q.title);}else if(progress(d)>=q.qty){if(q.item)inv[q.item]-=q.qty;d.quest++;d.accepted=false;d.count=0;P.cu+=120;gainXp(160,'quest');say314('✓ Encargo completado: '+q.title,'#a6ffc9');}save();showGuardian();}
const modal=document.createElement('div');modal.id='newen314Dialog';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.innerHTML='<section><h2>Guardián de las mareas</h2><p id="n314QuestText"></p><button id="n314QuestAction"></button><button id="n314Close">Cerrar</button></section>';document.body.appendChild(modal);
const css=document.createElement('style');css.textContent='#newen314Dialog:not([hidden]){position:fixed;inset:0;background:#071620aa;z-index:30000;display:grid;place-items:center;padding:16px}#newen314Dialog section{max-width:420px;width:100%;box-sizing:border-box;background:#142b35;border:1px solid #8adbd7;border-radius:14px;padding:18px;color:#fff0cc}#newen314Dialog button,#newen314Challenge{background:#27575b;color:#fff1cf;border:1px solid #d1b87e;border-radius:9px;padding:10px;margin:4px;font-weight:bold}#newen314Challenge{position:fixed;left:50%;bottom:clamp(112px,23vh,200px);transform:translateX(-50%);z-index:17080;max-width:85vw}';document.head.appendChild(css);
function showGuardian(){const d=data(),q=quests[d.quest];if(!d)return;modal.hidden=false;document.getElementById('n314QuestText').textContent=q?`${d.quest+1}/5 · ${q.title}. ${q.desc} ${d.accepted?'Progreso '+progress(d)+'/'+q.qty:''}`:'5/5 · El ritual está listo. Invoca a Millalobos en el santuario.';const b=document.getElementById('n314QuestAction');b.textContent=!q?'Invocar a Millalobos':!d.accepted?'Aceptar misión':progress(d)>=q.qty?'Entregar misión':'Misión en curso';b.disabled=!!q&&d.accepted&&progress(d)<q.qty;}
document.getElementById('n314Close').onclick=()=>{modal.hidden=true;};document.getElementById('n314QuestAction').onclick=()=>{modal.hidden=true;questAction();};
const talk0=talkNpc;talkNpc=function(e){if(e?.newen314Guardian){if(live()&&gw===1&&dist(P,e)<150)showGuardian();return;}return talk0.apply(this,arguments);};
const button=document.createElement('button');button.id='newen314Challenge';button.type='button';button.hidden=true;document.body.appendChild(button);
function nearAction(){if(!live()||newenMenuPaused())return null;const s=sites(),d=data();if(gw===1&&dist(P,s.guardian)<125)return {label:'✦ Guardián del mar · '+Math.min(5,d.quest)+'/5',run:showGuardian};if(dist(P,s.rabbit)<125&&!ent.some(e=>e.newen314Boss==='rabbit'&&!e.dead)){const left=(d.next[cooldownKey('rabbit')]||0)-Date.now();return left>0?{label:'Santuario lunar · '+Math.ceil(left/60000)+' min',run:()=>say314('El santuario aún está en reposo.')}:{label:'⚔ Desafiar al Conejo gigante',run:()=>spawn('rabbit',safeNear({x:s.rabbit.x+38,y:s.rabbit.y+40}))};}return null;}
button.onclick=()=>{const a=nearAction();if(a)a.run();};
function ensureSites(){const s=sites();for(const [kind,point] of [['rabbit',s.rabbit],...(gw===1?[['sea',s.sea]]:[])]){const found=ent.find(e=>e.newen314Shrine===kind);if(!found)ent.push({t:'shrine314',newen314Shrine:kind,x:point.x,y:point.y,cd:0});else{found.x=point.x;found.y=point.y;}}
 if(gw===1){const g=ent.find(e=>e.newen314Guardian);if(!g)ent.push({t:'npc',k:'n314_guardian',name:'Guardián de las mareas',newen314Guardian:true,x:s.guardian.x,y:s.guardian.y,cd:0});else if(Math.hypot(g.x-s.guardian.x,g.y-s.guardian.y)>120){g.x=s.guardian.x;g.y=s.guardian.y;g.homeX=g.x;g.homeY=g.y;}}}
function forestPoint(k,d){let a=d.forest[k];if(a&&Number.isFinite(a.x)&&Number.isFinite(a.y))return a;const trees=ent.filter(e=>e.t==='tree'&&e.y>350&&e.y<WH*.73&&safe(e)&&dist(e,sites().rabbit)>400);const v=trees.length?trees[Math.floor(Math.random()*trees.length)]:{x:WW*.35,y:WH*.35};a={x:clamp(v.x+70,150,WW-150),y:clamp(v.y+45,200,WH-400)};if(!safe(a))a=safeNear({x:v.x,y:v.y});d.forest[k]=a;save();return a;}
function update314(){if(P!==owner||gw!==lastWorld||inside()||state!=='play'){hazards=[];charge=null;stun=0;siteCache=null;owner=P;lastWorld=gw;button.hidden=true;if(modal&&!modal.hidden)modal.hidden=true;}if(!live())return;const d=data();if(T%20===0||lastEnt!==ent){ensureSites();lastEnt=ent;}if(stun>0)stun--;
 if(gw===1){if(d.quest===3&&d.accepted&&dist(P,sites().shore)<95&&d.count!==1){d.count=1;say314('✓ Has escuchado la llamada del océano.','#b7ffdc');save();}if(T%30===0){for(const k of ['kuyen','maite'])if(Date.now()>=(d.next[k]||0)&&!ent.some(e=>e.newen314Boss===k&&!e.dead)){const point=forestPoint(k,d);if(dist(P,point)<205)spawn(k,point);}}}
 for(const e of ent)if(e.newen314Boss)bossTick(e);tickHazards();tickCharge();if(T%8===0){const a=nearAction();button.hidden=!a;if(a&&button.textContent!==a.label)button.textContent=a.label;}}
const update0=update;update=function(){const r=update0.apply(this,arguments);update314();return r;};
function stunned(){return stun>0&&P===owner&&gw===lastWorld&&!inside();}
const attack0=attack;attack=function(){if(stunned())return;return attack0.apply(this,arguments);};const skill0=useSkill;useSkill=function(){if(stunned())return;return skill0.apply(this,arguments);};
function tickCharge(){if(!charge)return;if(!live()||charge.owner!==P||charge.world!==gw||!newenIsRiding()||P.tribeMount!=='camahueto'){charge=null;return;}const c=charge;c.age++;if(c.age<25){const nx=clamp(P.x+c.dx*6.4,20,WW-20),ny=clamp(P.y+c.dy*6.4,65,WH-20);if(safe({x:nx,y:ny})){P.x=nx;P.y=ny;}for(const e of ent){if(e.t!=='mob'||e.dead||e.k==='llama'||e.spawn>0||c.hit.has(e)||dist(P,e)>76)continue;c.hit.add(e);e.hp-=Math.max(1,Math.round(atkV()*2.25+(P.lvl||1)*.8-(e.armor||0)));e.hit=15;e.cd=Math.max(e.cd||0,45);fxs.push({k:'burst',x:e.x,y:e.y-10,t:0,m:20,n:9,r:45,c:'#92efff'});if(e.hp<=0){e.dead=1;onKill(e);}}}if(c.age>48)charge=null;}
const mountAttack0=newenMountAttack;newenMountAttack=function(){if(stunned())return;if(P?.tribeMount!=='camahueto')return mountAttack0.apply(this,arguments);if(!live()||!newenIsRiding()||P.mountCd>0)return;const dx=P.fx||0,dy=P.fy||0,n=Math.hypot(dx,dy)||1;charge={owner:P,world:gw,dx:dx/n||(!dy?1:0),dy:dy/n,age:0,hit:new Set()};P.mountCd=480;P.mountAttackAnim=48;stats.charges++;say314('🌊 ¡Arremontada del Camahueto!','#9ef9ff');};
const pose0=newen180MountPose;newen180MountPose=function(a=P,moving=!!mv){if(a?.tribeMount!=='camahueto')return pose0.apply(this,arguments);return {riderY:-69,bob:Math.sin(T*.16)*1.5,flight:false,phase:T*.16,moving:moving?1:0};};
function frame(ctx,k,i,w,h,face=1){if(!ready(k))return false;ctx.save();ctx.scale(face,1);ctx.drawImage(imgs[k],i%4*320,Math.floor(i/4)*320,320,320,-w/2,-h+7,w,h);ctx.restore();return true;}
const mount0=newen180DrawMount;newen180DrawMount=function(a=P,moving=!!mv){if(a?.tribeMount!=='camahueto')return mount0.apply(this,arguments);x.save();x.translate(0,11+Math.sin(T*.16)*1.5-(a.mountAttackAnim>0?Math.sin(Math.PI*clamp((48-a.mountAttackAnim)/48,0,1))*17:0));frame(x,'camahueto',a.mountAttackAnim>0?4+Math.min(3,Math.floor((48-a.mountAttackAnim)/12)):moving?4+Math.floor(T/7)%4:Math.floor(T/20)%4,218,177,(a.fx||1)<0?-1:1);x.restore();return true;};
function label(ctx,text,xx,yy,color='#fff1cf'){ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#15212b';ctx.strokeText(text,xx,yy);ctx.fillStyle=color;ctx.fillText(text,xx,yy);ctx.restore();}
function ring(ctx,xx,yy,r,c,alpha=.65){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(xx,yy,r,r*.48,0,0,TAU);ctx.stroke();ctx.restore();}
function moon(ctx,xx,yy,r,t){ctx.save();ring(ctx,xx,yy,r,'#fff0bd',.85);const px=xx+Math.cos(t)*r,py=yy-23+Math.sin(t)*r*.45;ctx.shadowColor='#fff2b4';ctx.shadowBlur=8;ctx.fillStyle='#fff1c0';ctx.beginPath();ctx.arc(px,py,6,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#d6c399';ctx.beginPath();ctx.arc(px+2,py-1,4.5,0,TAU);ctx.fill();ctx.restore();}
function crow(ctx,xx,yy,s,face){
 if(!ready('pet_crow'))return;
 const frame=Math.floor(T/5)%4;
 ctx.save();
 // Shadow trail and spectral aura: the crow reads better both as a boss attack and as a pet.
 for(let j=3;j>=1;j--){
  ctx.save();ctx.translate(xx-face*j*6,yy+j*2);ctx.scale(face,1);ctx.globalAlpha=.08*j;
  ctx.drawImage(imgs.pet_crow,frame*128,0,128,128,-s/2,-s/2,s,s);ctx.restore();
 }
 ctx.save();ctx.translate(xx,yy);ctx.scale(face,1);
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=.28;ctx.shadowColor='#b58cff';ctx.shadowBlur=12;
 ctx.beginPath();ctx.ellipse(-s*.03,-s*.02,s*.26,s*.13,0,0,TAU);ctx.fillStyle='#6f4bc2';ctx.fill();
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 ctx.drawImage(imgs.pet_crow,frame*128,0,128,128,-s/2,-s/2,s,s);
 ctx.fillStyle='#e6d8ff';ctx.beginPath();ctx.arc(s*.13,-s*.08,1.7,0,TAU);ctx.fill();
 ctx.restore();
 ctx.restore();
}
function drawBoss(e){const k=e.newen314Boss,cfg=defs[k],px=e.x-cam.x,py=e.y-cam.y;if(!window.newen253Capture&&(px<-300||px>W+300||py<-300||py>H+200))return;let i=0,a=e.age-e.actionAt,art=k;const t=e.age||0,g=window.Newen18209Boss?.travel(e,t);if(k==='millalobo'&&e.phase===2){art=e.action==='transform'&&a<55?'millalobo':'beast';}
 if(e.action==='transform')i=art==='millalobo'?12+clamp(Math.floor(a/14),0,3):12+Math.min(1,Math.floor((a-55)/17));else if(e.action==='move'&&(!g||g.moving))i=k==='rabbit'?4+Math.floor(g?g.distance/5:t/8)%4:2+Math.floor(g?g.distance/7:t/9)%2;else if(e.action==='dance')i=8+Math.floor(a/12)%3;else if(e.action==='summon')i=a<32?11:12+Math.floor(a/13)%2;else if(e.action==='attack')i=k==='rabbit'?8+Math.min(2,Math.floor(a/12)):4+Math.min(3,Math.floor(a/10));else if(e.action==='skill')i=k==='rabbit'?11+Math.min(3,Math.floor(a/13)):8+Math.min(3,Math.floor(a/12));else i=Math.floor(t/20)%2;
 const size=cfg.scale*(k==='millalobo'&&e.phase===2?1.25:1);x.save();x.translate(px,py);x.fillStyle='#10253055';x.beginPath();x.ellipse(0,4,size*.32,10,0,0,TAU);x.fill();if(e.action==='skill'||e.action==='dance'||e.action==='transform')ring(x,0,2,size*.43,cfg.color,.7);if(!frame(x,art,i,size,size,e.face||1)){x.fillStyle=cfg.color;x.beginPath();x.arc(0,-size*.38,size*.25,0,TAU);x.fill();}if(e.hit>0)ring(x,0,-size*.38,19,cfg.color,.4);if(!window.newen253Capture){x.fillStyle='#17222b';x.fillRect(-57,-size-11,114,8);x.fillStyle=cfg.color;x.fillRect(-56,-size-10,112*clamp(e.hp/e.mhp,0,1),6);label(x,cfg.name+(k==='millalobo'&&e.phase===2?' · Bestia':''),0,-size-15,cfg.color);}x.restore();}
const ent0=drawEnt;drawEnt=function(e){if(e?.newen314Boss)return drawBoss(e);if(e?.newen314Shrine){const k=e.newen314Shrine,px=e.x-cam.x,py=e.y-cam.y;if(px>-220&&px<W+220&&py>-50&&py<H+180)window.Newen18276World?.site(x,px,py,160,'shrine',k==='sea'?'#8eefff':'#ffdfae',true,performance.now());window.newen318Landmarks?.position(x,k,e.x,e.y,'object');return;}
 if(e?.newen314Guardian&&window.newen291NPCIdentities?.paintRole(e,'guia'))return;
 if(e?.t==='pet'&&e.k==='n314_rabbit'){const px=e.x-cam.x,py=e.y-cam.y;x.save();x.translate(px,py-2);const moving=dist(P,e)>38;frame(x,'rabbit',moving?4+Math.floor(T/8)%4:Math.floor(T/20)%2,43,43,e.fx||1);x.restore();return;}
 if(e?.t==='pet'&&e.k==='n314_crow'){
  const px=e.x-cam.x,py=e.y-cam.y-22+Math.sin(T*.12)*4,attack=performance.now()-(e.attackAt||0)<250;
  x.save();x.globalAlpha=.32+.18*Math.sin(T*.16);x.strokeStyle='#7e5ccb';x.lineWidth=2.2;
  x.beginPath();x.ellipse(px,py+20,20+Math.sin(T*.11)*2,7,0,0,TAU);x.stroke();
  if(attack){x.globalAlpha=.55;x.beginPath();x.ellipse(px+(e.fx||1)*10,py+4,14,5,0,0,TAU);x.stroke();}
  x.restore();
  crow(x,px,py,48,attack?(e.fx||1):e.fx||1);
  return;
 }
 return ent0.apply(this,arguments);};
const terrain0=newen181DrawTerrain;newen181DrawTerrain=function(){const r=terrain0.apply(this,arguments);if(!P||inside())return r;const s=sites();if(gw===1){const y=seaCoast(P.x)-cam.y;if(y<H+50){x.save();x.beginPath();x.moveTo(-cam.x,WH-cam.y);for(let a=0;a<=WW+50;a+=50)x.lineTo(a-cam.x,seaCoast(a)-cam.y);x.lineTo(WW-cam.x,WH-cam.y);x.closePath();const coastGradient=x.createLinearGradient(0,WH*.875-cam.y-20,0,WH-cam.y);coastGradient.addColorStop(0,'#64aeb0');coastGradient.addColorStop(.22,'#357e91');coastGradient.addColorStop(1,'#174762');x.fillStyle=coastGradient;x.fill();x.strokeStyle='#abdcd1';x.lineWidth=3;x.stroke();for(let j=0;j<4;j++){x.beginPath();for(let a=Math.max(0,Math.floor((cam.x-150)/25)*25);a<=Math.min(WW,cam.x+W+200);a+=25){const yy=seaCoast(a)+10+j*23+Math.sin(a*.021+T*.04+j)*2;x.lineTo(a-cam.x,yy-cam.y);}x.strokeStyle='rgba(216,250,235,'+(.28-j*.045)+')';x.lineWidth=1.4;x.stroke();}x.restore();}}
 for(const [k,a] of [['rabbit',s.rabbit],...(gw===1?[['sea',s.sea]]:[])]){window.newen318Landmarks?.position(x,k,a.x,a.y,'floor');}return r;};
function effectPaint(ctx,project){if(!P)return;const pos=project(P.x,P.y);if(pos&&data()?.moon)moon(ctx,pos.x,pos.y,25,T*.06);if(inside())return;for(const h of hazards){const a=project(h.x,h.y),b=project(h.ox,h.oy);if(!a||!b)continue;const col=defs[h.boss.newen314Boss].color,u=clamp(h.age/h.delay,0,1);if(h.kind==='crow'){crow(ctx,b.x+(a.x-b.x)*u,b.y+(a.y-b.y)*u-45*Math.sin(Math.PI*u)-20,52,a.x<b.x?-1:1);}else if(h.kind==='orb'){ctx.save();ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(b.x+(a.x-b.x)*u,b.y+(a.y-b.y)*u-20,8,0,TAU);ctx.fill();ctx.restore();}else ring(ctx,a.x,a.y,Math.max(16,h.r*.65),col,.25+u*.5);}
 if(gw===1&&data()?.quest===3&&data()?.accepted){const a=project(sites().shore.x,sites().shore.y);if(a)ring(ctx,a.x,a.y,32,'#9cecff',.9);} }
const fx0=drawFx;drawFx=function(){const r=fx0.apply(this,arguments);effectPaint(x,(a,b)=>({x:a-cam.x,y:b-cam.y}));return r;};
function mapPaint(ctx,w,h,mini=false){if(!P||inside())return;const s=sites(),d=data();const pts=[{...s.rabbit,name:'Conejo',c:'#ffb3e8'}];if(gw===1){pts.push({...s.sea,name:'Millalobos',c:'#79ebff'});for(const k of ['kuyen','maite']){if(d.forest[k]&&Date.now()>=(d.next[k]||0))pts.push({...d.forest[k],name:k==='kuyen'?'Küyen':'Maite',c:defs[k].color});}if(d.quest===3&&d.accepted)pts.push({...s.shore,name:'Orilla',c:'#e2fff9'});ctx.fillStyle='#28788e';ctx.fillRect(0,h*.88,w,h*.12);}for(const p of pts){const xx=p.x/WW*w,yy=p.y/WH*h;ctx.fillStyle=p.c;ctx.strokeStyle='#172831';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(xx,yy,mini?3:6,0,TAU);ctx.fill();ctx.stroke();if(!mini)label(ctx,p.name,xx,yy-10,p.c);}}
window.newen314={mapPaint,version:314,data,sites,spawn,reward,transform,stunned,seaCoast,stats,paint25D:effectPaint,questAction,progress,quests};
})();

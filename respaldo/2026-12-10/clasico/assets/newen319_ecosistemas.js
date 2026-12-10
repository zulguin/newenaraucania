/* V317.7 beta — richer marine ecosystems, safer habitats and animated water ambience. */
(function(){'use strict';
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const inside=()=>!!(window.newen227Dungeon||window.newen234CaveState?.inside||window.newen233CaveState?.inside||window.__newenTutorialPractice);
const aquatic={
  caleu:['river','sea'],pincoya:['river','sea','lake'],cuero:['river'],cipactli:['lake'],
  n319_shark:['river','sea'],n319_mermaid:['sea'],n319_pig:['sea'],n319_pig_boss:['sea'],
  n319_triton:['sea'],n319_triton_enemy:['sea']
};
const landTypes=new Set(['tree','rock','papa','tomate','maqui','chest','npc','portal','art183','resident184','land184']);
function coast(a){return gw===0?newen184Coast(a):gw===1?WH*.875+Math.sin(a/310)*18:Infinity;}
function lakes(){return gw===1&&P&&window.newen303Lakes?window.newen303Lakes.puddles():[];}
function habitat(a,b,pad=0){
 if(gw===0||gw===1){if(b>=coast(a)-pad)return 'sea';}
 if(gw===3&&a<=590+pad)return 'sea';
 if(gw===0&&b>=270-pad&&b<=coast(a)+pad&&[0,1,2].some(i=>Math.abs(a-newen184RiverX(i,b))<=30+pad))return 'river';
 if(gw===1&&lakes().some(p=>((a-p.x)/(108+pad))**2+((b-p.y)/(54+pad))**2<=1))return 'lake';
 return 'land';
}
function valid(k,a,b){return (aquatic[k]||['land']).includes(habitat(a,b));}
function land(a,b,margin=30){return a>=margin&&a<=WW-margin&&b>=Math.max(60,margin)&&b<=WH-margin&&habitat(a,b,margin)==='land';}
function footprint(a,b,w=100,h=100){const l=a-w-15,r=a+w+15,t=b-h-15,d=b+h*.45+15;if(l<15||r>WW-15||t<65||d>WH-15)return false;if(gw===3&&l<=590)return false;if(gw===0||gw===1){for(let j=0;j<=Math.ceil((r-l)/20);j++){const u=Math.min(r,l+j*20);if(d>=coast(u)-4)return false;}}if(gw===0&&d>=260){const from=Math.max(t,270),to=Math.min(d,WH);if(to>=from)for(let y=from;y<=to+20;y+=20){for(let i=0;i<3;i++){const u=newen184RiverX(i,Math.min(y,to));if(u>=l-34&&u<=r+34)return false;}}}if(gw===1&&lakes().some(p=>((clamp(p.x,l,r)-p.x)/112)**2+((clamp(p.y,t,d)-p.y)/58)**2<=1))return false;return true;}
function available(k){return !aquatic[k]||aquatic[k].some(v=>v==='river'?gw===0:v==='sea'?[0,1,3].includes(gw):v==='lake'?gw===1:false);}
function closest(k,p,max=Infinity){
 if(!aquatic[k])return land(p.x,p.y,15)?{x:p.x,y:p.y}:null;
 if(!available(k))return null;
 const out=[],add=(a,b)=>{a=clamp(a,20,WW-20);b=clamp(b,65,WH-20);if(valid(k,a,b)&&!newenVillageInside(a,b,0))out.push({x:a,y:b});};
 if(aquatic[k].includes('sea')){if(gw===0||gw===1){for(let i=-4;i<=4;i++){const a=clamp(p.x+i*75,45,WW-45);add(a,clamp(p.y,coast(a)+32,WH-30));}}else if(gw===3){for(let i=-4;i<=4;i++)add(clamp(p.x,40,555),p.y+i*75);}}
 if(aquatic[k].includes('river')&&gw===0){for(let i=0;i<3;i++)for(let j=-5;j<=5;j++){const b=clamp(p.y+j*55,300,coast(p.x)-35);add(newen184RiverX(i,b),b);}}
 if(aquatic[k].includes('lake'))for(const l of lakes())add(l.x,l.y);
 if(valid(k,p.x,p.y)&&!newenVillageInside(p.x,p.y,0))add(p.x,p.y);
 return out.filter(v=>dist(v,p)<=max).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null;
}
function findLand(p,margin=30,extra=()=>true){const good=(a,b)=>land(a,b,margin)&&extra(a,b);if(good(p.x,p.y))return {x:p.x,y:p.y};for(let r=45;r<=Math.max(WW,WH);r+=65){for(let j=0;j<20;j++){const a=j*TAU/20,x0=clamp(p.x+Math.cos(a)*r,margin+15,WW-margin-15),y0=clamp(p.y+Math.sin(a)*r,Math.max(90,margin+15),WH-margin-15);if(good(x0,y0))return {x:x0,y:y0};}}return null;}
const siteCache=new Map();
function site(kind,p,others=[]){const key=[gw,WW,WH,kind,p.x,p.y,P?.camp?.x,P?.camp?.y].join(':');if(siteCache.has(key))return siteCache.get(key);const size=kind==='rabbit'?100:kind==='sea'?100:135;const towns=gw===0?Object.values(NEWEN_TRIBES):gw===1?(window.newen195Villages||[]):gw===3?(typeof NEWEN_W4_CAMPS!=='undefined'?NEWEN_W4_CAMPS:[]):[];
 const reserved=others.filter(Boolean),ok=(a,b)=>footprint(a,b,size,size+35)&&!newenVillageInside(a,b,-180)&&towns.every(t=>Math.hypot(a-t.x,b-t.y)>430)&&(!P?.camp||dist({x:a,y:b},P.camp)>410)&&reserved.every(t=>dist({x:a,y:b},t)>380);
 const q=findLand(p,size+30,ok);if(q)siteCache.set(key,q);return q;}
function entityRule(e){if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.y))return null;if(e.t==='mob'||e.t==='npc'&&e.k==='n319_triton')return aquatic[e.k]||['land'];if(landTypes.has(e.t))return ['land'];return null;}
const previous=new WeakMap();let protectedKey='',protectedSites=[];
function landmarkClear(a,b){const key=[gw,WW,WH,P?.camp?.x,P?.camp?.y,P?.newen300Story?.seed].join(':');if(key!==protectedKey){protectedKey=key;const v=window.newen285MythSites?.(),s=window.newen314?.sites?.();protectedSites=[v?.cascada,v?.volcan,s?.rabbit,gw===1?s?.sea:null];if(gw===2&&window.newen300World3){protectedSites.push(window.newen300World3.layout(P?.newen300Story?.seed||0).altar);}protectedSites=protectedSites.filter(Boolean);}return protectedSites.every(p=>Math.abs(a-p.x)>165||b<p.y-170||b>p.y+105);}
const plants=new Set(['tree','rock','papa','tomate','maqui','chest']);
function fix(e){const rule=entityRule(e);if(!rule||e.dead||e.px)return true;const wet=!!aquatic[e.k]&&(e.t==='mob'||e.t==='npc');const good=(a,b)=>wet?valid(e.k,a,b):land(a,b,e.t==='tree'?35:e.t==='npc'?12:10)&&(!plants.has(e.t)||landmarkClear(a,b));
 if(good(e.x,e.y)){previous.set(e,{x:e.x,y:e.y});return true;}
 const before={x:e.x,y:e.y};const old=previous.get(e);let q=old&&good(old.x,old.y)?old:null;
 if(!q)q=wet?closest(e.k,e):findLand(e,e.t==='tree'?35:18,good);
 if(!q)return false;
 e.x=q.x;e.y=q.y;if((e.t==='tree'||e.t==='rock')&&typeof worldHarvest!=='undefined'){const store=worldHarvest[gw];if(store){const a=Math.round(before.x)+','+Math.round(before.y),b=Math.round(q.x)+','+Math.round(q.y);if(store[a]){store[b]=store[a];delete store[a];}const node=store.nodes?.find(n=>n.t===e.t&&n.x===before.x&&n.y===before.y);if(node)Object.assign(node,q);}}if(Number.isFinite(e.homeX)&&!good(e.homeX,e.homeY)){e.homeX=q.x;e.homeY=q.y;}if(e.t==='mob'){e.vx=0;e.vy=0;}previous.set(e,q);return true;}
function sanitize(){if(!P||inside()||!Array.isArray(ent)||room&&!isHost)return;for(let i=ent.length-1;i>=0;i--){const e=ent[i];if(!fix(e)&&e.t==='mob'&&aquatic[e.k])ent.splice(i,1);} }
const defs={n319_shark:['Tiburón de marea',1.55,0],n319_mermaid:['Sirena menor',1.18,0],n319_pig:['Cuchivilu joven',1.28,0],n319_pig_boss:['Cuchivilu ancestral',.98,1],n319_triton_enemy:['Tritón salvaje',1.18,0]};
for(const [k,[name,s,tier]] of Object.entries(defs)){NAMES[k]=name;BOSS[k]={n:name,a:k.includes('triton')?'human_boss':'beast',c:'#3a8792',ec:'#ace6d9',s,tier};BOSS_ELEMENT[k]='agua';}
NPC.n319_triton={n:'Tritón de las mareas',i:'🌊',o:'Habitante del mar',c:'#9cf3df',q:[],g:[],t:[],qt:[],s:['El Caleuche navega por el mar y los ríos. Sus tiburones lo escoltan.','Las trombas marinas anuncian territorios de tritones y corrientes peligrosas.']};
function create(k,p,owner=null){const q=closest(k,p,190);if(!q)return null;const tier=(defs[k]||[])[2]||0,lv=Math.max(1,Math.min(90,(P.lvl||1)+(tier?2:-1))),e=mk(k,Math.max(1,lv-gw*3),tier);Object.assign(e,q,{newen319Marine:true,newen319Owner:owner,spawn:0,sz:tier?1.6:(defs[k]?.[1]||1),cd:35});ent.push(e);return e;}
// The peaceful quest NPC stays in shallow seawater, 28 world units from shore.
function tritonShore(e){
 if(![0,1,3].includes(gw))return null;
 const a=e?.x??WW*.55,b=e?.y??900;
 for(const off of [0,40,-40,80,-80,120,-120,160,-160,240,-240]){
  const px=gw===3?562:clamp(a+off,45,WW-45);
  const py=gw===3?clamp(b+off,65,WH-30):Math.min(coast(px)+28,WH-20);
  if(valid('n319_triton',px,py)&&!newenVillageInside(px,py,0))return {x:px,y:py};
 }
 return null;
}
function marineTick(){if(!P||state!=='play'||inside()||room||T%45!==0)return;const water=habitat(P.x,P.y),sea=water==='sea';
 for(const ship of ent.filter(e=>e.t==='mob'&&e.k==='caleu'&&!e.dead)){if(ship.newen319Escort)continue;ship.newen319Escort=true;for(let j=0;j<3;j++){const a=j*TAU/3,q={x:ship.x+Math.cos(a)*76,y:ship.y+Math.sin(a)*70};create('n319_shark',q,ship);}}
 for(let i=ent.length-1;i>=0;i--){const e=ent[i];if(e.newen319Marine&&e.t==='mob'&&!e.tier&&dist(e,P)>1600&&(!e.newen319Owner||e.newen319Owner.dead))ent.splice(i,1);}
 if(![0,1,3].includes(gw))return;
 const triton=ent.find(e=>e.k==='n319_triton'&&e.t==='npc');
 const q=tritonShore(triton);
 if(q){if(!triton)ent.push({t:'npc',k:'n319_triton',...q,homeX:q.x,homeY:q.y,cd:0,newen319Marine:true});else if(dist(triton,q)>1){Object.assign(triton,q,{homeX:q.x,homeY:q.y});previous.set(triton,q);}}
 if(!sea)return;
 const local=ent.filter(e=>e.newen319Marine&&e.t==='mob'&&!e.dead&&dist(e,P)<760&&!e.newen319Owner);
 const allMarine=ent.filter(e=>e.newen319Marine&&e.t==='mob'&&!e.dead).length;
 if(local.length<5&&allMarine<13){const i=Math.floor(T/45),a=i*2.39996,r=190+i%3*45;const pick=i%4===0?'n319_triton_enemy':i%2===0?'n319_mermaid':'n319_pig';create(pick,{x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r});}
 const ancestral='n319_pig_boss',quest=window.newen320?.needsAncestral?.(),existing=ent.find(e=>e.t==='mob'&&e.k===ancestral&&!e.dead&&e.hp>0);
 // An accepted final quest must not depend on random ecology, a global cap or the free-roaming cooldown.
 if(quest){
  if(!existing||dist(existing,P)>720){
   let pos=null;
   for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2,Math.PI/4,3*Math.PI/4,-Math.PI/4,-3*Math.PI/4]){
    for(const r of [230,175,120]){const q=closest(ancestral,{x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r},180);if(q&&dist(q,P)>=95&&dist(q,P)<=390){pos=q;break;}}
    if(pos)break;
   }
   if(pos){const e=existing||create(ancestral,pos);if(e){Object.assign(e,pos,{homeX:pos.x,homeY:pos.y,newen319Marine:true,newen319QuestAncestral:true,cd:35});P.newen319PigNext=Date.now()+20*60*1000;save();say('🌊 Cuchivilu ancestral a '+Math.round(dist(e,P))+' m. ¡Completa el encargo del Tritón!','#b4f5db');}}
  }
 }else if(P.lvl>=25&&!existing&&Date.now()>=Number(P.newen319PigNext||0)&&local.length>=3){const e=create(ancestral,{x:P.x+250,y:P.y+35});if(e)P.newen319PigNext=Date.now()+20*60*1000;}
}
const oldUpdate=update;update=function(){sanitize();const out=oldUpdate.apply(this,arguments);sanitize();marineTick();return out;};
const oldGen=gen;gen=function(){const out=oldGen.apply(this,arguments);sanitize();return out;};
const oldKill=onKill;onKill=function(e){if(e?.k==='n319_pig_boss'){P.newen319PigNext=Date.now()+20*60*1000;save();}return oldKill.apply(this,arguments);};
const oldNpc=talkNpc;talkNpc=function(e){if(e?.k==='n319_triton'){say('Tritón: El Caleuche solo aparece en ríos y mar. Sus tiburones vigilan estas aguas.','#a8f1e6');return;}return oldNpc.apply(this,arguments);};
function oval(c,a,b,r,s,col,stroke=null){c.beginPath();c.ellipse(a,b,r,s,0,0,TAU);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}}
function poly(c,pts,col,stroke=null){c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}}
function line(c,pts,col,w=1){c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function shadowLabel(text,px,py,color='#dff8f7'){x.font='bold 11px system-ui';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#10232e';x.strokeText(text,px,py);x.fillStyle=color;x.fillText(text,px,py);x.textAlign='left';}
function baseWaterRing(px,py,scale){oval(x,px,py+3,34*scale,8*scale,'#0a344755');x.strokeStyle='#b5f1e855';x.lineWidth=1.4;x.beginPath();x.ellipse(px,py+2,39*scale+Math.sin(T*.12+px*.02)*3,10*scale,0,0,TAU);x.stroke();}
function paintShark(px,py,face,s){x.save();x.translate(px,py);x.scale(face*s,s);const g=x.createLinearGradient(-30,-18,28,22);g.addColorStop(0,'#84a3b4');g.addColorStop(.55,'#5f8496');g.addColorStop(1,'#3d6278');poly(x,[[-44,-7],[-63,-25],[-57,-5],[-63,12],[-46,4]],'#557487');oval(x,-4,-8,40,15,g);oval(x,5,-1,29,8,'#d6e4ea');poly(x,[[-13,-21],[0,-47],[16,-18]],'#4b7387');poly(x,[[5,-6],[-4,14],[22,-5]],'#3b6578');poly(x,[[8,-1],[33,-9],[30,4],[12,7]],'#4d7084');poly(x,[[31,-3],[42,-1],[32,4]],'#d9e7ea');poly(x,[[35,-2],[45,0],[34,5]],'#d9e7ea');oval(x,22,-10,2.4,2.4,'#192c38');line(x,[[12,-1],[27,-1]],'#24485d',1.4);x.restore();}
function paintPig(px,py,face,s,boss=false){x.save();x.translate(px,py);x.scale(face*s,s);const g=x.createLinearGradient(-32,-20,40,25);g.addColorStop(0,boss?'#a6ddb6':'#82b0a3');g.addColorStop(.55,boss?'#6ca486':'#5d8e86');g.addColorStop(1,'#38605d');poly(x,[[-32,-14],[-52,-30],[-44,-8],[-53,6]],'#4d938a');oval(x,-6,-14,33,22,g);oval(x,-5,-24,27,10,'#a9d7c0');oval(x,22,-16,19,17,'#7aa292');poly(x,[[-2,-30],[-8,-50],[8,-36]],'#45756f');poly(x,[[17,-30],[29,-46],[31,-27]],'#45756f');oval(x,37,-11,13,9,'#9ec3ae');oval(x,34,-12,2.1,2.1,'#314a47');oval(x,41,-12,2.1,2.1,'#314a47');oval(x,29,-18,1.6,1.6,'#eef8d4');poly(x,[[31,-5],[36,7],[41,-4]],'#efebc8');poly(x,[[39,-5],[45,7],[49,-3]],'#efebc8');for(let j=0;j<5;j++)poly(x,[[-28+j*9,-30],[-22+j*9,-42],[-17+j*9,-30]],'#71c7b3');if(boss){oval(x,0,-34,6,4,'#ddf3a7');oval(x,-10,-22,5,3,'#d4eb8e');}x.restore();}
function paintMer(px,py,face,s,male=false,enemy=false){x.save();x.translate(px,py);x.scale(face*s,s);const tailG=x.createLinearGradient(-28,-26,16,20);tailG.addColorStop(0,male?'#79d3be':'#53d4c1');tailG.addColorStop(.55,male?'#4ca8ae':'#2b99a0');tailG.addColorStop(1,'#1e7382');poly(x,[[-8,-26],[10,-28],[18,-6],[6,5],[-21,9],[-30,0],[-16,-3]],tailG);poly(x,[[-23,7],[-43,1],[-35,18],[-22,12]],male?'#91e5d2':'#7ae6d2');for(let j=0;j<5;j++)oval(x,7-j*4,-13+j*4,3,1.5,'#abf0de');oval(x,-2,-40,10,16,male?'#8fc9c2':'#efc09f');oval(x,0,-59,9,10,'#e7b495');if(male){poly(x,[[-12,-65],[-2,-72],[11,-64],[14,-43],[3,-46],[-3,-58],[-12,-44]],enemy?'#1a4656':'#285c67');x.strokeStyle='#dfc77a';x.lineWidth=2.6;x.beginPath();x.moveTo(19,-10);x.lineTo(19,-74);x.moveTo(11,-74);x.lineTo(11,-64);x.lineTo(27,-64);x.lineTo(27,-74);x.stroke();}else{poly(x,[[-13,-67],[-2,-72],[14,-63],[20,-51],[10,-45],[-3,-52]],'#b24a4a');oval(x,-5,-40,5,4,'#3c9087');oval(x,4,-40,5,4,'#3c9087');line(x,[[-7,-52],[11,-50]],'#bf7e68',1.1);}oval(x,2,-58,1.2,1.2,'#213c46');if(enemy){ringPaint(px,py-15,18*s,'rgba(123,236,226,.35)');}x.restore();}
function ringPaint(px,py,r,col){x.save();x.strokeStyle=col;x.lineWidth=1.5;x.beginPath();x.ellipse(px,py,r,r*.35,0,0,TAU);x.stroke();x.restore();}
function paintWaterspout(ctx,px,py,seed){const h=58+Math.sin(T*.09+seed)*8;ctx.save();ctx.translate(px,py);ctx.globalAlpha=.75;for(let i=0;i<7;i++){const t=i/6,y=-h*t;ctx.strokeStyle=`rgba(164,238,255,${0.38-t*.22})`;ctx.lineWidth=1.4+(1-t)*2.1;ctx.beginPath();ctx.ellipse(Math.sin(T*.08+seed+t*5)*8*t,y,7+15*t,2.5+4*t,0,0,TAU);ctx.stroke();}ctx.fillStyle='rgba(206,248,255,.35)';ctx.beginPath();ctx.ellipse(0,3,18,6,0,0,TAU);ctx.fill();ctx.restore();}
function paint(e){const px=e.x-cam.x,py=e.y-cam.y,k=e.k,boss=k==='n319_pig_boss',shark=k==='n319_shark',tritonNpc=e.k==='n319_triton'&&e.t==='npc',human=k==='n319_mermaid'||k==='n319_triton'||k==='n319_triton_enemy',tritonEnemy=k==='n319_triton_enemy',s=boss?1.45:shark?1.02:human?1.06:1,face=(P.x<e.x?-1:1),phase=Math.sin(T*.12+e.x*.04);
 baseWaterRing(px,py,s); if(tritonNpc||tritonEnemy){paintWaterspout(x,px+face*36,py-8,Math.floor(e.x+e.y));}
 if(shark){paintShark(px,py+phase*1.5,face,s);}
 else if(human){paintMer(px,py+phase*2,face,s,k!=='n319_mermaid',tritonEnemy);}
 else{paintPig(px,py+phase*1.7,face,s,boss);}
 if(e.t==='mob'){const w=(boss?58:50)*s,y0=py-(human?74:56)*s;x.fillStyle='#142431';x.fillRect(px-w/2,y0,w,5);x.fillStyle=boss?'#f2a45b':'#e25e68';x.fillRect(px-w/2,y0,w*clamp(e.hp/e.mhp,0,1),5);} 
 const label=(boss?'MINI JEFE · ':'')+(NAMES[k]||NPC[k]?.n||k);shadowLabel(label,px,py-(human?86:68)*s,human?'#dffaf1':'#d5f6ff');
}
const oldDraw=drawEnt;drawEnt=function(e){if(!inside()&&e&&((defs[e.k]&&e.t==='mob')||(e.k==='n319_triton'&&e.t==='npc'))){if(valid(e.k,e.x,e.y))paint(e);return;}if(!inside()&&e){if((plants.has(e.t)||e.t==='art183')&&!landmarkClear(e.x,e.y))return;const rule=entityRule(e);if(rule&&!rule.includes(habitat(e.x,e.y)))return;if(['art183','land184'].includes(e.t)&&!footprint(e.x,e.y,e.t==='art183'?85:60,e.t==='art183'?130:55))return;}return oldDraw.apply(this,arguments);};
function visibleRange(v,min,max){return v>=min&&v<=max;}
function drawSeaBand(ctx){if(gw!==0&&gw!==1)return;const from=Math.max(0,cam.x-120),to=Math.min(WW,cam.x+W+120),top=Math.max(0,WH*.78-cam.y),bottom=Math.min(H+140,WH-cam.y),t=(typeof performance!=='undefined'&&performance.now?performance.now():Date.now())*.001;ctx.save();ctx.beginPath();ctx.moveTo(from-cam.x,WH-cam.y);for(let a=from;a<=to;a+=18){const yy=coast(a)-cam.y;ctx.lineTo(a-cam.x,yy);}ctx.lineTo(to-cam.x,WH-cam.y);ctx.closePath();const g=ctx.createLinearGradient(0,top,0,bottom);g.addColorStop(0,gw===1?'rgba(132,212,219,.12)':'rgba(111,196,212,.12)');g.addColorStop(.10,gw===1?'rgba(90,185,194,.24)':'rgba(73,173,196,.22)');g.addColorStop(.34,gw===1?'rgba(47,134,162,.44)':'rgba(35,123,161,.40)');g.addColorStop(.72,'rgba(19,84,122,.58)');g.addColorStop(1,'rgba(8,42,76,.74)');ctx.fillStyle=g;ctx.fill();for(let j=0;j<6;j++){ctx.beginPath();for(let a=from;a<=to;a+=20){const yy=coast(a)+10+j*18+Math.sin(a*.017+t*2.2+j*1.5)*((j<2)?3.6:2.2);if(a===from)ctx.moveTo(a-cam.x,yy-cam.y);else ctx.lineTo(a-cam.x,yy-cam.y);}ctx.strokeStyle=`rgba(222,251,247,${0.25-j*0.03})`;ctx.lineWidth=1.4+j*.12;ctx.stroke();}for(let a=from;a<=to;a+=34){const yy=coast(a)+8+Math.sin(a*.014+t*1.8)*5;ctx.fillStyle='rgba(240,255,252,.22)';ctx.fillRect(a-cam.x-1,yy-cam.y,2,2);}ctx.restore();}
function drawRivers(ctx){if(gw!==0)return;const from=Math.max(310,cam.y-90),to=Math.min(WH,cam.y+H+90),t=(typeof performance!=='undefined'&&performance.now?performance.now():Date.now())*.001;ctx.save();for(let i=0;i<3;i++){const pts=[];for(let y=from;y<=to;y+=16)pts.push({x:newen184RiverX(i,y)-cam.x,y:y-cam.y});if(pts.length<2)continue;for(let band=4;band>=0;band--){const half=30-band*5.2;ctx.beginPath();for(let k=0;k<pts.length;k++){const p=pts[k],q=pts[Math.min(pts.length-1,k+1)],dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len,wob=Math.sin((p.y+band*17)*.03+t*2.1+i)*((band<2)?2.8:1.4),xx=p.x+nx*(half+wob),yy=p.y+ny*(half+wob);if(k===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);}for(let k=pts.length-1;k>=0;k--){const p=pts[k],q=pts[Math.max(0,k-1)],dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len,wob=Math.sin((p.y+band*17)*.03+t*2.1+i)*((band<2)?2.8:1.4);ctx.lineTo(p.x-nx*(half+wob),p.y-ny*(half+wob));}ctx.closePath();ctx.fillStyle=['rgba(17,70,91,.56)','rgba(24,96,120,.48)','rgba(45,135,164,.36)','rgba(104,198,214,.24)','rgba(214,251,247,.15)'][band];ctx.fill();}ctx.strokeStyle='rgba(228,251,247,.50)';ctx.lineWidth=1.2;ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p.x,p.y+Math.sin(k*.8+t*2.4)*1.8):ctx.moveTo(p.x,p.y));ctx.stroke();}ctx.restore();}
function drawLakes(ctx){if(gw!==1)return;const t=(typeof performance!=='undefined'&&performance.now?performance.now():Date.now())*.001;ctx.save();for(const l of lakes()){const px=l.x-cam.x,py=l.y-cam.y;if(!visibleRange(px,-160,W+160)||!visibleRange(py,-120,H+120))continue;ctx.save();ctx.translate(px,py);ctx.fillStyle='rgba(10,34,42,.18)';ctx.beginPath();ctx.ellipse(0,6,118,56,-.10,0,TAU);ctx.fill();const g=ctx.createRadialGradient(-12,-16,12,0,0,118);g.addColorStop(0,'rgba(178,241,240,.58)');g.addColorStop(.28,'rgba(88,176,196,.56)');g.addColorStop(.68,'rgba(32,102,131,.62)');g.addColorStop(1,'rgba(16,58,90,.78)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,102,46,-.10,0,TAU);ctx.fill();ctx.strokeStyle='rgba(228,251,246,.50)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-1,96,40,-.10,0,TAU);ctx.stroke();for(let j=0;j<4;j++){const rr=26+((t*.30+j*.22)%1)*62;ctx.globalAlpha=.18*(1-((t*.30+j*.22)%1));ctx.strokeStyle=j%2?'#bdf7f2':'#77cde0';ctx.lineWidth=2.2-j*.25;ctx.beginPath();ctx.ellipse(Math.sin(j*2.1+t)*4,0,rr,rr*.42,-.10,0,TAU);ctx.stroke();}ctx.globalAlpha=1;ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.2;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(-58+j*18,-7+j*5);ctx.quadraticCurveTo(-18+j*14,-15+j*5,22+j*15,-8+j*6);ctx.stroke();}ctx.restore();}ctx.restore();}
const oldFx=drawFx;drawFx=function(){const r=oldFx.apply(this,arguments);if(!P||inside())return r;for(const e of ent||[]){if(!e||e.dead||!((e.k==='n319_triton'&&e.t==='npc')||e.k==='n319_triton_enemy'))continue;const px=e.x-cam.x,py=e.y-cam.y;if(px<-120||px>W+120||py<-120||py>H+120)continue;paintWaterspout(x,px+(P.x<e.x?-1:1)*36,py-8,Math.floor(e.x+e.y));}return r;};
window.newen319={paintWater:()=>{if(P&&!inside()){drawSeaBand(x);drawRivers(x);drawLakes(x);}},habitat,land,footprint,closest,available,site,findLand,valid,sanitize,aquatic,inside,version:'317.7-beta'};
})();

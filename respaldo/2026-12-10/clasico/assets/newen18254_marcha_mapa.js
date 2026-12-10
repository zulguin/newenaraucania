/* 18.255 · La Marca del Pacto: caravan detail and a fictional maritime trade quarter. */
(function(root){
'use strict';
if(root.Newen18254MarchaMap||!root.Newen18213Europe)return;
const E=root.Newen18213Europe, WORLD=5, EUROPE=4, BW=5600,BH=3200,BIO=7,key='newen18254MarchaTravel';
const entry={x:2320,y:1480,name:'Camino oriental del Lirio'};
const points={
 gate:{x:640,y:1650,name:'Puerta del Pacto'},
 camp:{x:1370,y:1540,name:'Campamento de Caravanas'},
 field:{x:2650,y:1560,name:'Lomas Disputadas'},
 envoy:{x:4480,y:1650,name:'Puerto de los Enviados'},
 dungeon1:{x:2450,y:860,name:'Aljibe de la Media Luna'},
 dungeon2:{x:3760,y:2380,name:'Ciudadela del Viento'}
};
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const cursor=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const surface=()=>gw===WORLD&&!root.newen227Dungeon;
const signed=()=>!!(P&&P.lvl>=40&&E.faction(P)&&root.Newen18218Story?.progress?.()?.finished);
const ready=()=>!!(P&&!room&&!root.__newenTutorialPractice&&state==='play'&&ov.hidden&&!newenMenuPaused());
const close=(p,r=128)=>P&&cursor(P,p)<r;
const shore=b=>4830+110*Math.sin(b*.0038)+42*Math.sin(b*.008+1.8);
const safePosition=(q,base)=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)?{x:Math.max(30,Math.min(shore(q.y)-25,q.x)),y:Math.max(40,Math.min(BH-38,q.y))}:{x:base.x,y:base.y};
const paths=[
 [[640,1650],[930,1600],[1370,1540],[1780,1650],[2140,1730],[2650,1560],[3060,1430],[3620,1480],[4050,1605],[4480,1650],[4845,1695]],
 [[1780,1650],[2000,1320],[2170,1050],[2450,860]],
 [[2650,1560],[2950,1880],[3270,2140],[3530,2260],[3760,2380]],
 [[4050,1605],[4020,1970],[3900,2220],[3760,2380]]
];
const R=(n)=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const makeRoad=list=>{const p=new Path2D();p.moveTo(...list[0]);for(let j=1;j<list.length-1;j++){const a=list[j],b=list[j+1];p.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);}p.lineTo(...list.at(-1));return p;};
const roads=paths.map(makeRoad);
const segment=(X,Y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((X-a[0])*u+(Y-a[1])*v)/(u*u+v*v)));return Math.hypot(X-a[0]-t*u,Y-a[1]-t*v);};
const nearRoad=(X,Y,n)=>paths.some(a=>a.some((b,j)=>j&&segment(X,Y,a[j-1],b)<n));
const atlas=new Image();
atlas.decoding='async';
atlas.src='assets/europa18217_naturaleza.webp?v=18217';
const highlights=[
 [1040,1070,430,240,'#263e3c77'],[1190,2110,370,265,'#3a4a3566'],[2080,515,740,295,'#37414d99'],
 [2850,800,440,260,'#263d41aa'],[2640,1560,490,275,'#af85554c'],[3110,1960,450,210,'#614c496a'],
 [3500,2580,630,295,'#4940529b'],[4480,1650,445,251,'#b7a47465'],[4000,850,630,367,'#283f4066'],
 [550,1600,350,245,'#98aa7055'],[1500,1630,470,270,'#a9986255']
];
const scenery=[];const put=(type,x,y,s=1,i=0)=>scenery.push({t:'n18254Prop',type,x,y,s,i});
for(const [dx,dy,sz,team] of [[-110,-110,1,0],[10,-123,.86,1],[126,-100,.88,1],[-110,112,.8,1],[144,93,1,0]])put('tent',1370+dx,1540+dy,sz,team);
put('fire',1345,1577,1);put('cart',1500,1592,1);put('cart',1263,1581,.92);
for(const [u,v,sz,i] of [[-127,-83,.68,0],[-94,-70,.56,3],[122,-73,.59,2],[145,-60,.64,2],[-93,114,.61,3],[131,116,.61,2],[158,104,.72,3]])put(i===3?'goods':'cargo',1370+u,1540+v,sz,i);
for(const [u,v,s,i] of [[-182,-83,165,0],[0,-91,252,1],[212,-83,174,2],[-179,116,147,2],[183,127,181,0]])put('tradeHall',4480+u,1650+v,s,i);
for(const [u,v] of [[-118,45],[118,45],[-111,-35],[112,-36],[264,29],[325,61]])put('lantern',4480+u,1650+v,1);
for(const [u,v] of [[-184,138],[-148,-58],[190,53],[232,134],[294,51]])put('tradeJars',4480+u,1650+v,1);
put('tradeGate',4308,1643,1);
put('garden',4542,1579,.83);put('garden',4390,1737,1);put('tradeJars',4408,1555,.75);
for(const [u,v] of [[-97,-38],[151,57],[-160,46]])put('caravanFlag',1370+u,1540+v,1);
for(const [u,v] of [[-68,101],[151,127],[-132,-66],[84,-63]])put('caravanRug',1370+u,1540+v,1);
put('caravanAwning',1264,1634,1);put('caravanAwning',1471,1453,.92);
for(const [u,v] of [[-82,81],[49,78],[155,54],[220,18]])put('cargo',4480+u,1650+v,1);
put('gate',640,1650,1);put('door',2450,860,1,0);put('door',3760,2380,1,1);
for(const [X,Y] of [[890,1595],[1700,1630],[2040,1614],[2760,1480],[3675,1524],[4250,1608],[2170,1040],[3545,2245]])put('sign',X,Y-33,.9);
const rnd=R(18254057);
for(let i=0;i<540;i++){
 const X=180+rnd()*4640,Y=150+rnd()*2850;
 if(X>shore(Y)-95||nearRoad(X,Y,85)||Object.values(points).some(p=>cursor(p,{x:X,y:Y})<(p===points.envoy?315:p===points.camp?242:153)))continue;
 const choice=rnd(),type=choice<.46?'tree':choice<.74?'stone':'shrub';
 if(scenery.some(p=>p.t==='n18254Prop'&&p.type===type&&Math.abs(X-p.x)<48&&Math.abs(Y-p.y)<37))continue;
 put(type,X,Y,.65+rnd()*.7,Math.floor(rnd()*4));
}
WN[WORLD]='La Marca del Pacto';WREQ[WORLD]=40;WCOL[WORLD]='#90a78e';WSUB[WORLD]='Nivel 40+ · Caravanas, escarpes y enviados';
ZONES[BIO]={n:'La Marca del Pacto',bg:'#384a47',g:'#52694d',pc:['#73815e','#50664d','#61725d','#828468'],tf:'#698267',a1:'#2d4942',a2:'#576a4c',r1:'#7c7568',r2:'#908b7c'};
const biome0=newen1850TerrainBiome;newen1850TerrainBiome=function(a,b,w=gw){return w===WORLD?BIO:biome0.apply(this,arguments);};
const area0=newenCombatAreaAt;newenCombatAreaAt=function(){return gw===WORLD?null:area0.apply(this,arguments);};
const horde0=newenHordeStep;newenHordeStep=function(){return gw===WORLD?null:horde0.apply(this,arguments);};
const gen0=gen;gen=function(){
 if(gw!==WORLD)return gen0.apply(this,arguments);
 newen313WorldSize(WORLD);zone=BIO;ent=scenery.map(p=>({...p}));
};
function camSync(){
 cam.x=clamp(P.x-W/2,0,Math.max(0,WW-W));cam.y=clamp(P.y-H/2,0,Math.max(0,WH-H));
}
function runReset(){
 drops=[];stock=[];pet=null;projectiles=[];zaps=[];fxs=[];fl=[];terrainFx=null;towerShots.length=enemyShots.length=0;sp=0;auto=false;
}
function arrive(){
 if(!ready()||!E.surface()||E.excursion()||!close(entry))return false;
 if(!signed()){say('Se abre tras firmar el Pacto de Europa, a partir de nivel 40.','#ffcf9b');return false;}
 const q=P[key]||(P[key]={});q.back={x:P.x,y:P.y};
 rememberWorld();gw=WORLD;P.wd=WORLD;temporalProgress().visited[WORLD]=true;
 runReset();gen();
 if(!worldBases[WORLD]?.camp)P.camp={x:points.gate.x+42,y:points.gate.y+40,lvl:1};
 else restoreWorld();
 Object.assign(P,{...safePosition(q.place,{x:points.gate.x+35,y:points.gate.y+48}),fx:1,fy:0});
 camSync();newenW4Hud();save();say('La Marca del Pacto · Sigue la calzada hacia las caravanas.','#ffe5bb');return true;
}
function leave(){
 if(!ready()||!surface()||!close(points.gate,155))return false;
 const q=P[key]||(P[key]={});q.place={x:points.gate.x+35,y:points.gate.y+48};
 rememberWorld();gw=EUROPE;P.wd=EUROPE;runReset();gen();restoreWorld();
 const t=q.back;
 Object.assign(P,{x:Number.isFinite(t?.x)?t.x:entry.x,y:Number.isFinite(t?.y)?t.y:entry.y,fx:-1,fy:0});
 camSync();newenW4Hud();save();say('Regresaste a Europa, al Camino oriental del Lirio.','#ffe7bf');return true;
}
const go0=worldGo;worldGo=function(to){
 if(Number(to)===WORLD)return arrive();
 if(gw===WORLD){if(Number(to)===EUROPE)return leave();return false;}
 return go0.apply(this,arguments);
};
const save0=save;save=function(){
 if(surface()&&P&&P[key])P[key].place=safePosition(P,points.gate);
 return save0.apply(this,arguments);
};
const load0=loadGame;loadGame=function(){
 const snapshot=getSave()?.P;
 const persisted=snapshot?.wd===WORLD?snapshot[key]?.place:null;
 const r=load0.apply(this,arguments);
 if(gw===WORLD&&P&&state==='play'){
  if(!signed()){
   const q=P[key]?.back;gw=EUROPE;P.wd=EUROPE;gen();restoreWorld();P.x=q?.x||entry.x;P.y=q?.y||entry.y;
  }else {const p=safePosition(persisted||P[key]?.place,points.gate);Object.assign(P,p);(P[key]||(P[key]={})).place=p;}
  camSync();newenW4Hud();save();
 }
 return r;
};
const css=document.createElement('style');
css.textContent=`#newenMarchaTravel{position:fixed;z-index:54;left:50%;transform:translateX(-50%);bottom:max(249px,31dvh);max-width:85vw;min-height:44px;padding:7px 13px;border:1px solid #d4bb88;border-radius:9px;background:#293b3d;color:#fff0bc;font:700 13px system-ui;touch-action:manipulation}#newenMarchaTravel[hidden]{display:none!important}#newenMarchaTravel:disabled{color:#e1cdb1;opacity:.86}@media(max-height:490px){#newenMarchaTravel{bottom:113px}}`;
document.head.append(css);
const travel=document.createElement('button');travel.id='newenMarchaTravel';travel.type='button';travel.hidden=true;document.body.append(travel);
travel.addEventListener('click',()=>surface()?leave():arrive());
const update0=update;update=function(){
 const r=update0.apply(this,arguments);
 if(surface()&&P&&state==='play'&&P.x>shore(P.y)-24){P.x=shore(P.y)-24;camSync();}
 const abroad=surface()&&close(points.gate,155), home=E.surface()&&!E.excursion()&&E.faction(P)&&close(entry);
 const show=!!((abroad||home)&&ready());travel.hidden=!show;
 if(show){travel.disabled=home&&!signed();const s=abroad?'Volver a Europa':travel.disabled?'La Marca · Nv 40 y Pacto firmado':'Entrar a La Marca del Pacto';if(travel.textContent!==s)travel.textContent=s;}
 return r;
};
const tile=document.createElement('canvas');tile.width=tile.height=384;
(function(){
 const c=tile.getContext('2d'),r=R(44354);
 c.fillStyle='#607250';c.fillRect(0,0,384,384);
 for(let i=0;i<78;i++){
  const px=r()*384,py=r()*384,s=7+r()*40;
  for(const u of [-384,0,384])for(const v of [-384,0,384])if(px+u>-s&&px+u<384+s&&py+v>-s&&py+v<384+s){
   const g=c.createRadialGradient(px+u,py+v,1,px+u,py+v,s);g.addColorStop(0,['#8d92625a','#9c8d5e53','#364e485b','#46533f76'][i%4]);g.addColorStop(1,'#4e654200');c.fillStyle=g;c.fillRect(px+u-s,py+v-s,s*2,s*2);
  }
 }
 for(let i=0;i<6500;i++){
  c.fillStyle=['#c2b07d31','#2e413e47','#abb07729','#72805a7a'][i%4];c.fillRect(r()*384,r()*384,.8+r()*2,.6+r()*1.5);
 }
})();
const coast=new Path2D();coast.moveTo(shore(0),0);
for(let Y=0;Y<=BH;Y+=16)coast.lineTo(shore(Y),Y);
coast.lineTo(BW,BH);coast.lineTo(BW,0);coast.closePath();
function oval(c,X,Y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(X,Y,rx,ry,0,0,Math.PI*2);c.fill();}
function polygon(c,color,coords,edge){c.fillStyle=color;c.beginPath();coords.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke();}}
function paint(c){
 if(!surface())return false;
 const ax=cam.x-W*.36,ay=cam.y-H*.34,bx=cam.x+W*1.36,by=cam.y+H*1.34;
 c.save();c.translate(-cam.x,-cam.y);
 c.fillStyle=c.createPattern(tile,'repeat')||'#607250';c.fillRect(ax,ay,bx-ax,by-ay);
 for(const [X,Y,U,V,col] of highlights){
  if(X+U<ax||X-U>bx||Y+V<ay||Y-V>by)continue;
  c.save();c.translate(X,Y);c.scale(1,V/U);
  const g=c.createRadialGradient(0,0,0,0,0,U);g.addColorStop(0,col);g.addColorStop(1,'#46804500');c.fillStyle=g;c.fillRect(-U,-U,U*2,U*2);c.restore();
 }
 // Eroded shoulders give the shale ridges depth without blocking travel off-road.
 for(const [X,Y,rt] of [[2070,500,31],[2730,705,41],[3540,2570,47],[3970,2750,43]]){
  if(Math.abs(X-P.x)>W*1.4||Math.abs(Y-P.y)>H*1.4)continue;
  for(let j=0;j<12;j++){const px=X+j*rt-200,py=Y+Math.sin(j*.63)*50;
   polygon(c,'#4c554a',[[px-26,py],[px-13,py-39],[px+11,py-43],[px+31,py-10],[px+30,py+7]]);
   polygon(c,'#706d5e',[[px-26,py],[px-13,py-39],[px+11,py-43],[px+2,py-13]]);
  }
 }
 c.lineJoin=c.lineCap='round';
 for(const r of roads){c.lineWidth=66;c.strokeStyle='#4b5241';c.stroke(r);c.lineWidth=58;c.strokeStyle='#847d5d';c.stroke(r);if(root.Newen18275Depth)root.Newen18275Depth.road(c,r,48,'shale','#a6936b');else{c.lineWidth=48;c.strokeStyle='#a6936b';c.stroke(r);}c.setLineDash([2,7,1,12]);c.lineWidth=42;c.strokeStyle='#c9b78942';c.stroke(r);c.setLineDash([]);}
 for(const id of ['camp','envoy']){
  const p=points[id];if(p.x+250<ax||p.x-250>bx||p.y+160<ay||p.y-160>by)continue;oval(c,p.x,p.y+9,id==='envoy'?229:186,id==='envoy'?132:91,'#b1a07995');
  oval(c,p.x,p.y+8,id==='envoy'?177:133,id==='envoy'?105:68,'#c3b28c36');
  c.save();c.beginPath();c.ellipse(p.x,p.y+7,id==='envoy'?222:181,id==='envoy'?126:88,0,0,Math.PI*2);c.clip();
  if(id==='envoy'){
   const stone=c.createLinearGradient(p.x-140,p.y-100,p.x+180,p.y+120);stone.addColorStop(0,'#aea183a6');stone.addColorStop(.54,'#b6ab8eee');stone.addColorStop(1,'#877d68b0');
   c.fillStyle=stone;c.fillRect(p.x-230,p.y-130,460,265);
   for(let v=-130;v<137;v+=11){for(let u=-230;u<230;u+=19){const U=u+(v%22?-9:0),V=v;
    c.fillStyle=['#ded1ad31','#8b80672a','#50493526'][Math.abs(u+v)%3];c.fillRect(p.x+U,p.y+V,18,10);
    c.fillStyle='#ece1bd39';c.fillRect(p.x+U+2,p.y+V+1,13,1);
   }}
   oval(c,p.x,p.y+4,30,20,'#dac9a854');c.strokeStyle='#5d685d70';c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y+4,30,20,0,0,Math.PI*2);c.stroke();
  }else{
   for(let j=0;j<140;j++){const u=Math.cos(j*2.39996)*(11+(j*87)%174),v=Math.sin(j*2.39996)*(13+(j*33)%75);c.fillStyle=j%3?'#8a755237':'#dec19374';c.fillRect(p.x+u,p.y+v,1+j%4,1+j%2);}
   for(const v of [-16,16]){c.strokeStyle='#74664a3c';c.lineWidth=2;c.beginPath();c.moveTo(p.x-166,p.y+v);c.quadraticCurveTo(p.x-24,p.y-2+v,p.x+171,p.y+v+12);c.stroke();}
  }c.restore();
 }
 if(bx>=shore(P.y)-380){
  const sea=c.createLinearGradient(4620,0,BW,0);sea.addColorStop(0,'#719991');sea.addColorStop(.3,'#3f6976');sea.addColorStop(1,'#203e56');c.fillStyle=sea;c.fill(coast);
  const t=performance.now()*.001;
  const line=(edge,style,w)=>{c.beginPath();for(let Y=Math.max(0,Math.floor(ay/12)*12);Y<=Math.min(BH,by+12);Y+=12){
    const X=shore(Y)+edge+3*Math.sin(Y*.024+t*1.5);if(Y===Math.max(0,Math.floor(ay/12)*12))c.moveTo(X,Y);else c.lineTo(X,Y);
   }c.strokeStyle=style;c.lineWidth=w;c.stroke();};
  line(-7,'#bcb4899c',20);line(9,'#cce9d197',2);line(38,'#9dd6cb56',2);
  for(let j=0;j<55;j++){const Y=j*59+15;if(Y<ay||Y>by)continue;const X=shore(Y)+42+(j*113%620);c.strokeStyle='#a0dcd231';c.lineWidth=1;c.beginPath();c.moveTo(X,Y);c.lineTo(X+23+8*Math.sin(t+j),Y-1);c.stroke();}
  const deck=(X,Y,L,D)=>{
   oval(c,X+L*.5,Y+D*.64,L*.52,D*.95,'#193b4652');
   c.fillStyle='#483a2f';c.fillRect(X,Y,L,D+10);const g=c.createLinearGradient(0,Y,0,Y+D);g.addColorStop(0,'#ab8961');g.addColorStop(.42,'#8c6c49');g.addColorStop(1,'#6e5139');c.fillStyle=g;c.fillRect(X,Y,L,D);
   for(let a=X+3;a<X+L;a+=10){c.fillStyle='#5b4836';c.fillRect(a,Y,1,D);c.fillStyle='#c9a47955';c.fillRect(a+2,Y+2,2,D-5);}
   for(let a=X+13;a<X+L;a+=48)for(const y of [Y-4,Y+D-3]){
    c.fillStyle='#594936';c.fillRect(a-3,y-6,7,14);c.fillStyle='#aa8b65';c.fillRect(a-3,y-6,6,3);
   }
  };
  deck(4720,1673,288,40);deck(4842,1618,89,30);deck(4900,1725,91,25);
  const boat=(X,Y,sc)=>{
   const bob=Math.sin(t*1.7+Y)*1.3;c.save();c.translate(X,Y+bob);c.scale(sc,sc);
   oval(c,26,4,81,18,'#203c4b83');
   const hull=c.createLinearGradient(0,-20,0,17);hull.addColorStop(0,'#a96c4d');hull.addColorStop(.42,'#773f38');hull.addColorStop(1,'#402e2d');
   c.beginPath();c.moveTo(-69,-6);c.quadraticCurveTo(-52,14,22,16);c.quadraticCurveTo(78,12,102,-9);c.lineTo(75,-3);c.lineTo(-62,-11);c.closePath();c.fillStyle=hull;c.fill();c.strokeStyle='#332f27';c.lineWidth=3;c.stroke();
   c.beginPath();c.moveTo(-66,-6);c.quadraticCurveTo(12,10,95,-6);c.strokeStyle='#d39c73';c.lineWidth=2;c.stroke();
   for(const [u,h,col] of [[-23,104,'#963f39'],[29,133,'#b15545'],[56,91,'#ac7951']]){
    c.strokeStyle='#504333';c.lineWidth=3;c.beginPath();c.moveTo(u,0);c.lineTo(u-8,-h);c.stroke();
    const l=u-7,r=u+42,top=-h+4;
    const g=c.createLinearGradient(l,top,r,top+58);g.addColorStop(0,col);g.addColorStop(.54,'#c08063');g.addColorStop(1,col);
    c.beginPath();c.moveTo(l,top);c.quadraticCurveTo(l+21,top-7,l+37,top+7);c.quadraticCurveTo(r+2,top+35,r+4,top+58);c.quadraticCurveTo(l+14,top+50,l+6,top+61);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#633d31';c.lineWidth=1.2;c.stroke();
    for(let j=1;j<5;j++){const v=top+j*11;c.beginPath();c.moveTo(l+j,v+1);c.quadraticCurveTo(l+20,v-4,l+37+j,v+3);c.strokeStyle='#73503da9';c.stroke();}
   }c.restore();
  };
  boat(5070,1657,1);boat(5030,1782,.57);
 }
 c.restore();return true;
}
function label(c,text,X,Y,color='#faead0'){
 c.font='bold 13px system-ui';c.textAlign='center';c.strokeStyle='#1c2a26';c.lineWidth=4;c.strokeText(text,X,Y);c.fillStyle=color;c.fillText(text,X,Y);
}
function art(c,a){
 const px=a.x-cam.x,py=a.y-cam.y;
 if(px<-285||px>W+285||py<-180||py>H+285)return;
 c.save();root.Newen18123HD?.upright?.(c,px);c.translate(px,py);
 c.scale(a.type==='tradeHall'?1:a.s,a.type==='tradeHall'?1:a.s);
 const rect=(col,u,v,w,h)=>{c.fillStyle=col;c.fillRect(u,v,w,h);};
 if(a.type==='tree'||a.type==='shrub'||a.type==='stone'){
  const size=a.type==='tree'?147:a.type==='stone'?74:66;
  if(!root.Newen18275Depth?.contact(c,0,2,size,size))oval(c,4,2,size*.29,size*.08,'#24382b6a');
  if(atlas.naturalWidth===960){const k=a.type==='tree'?(a.i%2):a.type==='stone'?4:5;
   c.drawImage(atlas,(k%3)*320,Math.floor(k/3)*320,320,320,-size/2,-size*.85,size,size);
  }else if(a.type==='tree'){
   rect('#4a3d2d',-4,-65,8,68);
   for(let j=0;j<3;j++)polygon(c,j===2?'#386453':'#345747',[[0,-105+j*25],[-28-j*4,-62+j*24],[29+j*4,-62+j*24]]);
  }else if(a.type==='stone')polygon(c,'#80796d',[[-21,1],[-23,-10],[-7,-24],[12,-21],[20,0]],'#51594c');
  else{oval(c,-9,-2,12,9,'#526d40');oval(c,7,-2,12,11,'#718752');}
 }else if(a.type==='tent'){
  if(!root.Newen18275Depth?.contact(c,0,2,116,105,'warm'))oval(c,0,2,57,16,'#29393489');
  const roof=c.createLinearGradient(-15,-62,28,-6), front=c.createLinearGradient(-21,-43,-16,6);
  roof.addColorStop(0,a.i?'#cfa47c':'#e7d2a4');roof.addColorStop(.5,a.i?'#ac8062':'#cbb385');roof.addColorStop(1,a.i?'#6e5146':'#857254');
  front.addColorStop(0,a.i?'#a37f66':'#bca87a');front.addColorStop(1,a.i?'#655145':'#716144');
  polygon(c,roof,[[-47,4],[-24,-40],[25,-58],[51,-12],[30,7]],'#413a2f');
  polygon(c,front,[[-47,4],[-24,-40],[11,5]],'#645640');
  for(let j=0;j<6;j++){
   const t=(j+1)/7,X=-23+48*t,Y=-40-17*t;
   c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+4,Y+18,X+27-t*4,Y+44);c.strokeStyle=j%2?'#e9d2a93a':'#352b244d';c.lineWidth=.9;c.stroke();
  }
  c.beginPath();c.moveTo(-24,-40);c.lineTo(25,-58);c.strokeStyle='#f7dcabbb';c.lineWidth=1.1;c.setLineDash([2,3]);c.stroke();c.setLineDash([]);
  polygon(c,'#3e362b',[[-32,4],[-24,-26],[-8,5]],'#9d825c');
  polygon(c,a.i?'#966b49':'#b9a371',[[-30,4],[-24,-29],[-15,-12],[-17,1]],'#735942');
  c.strokeStyle='#c3b48d';c.lineWidth=1;for(const [X,Y,U,V] of [[-24,-41,-58,8],[25,-58,60,-10],[42,-25,53,10]]){
   c.beginPath();c.moveTo(X,Y);c.lineTo(U,V);c.stroke();rect('#4a4536',U-1,V-3,3,5);
  }
  rect('#a17c4d',-25,-44,3,49);rect('#d2ae75',-24,-44,1,10);
 }else if(a.type==='fire'){
  oval(c,0,0,18,7,'#494941');oval(c,0,0,40,18,'#ffcf5a29');rect('#624638',-8,-1,17,4);
  const t=Math.sin(performance.now()*.018)*4;
  polygon(c,'#f29f53',[[-10,0],[-6,-10],[-2,-19+t],[2,-7],[8,-13],[10,0]]);
  polygon(c,'#ffde79',[[-6,0],[0,-11-t*.4],[5,0]]);
 }else if(a.type==='goods'){
  oval(c,0,3,22,7,'#283b2a60');
  for(const [u,v] of [[-10,1],[3,-4],[11,1]]){oval(c,u,v-8,10,10,'#8b7047');oval(c,u-2,v-10,7,6,'#b09664');rect('#d4bc86',u-4,v-17,7,2);rect('#6c583e',u-7,v-10,14,1);}
 }else if(a.type==='cart'||a.type==='cargo'){
  const wide=a.type==='cart'?36:19;
  oval(c,0,2,wide+2,8,'#2b39305e');rect('#463d2e',-wide/2-2,-23,wide+6,25);rect('#88664c',-wide/2,-22,wide,20);
  for(let j=0;j<3;j++)rect('#b19367',-wide/2,-21+j*6,wide,2);
  if(a.type==='cart')for(const q of [-13,14]){oval(c,q,-1,8,8,'#3c362b');oval(c,q,-1,4,4,'#b18d69');}
 }else if(a.type==='tradeHall'){
  const z=a.s/180;c.scale(z,z);
  oval(c,3,3,83,18,'#23332c88');
  polygon(c,'#9d9580',[[-71,6],[70,6],[65,-5],[-64,-5]],'#625f4e');
  polygon(c,'#c3b79b',[[-63,-2],[63,-2],[58,-11],[-58,-11]],'#7c725d');
  const wall=c.createLinearGradient(-60,-69,70,6);wall.addColorStop(0,'#d7b391');wall.addColorStop(.55,'#a28a6d');wall.addColorStop(1,'#675d4c');
  polygon(c,wall,[[-56,-61],[45,-61],[60,-70],[60,-14],[45,-6],[-56,-6]],'#594737');
  for(const u of [-53,-25,24,46]){
   rect('#6d3e31',u,-62,5,56);rect('#b77856',u,-60,1,51);rect('#c8a77c',u-1,-10,7,4);
  }
  rect('#51463a',-14,-49,32,42);rect('#433d32',-10,-45,24,37);rect('#876549',1,-44,2,35);
  for(const u of [-45,30]){rect('#534637',u,-45,15,21);rect('#dbae75',u+2,-43,11,17);for(let j=0;j<4;j++){rect('#72523f',u+2+j*3,-42,1,15);rect('#72523f',u+2,-42+j*4,11,1);}}
  for(let j=0;j<7;j++)rect(j%2?'#8e5b43':'#624736',-54+16*j,-65,12,j%2?8:11);
  const roof=(cy,w)=>{
   const X=w*.5, col=a.i===2?'#3b6370':a.i===0?'#45584d':'#3a5c56';
   const g=c.createLinearGradient(0,cy-33,0,cy+8);g.addColorStop(0,'#a0a286');g.addColorStop(.27,col);g.addColorStop(.83,'#2e4240');g.addColorStop(1,'#29312b');
   c.beginPath();c.moveTo(-X,cy+2);c.quadraticCurveTo(-X*.65,cy+1,-X*.38,cy-23);c.lineTo(X*.29,cy-29);c.quadraticCurveTo(X*.74,cy-5,X,cy-9);c.quadraticCurveTo(X*.89,cy+2,X*.75,cy+4);c.quadraticCurveTo(0,cy+13,-X*.82,cy+10);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#343b31';c.lineWidth=2;c.stroke();
   for(let j=0;j<15;j++){const u=(j-7)*X/8.1;c.beginPath();c.moveTo(u*.52,cy-26+Math.abs(u)*.031);c.quadraticCurveTo(u*.74,cy-5,u,cy+7-Math.max(u,0)*.07);c.strokeStyle=j%2?'#c2be8d37':'#192f2a7b';c.lineWidth=1;c.stroke();}
   c.beginPath();c.moveTo(-X-2,cy+1);c.quadraticCurveTo(-X*.96,cy+9,-X*.6,cy+10);c.quadraticCurveTo(X*.86,cy+14,X+2,cy-10);c.strokeStyle='#997f5d';c.lineWidth=2;c.stroke();
  };
  roof(-65,156);
  if(a.i===1){rect('#927155',-30,-100,57,25);for(const u of [-28,-10,8,25])rect('#794537',u,-99,4,24);roof(-98,97);}
  for(const u of [-42,42]){
   c.beginPath();c.moveTo(u,-62);c.lineTo(u,-50);c.strokeStyle='#5a3e31';c.lineWidth=1;c.stroke();oval(c,u,-46,4,7,'#c5684b');oval(c,u,-47,2,4,'#ffd493');
  }
 }else if(a.type==='tradeGate'){
  oval(c,0,0,58,7,'#25382575');
  for(const u of [-45,45]){rect('#ab8f70',u-8,-8,16,9);rect('#8b4939',u-4,-55,8,47);rect('#bc7958',u-3,-51,2,41);rect('#614734',u-5,-46,10,5);}
  rect('#765239',-50,-54,100,9);rect('#3f5149',-19,-55,38,11);rect('#b79861',-12,-52,24,2);
  c.beginPath();c.moveTo(-60,-54);c.quadraticCurveTo(-38,-52,-25,-67);c.lineTo(25,-67);c.quadraticCurveTo(38,-52,60,-54);c.quadraticCurveTo(50,-45,-51,-47);c.closePath();c.fillStyle='#486460';c.fill();c.strokeStyle='#9e815c';c.lineWidth=2;c.stroke();
 }else if(a.type==='lantern'){
  oval(c,0,1,10,4,'#2d393263');rect('#624b3a',-2,-45,4,45);rect('#987451',-2,-46,16,3);
  const t=Math.sin(T*.035+a.x)*1.5;
  oval(c,9+t,-35,5,7,'#b65543');oval(c,9+t,-35,2,4,'#ffc986');rect('#825344',8+t,-30,2,4);
 }else if(a.type==='garden'){
  oval(c,1,2,32,10,'#34493d71');oval(c,0,0,30,10,'#5b5f53');oval(c,0,-3,28,10,'#aaa58b');oval(c,0,-4,24,7,'#56634e');
  for(const [u,v,h] of [[-18,-3,14],[-10,-4,22],[-2,-4,25],[6,-5,19],[15,-3,15]]){
   c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u-1,v-h*.6,u+(u%3)*2,v-h);c.strokeStyle='#576b48';c.lineWidth=1.3;c.stroke();
   for(let j=0;j<3;j++){oval(c,u-3+(j%2)*6,v-h+j*5,4,1.3,j%2?'#90a577':'#698355');}
  }
 }else if(a.type==='tradeJars'){
  oval(c,0,2,20,6,'#29382c69');
  for(const [X,Y,S] of [[-10,-1,1],[2,2,.8],[12,1,.65]]){
   oval(c,X,Y-8,8*S,10*S,'#657d79');oval(c,X-1,Y-9,5*S,8*S,'#8caa9c');rect('#52716a',X-4*S,Y-19*S,8*S,4*S);oval(c,X,Y-19*S,4*S,1.5,'#344b43');
   c.beginPath();c.moveTo(X-6*S,Y-6*S);c.quadraticCurveTo(X,Y-2*S,X+6*S,Y-6*S);c.strokeStyle='#d3c49e';c.lineWidth=1;c.stroke();
  }
 }else if(a.type==='caravanRug'){
  polygon(c,'#66574577',[[-28,0],[18,0],[29,-8],[-13,-8]]);
  polygon(c,'#9b6752',[[-25,-1],[18,-1],[28,-9],[-12,-9]],'#635445');
  for(let u=-17;u<21;u+=5)rect(u%3?'#c09662':'#63716a',u,-5,3,1);
 }else if(a.type==='caravanFlag'){
  oval(c,0,1,7,4,'#2b382b71');rect('#554734',-1,-33,3,34);rect('#c7a270',-1,-33,1,30);
  const f=Math.sin(T*.055+a.x)*3;
  polygon(c,'#8d6652',[[1,-32],[19,-34+f],[15,-27],[21,-23+f],[1,-24]],'#6f634b');
 }else if(a.type==='caravanAwning'){
  oval(c,0,1,43,9,'#32382b80');
  for(const u of [-35,35]){rect('#5b4938',u,-48,3,49);rect('#bc9b6c',u,-47,1,44);}
  polygon(c,'#a68563',[[-39,-37],[-13,-53],[26,-53],[41,-37],[21,-29],[-24,-28]],'#64503e');
  for(let u=0;u<6;u++)polygon(c,u%2?'#a08764':'#698077',[[-38+13*u,-37],[-13+7*u,-52],[-6+7*u,-52],[-25+13*u,-37],[-21+12*u,-29],[-32+12*u,-29]]);
  polygon(c,'#443b30',[[-22,-13],[20,-13],[18,0],[-20,0]]);rect('#9c7c56',-22,-14,43,4);
 }else if(a.type==='gate'||a.type==='door'){
  const gate=a.type==='gate',big=gate?1.15:1,col=a.i?'#6e6572':'#8f826f',ledge=a.i?'#968397':'#b4a181';
  c.scale(big,big);oval(c,0,1,66,18,'#323b345e');
  c.beginPath();c.moveTo(-54,1);c.lineTo(-54,-44);c.ellipse(0,-44,54,52,0,Math.PI,0);c.lineTo(54,1);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#4f5046';c.lineWidth=4;c.stroke();
  c.beginPath();c.moveTo(-26,2);c.lineTo(-26,-42);c.ellipse(0,-42,26,31,0,Math.PI,0);c.lineTo(26,2);c.closePath();c.fillStyle=gate?'#526966':'#2b3338';c.fill();
  c.strokeStyle=ledge;c.lineWidth=6;c.stroke();for(let j=0;j<3;j++){rect(ledge,-52,-13-15*j,22,2);rect(ledge,31,-15-15*j,22,2);}
  for(const u of [-37,37]){rect('#534539',u-2,-39,5,11);polygon(c,'#ffbf62',[[u-4,-39],[u,-50+2*Math.sin(T*.11)],[u+4,-39]]);}
 }else if(a.type==='sign'){
  rect('#624f3b',-2,-28,4,31);polygon(c,'#8e704b',[[-13,-24],[8,-24],[16,-19],[8,-14],[-13,-14]],'#3f3b30');
 }
 c.restore();
}
const d0=drawEnt;drawEnt=function(e){if(e?.t==='n18254Prop'){if(surface())art(x,e);return;}return d0.apply(this,arguments);};
const fx0=drawFx;drawFx=function(){
 const r=fx0.apply(this,arguments);if(!P)return r;
 const refs=surface()?Object.values(points):E.surface()&&!E.excursion()?[entry]:[];
 x.save();for(const a of refs){if(!close(a,275))continue;if(a===points.dungeon1&&root.Newen18258Entrances?.ready('aljibe')||a===points.dungeon2&&root.Newen18258Entrances?.ready('ciudadela'))continue;const px=a.x-cam.x,py=a.y-cam.y;
  if(a===entry){art(x,{type:'sign',x:a.x,y:a.y,s:1.4});}
  const up=a===points.gate?111:a===points.dungeon1||a===points.dungeon2?104:27;
  label(x,a.name,px,py-up,a===points.field?'#ead099':'#e8e5bf');
 }x.restore();return r;
};
function map(c,w,h){
 if(!surface())return false;
 c.save();c.fillStyle='#465844';c.fillRect(0,0,w,h);c.fillStyle='#3e687b';c.fillRect(w*.865,0,w*.135,h);
 const sx=X=>X/BW*w,sy=Y=>Y/BH*h;
 c.strokeStyle='#a99873';c.lineWidth=1;for(const p of paths){c.beginPath();p.forEach(([X,Y],i)=>i?c.lineTo(sx(X),sy(Y)):c.moveTo(sx(X),sy(Y)));c.stroke();}
 for(const [k,p] of Object.entries(points)){c.fillStyle=k.startsWith('dungeon')?'#cfa3e0':k==='field'?'#e9b975':'#95e0b7';c.strokeStyle='#2f4038';
  c.beginPath();c.arc(sx(p.x),sy(p.y),3.6,0,Math.PI*2);c.fill();c.stroke();}
 c.restore();return true;
}
root.Newen18254MarchaMap={world:WORLD,points:()=>Object.fromEntries(Object.entries(points).map(([k,v])=>[k,{...v}])),entry:()=>({...entry}),surface,arrive,leave,paint,map};
})(window);

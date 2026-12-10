/* Newen 18.271: Castilla expansion merged into 18.220 Europe; flat world coordinates. */
(function(root){'use strict';
if(root.Newen18213Europe)return;
const id=4, WMAP=5600,HMAP=3200,biome=6;
const towns={
 english:{name:'Villa de la Corona',land:'Inglaterra',x:1050,y:800,col:'#7a4251',trim:'#e7b86d',ground:'#668259',style:0},
 spanish:{name:'Villa de Castilla',land:'España',x:1100,y:2200,col:'#a35e3e',trim:'#f2c275',ground:'#96865b',style:1},
 french:{name:'Villa del Lirio',land:'Francia',x:2260,y:1450,col:'#53698c',trim:'#d6bce0',ground:'#777f5c',style:2},
 dutch:{name:'Puerto del Molino',land:'Países Bajos',x:3450,y:820,col:'#965c45',trim:'#ffcf93',ground:'#789064',style:3},
 italian:{name:'Villa del Olivo',land:'Italia',x:4380,y:2190,col:'#587a56',trim:'#eee2ae',ground:'#888956',style:4}
};
const flags={english:'newen325Faction',spanish:'newen324Faction',french:'newen326Faction',dutch:'newen327Faction',italian:'newen328Faction'};
const sectors=Object.values(towns),templeSite={x:1660,y:1120},neutralSite={x:1485,y:1030},stairs=[{id:'rosa',x:2050,y:1750},{id:'campana',x:3610,y:1170}];
const anchors={rosa:{x:1960,y:1250},campana:{x:3000,y:2350}};
const seaGate={x:638,y:824},westGate={x:1175,y:1365};
const artVillage=new Image(),paving=new Image();artVillage.decoding=paving.decoding='async';artVillage.src='assets/europa18214_villas.webp?v=18214';
const artCastle=new Image();artCastle.decoding='async';artCastle.src='assets/europa18216_castillos.webp?v=18216';
const artNature=new Image();artNature.decoding='async';artNature.src='assets/europa18217_naturaleza.webp?v=18217';
const natureOK=()=>artNature.naturalWidth===960&&artNature.naturalHeight===640;
const castleOK=()=>artCastle.naturalWidth===1152&&artCastle.naturalHeight===768;paving.src='assets/world18124/paving_stone.webp?v=18124';
const atlasOK=()=>artVillage.naturalWidth===1280&&artVillage.naturalHeight===512;
let outing=null;
const faction=a=>a&&Object.keys(towns).find(k=>a[flags[k]]===k||a.faction===k||a.n27Faction===k||a.colonial===k)||null;
const spawn=k=>towns[k]?({...towns[k]}):null;
const outside=()=>gw===id&&!root.newen227Dungeon;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function nativeGate(){
 if(!P||gw!==0||faction(P)||root.newen227Dungeon)return null;
 const home=P.camp||NEWEN_TRIBES[P.tribe||P.k];
 if(!Number.isFinite(home?.x)||!Number.isFinite(home?.y))return null;
 return {x:Math.min(WW-60,home.x+104),y:Math.max(75,home.y+44)};
}
const nearGate=()=>outside()?(outing?neutralSite:faction(P)?seaGate:null):gw===3&&!root.newen227Dungeon&&faction(P)?westGate:nativeGate();
const randseed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const nearest=a=>sectors.reduce((best,z)=>dist(a,z)<dist(a,best)?z:best,sectors[0]);
const roadPoints=[
 [[638,824],[845,825],[1050,800],[1320,918],[1485,1030],[1660,1120],[1870,1265],[2260,1450]],
 [[1100,2200],[1560,2090],[1825,1930],[2050,1750],[2260,1450]],
 [[2260,1450],[2590,1300],[3050,1130],[3450,820],[3610,1170]],
 [[2260,1450],[2730,1630],[3210,2020],[3790,1950],[4380,2190]],
 [[3450,820],[3710,1080],[3910,1570],[4380,2190]]
];
const roadPath=list=>{const p=new Path2D();p.moveTo(...list[0]);for(let i=1;i<list.length-1;i++){const [a,b]=list[i],n=list[i+1];p.quadraticCurveTo(a,b,(a+n[0])/2,(b+n[1])/2);}p.lineTo(...list.at(-1));return p;};
const roads=roadPoints.map(roadPath);
const precinct=['Castillo de la Corona','Alcázar de Castilla','Castillo del Lirio','Fortaleza del Molino','Palacio del Olivo'];
const cityWays=t=>{
 const south=t.style===3?179:221;
 return [
  [[-406,1],[-189,1],[0,0],[186,1],[406,1]],
  [[-218,-159],[-218,-72],[-217,55],[-215,157],[-212,south+39]],
  [[218,-159],[218,-72],[217,55],[215,157],[212,south+39]],
  [[-383,south],[-173,south],[0,south],[173,south],[383,south]],
  [[0,-150],[0,-73],[0,3],[0,125],[0,south],[0,south+50]]
 ];
};
// Building widths and entrances are world units, not scaled from the NPC sprites.
const houses=[[-230,-193,205,1],[230,-193,203,1],[-348,-76,175,0],[348,-79,178,0],
 [-350,113,194,1],[352,116,192,1],[-112,285,170,0],[112,285,172,0],[-338,336,164,0],[338,337,163,0]];
const housing=[{0:[-241,-211],5:[366,116]},{1:[247,-202],2:[-359,-81],3:[348,-150],7:[125,290]},{2:[-367,-81],4:[-377,117],5:[367,83],8:[-376,360]},{3:[410,-99],5:[414,114],7:[58,309],9:[397,338]},{0:[-260,-180],2:[-362,-54],3:[375,-77],5:[375,112],6:[-125,290]}];
const castillaCoreWays=[
 [[-315,1],[-141,1],[0,0],[138,1],[312,1]],
 [[-162,-154],[-163,-78],[-156,44],[-154,139],[-151,215]],
 [[157,-154],[158,-69],[151,55],[150,137],[150,215]],
 [[-258,181],[-122,178],[0,181],[130,179],[260,179]],
 [[0,-155],[0,-72],[0,5],[0,120],[0,181]]
];
const castillaCore=[[-150,-145,128,1],[156,-145,135,1],[-235,-64,121,0],[225,-67,120,0],[-227,83,152,1],[224,79,146,1],[-83,108,107,0],[83,110,109,0],[-246,214,106,0],[-88,223,108,0],[90,222,117,0],[240,216,104,0]];
const castillaCoreOffsets=[{5:[234,64]},{3:[215,-82]},{2:[-240,-54],3:[230,-47],5:[239,64],6:[-113,88]},{6:[-73,138],7:[118,65],8:[-231,244],10:[55,252],11:[240,211]},{0:[-185,-145],2:[-245,-44]}];
const castillaHouses=[[-350,-170,152,1],[350,-170,151,1],[-350,-20,132,0],[350,-20,136,0],[-350,130,148,1],[350,130,145,1],[-345,276,133,0],[345,276,134,0],[-350,425,151,1],[350,425,151,1],[-350,545,124,0],[350,545,125,0],[-260,-276,130,0],[260,-276,130,0], [520,155,156,1],[650,155,145,0],[530,310,158,1],[665,305,145,1],[530,465,138,0],[665,465,158,1],[530,575,142,1],[665,575,137,0],[-205,725,150,1],[205,725,150,1],[-350,725,142,0],[350,725,145,0],[0,785,162,1],[540,730,153,1]];
const castillaWays=[ [ [-285,-290],[-285,-80],[-285,170],[-285,340],[-285,475] ],[[285,-290],[285,-80],[285,170],[285,340],[285,475]],[[-425,300],[-280,300],[-160,300],[0,300],[160,300],[280,300],[425,300]],[[-285,475],[0,475],[285,475]],[[0,181],[0,300],[0,475]],[[-285,-235],[-155,-235] ],[[155,-235],[285,-235]], [[-315,1],[-425,1]],[[312,1],[425,1]],[[0,475],[0,650]], [[-390,650],[0,650],[440,650],[680,650]],[[440,1],[440,170],[440,350],[440,475],[440,650]],[[440,235],[585,235],[735,235]],[[440,395],[585,395],[735,395]],[[440,550],[585,550],[735,550]],[[735,235],[735,395],[735,550],[735,650]] ];
const barrios355=[
  {houses:[[501,-145,139,0],[515,132,151,1],[482,296,155,0],[187,495,161,1],[-179,496,152,0]],roads:[[[406,1],[596,1]],[[593,1],[593,423],[0,423]],[[0,221],[0,423]]],decor:[[516,-47,'lantern'],[530,237,'bench'],[220,417,'stone']],pad:[355,274,567,594]},
  {houses:[[790,149,153,0],[842,456,152,1],[659,850,149,0],[299,868,154,1],[-166,856,157,0]],roads:[[[735,235],[784,235],[784,650],[440,650]],[[440,650],[440,811],[0,811]],[[598,650],[598,795],[737,795]]],decor:[[744,360,'lantern'],[335,705,'stone'],[508,774,'bench']],pad:[673,566,435,674]},
  {houses:[[-492,-132,143,0],[-536,123,152,1],[-502,303,153,0],[-180,493,151,0],[181,494,164,1]],roads:[[[-406,1],[-599,1]],[[-599,0],[-599,427],[0,427]],[[0,223],[0,427]]],decor:[[-538,37,'lantern'],[-436,382,'bench'],[-202,409,'stone']],pad:[-346,270,501,561]},
  {houses:[[-462,-180,137,0],[-524,134,149,1],[-486,310,157,0],[-175,481,141,0],[161,478,150,1]],roads:[[[-406,1],[-575,1]],[[-577,1],[-577,421],[0,421]],[[0,179],[0,421]]],decor:[[-528,46,'lantern'],[-200,385,'stone'],[143,391,'bench']],pad:[-308,268,504,559]},
  {houses:[[509,-144,149,0],[532,141,153,1],[491,318,145,0],[161,492,156,1],[-188,490,151,0]],roads:[[[406,1],[604,1]],[[602,1],[602,426],[0,426]],[[0,221],[0,426]]],decor:[[507,-43,'lantern'],[538,252,'bench'],[187,420,'stone']],pad:[350,268,501,570]}
 ];
 const buildCityHouses=t=>{if(t.style!==1)return [...houses.map((p,i)=>housing[t.style][i]?[...housing[t.style][i],p[2],p[3]]:p),...barrios355[t.style].houses];const core=castillaCore.map((p,i)=>castillaCoreOffsets[1][i]?[...castillaCoreOffsets[1][i],p[2],p[3]]:p);return [...core.map(([u,v,w,m])=>[u,v,Math.round(w*1.09),m]),...castillaHouses,...barrios355[t.style].houses];};
const cityHousingCache=new Map(sectors.map(t=>[t,buildCityHouses(t)]));
const cityHouses=t=>cityHousingCache.get(t)||[];
const marketPositions=t=>t.style===1?[[-104,143],[97,145],[-90,-42],[91,-42],[-205,340],[-115,340],[115,340],[205,340],[-205,423],[-115,423],[115,423],[205,423],[485,275],[600,275],[485,435],[600,435]]:[[-155,163],[150,162],[-124,-47],[121,-47]];

const gateways=sectors.map(t=>[-1,1].map(a=>roadPath([[t.x+a*(t.style===1?465:459),t.y+1],[t.x+a*(t.style===1?395:400),t.y+1],[t.x+a*(t.style===1?308:307),t.y+1]])));
const cityStreets=sectors.map(t=>{
 const main=new Path2D(),lanes=new Path2D();
 for(const [i,r] of (t.style===1?[...castillaCoreWays,...castillaWays]:cityWays(t)).entries()){
  (i===0?main:lanes).addPath(roadPath(r.map(([a,b])=>[t.x+a,t.y+b])));
 }
 for(const branch of gateways[t.style])main.addPath(branch);
 for(const lane of barrios355[t.style].roads)lane.forEach(([a,b],i)=>i?lanes.lineTo(t.x+a,t.y+b):lanes.moveTo(t.x+a,t.y+b));
 return {main,lanes};
});
const keepY=t=>t.style===4?-173:-112;
const cityBlocks=t=>[...cityHouses(t).map(([a,b,w])=>({x:t.x+a,y:t.y+b-11,rx:w*(t.style===1?.25:.252),ry:t.style===1?15:17})),{x:t.x,y:t.y+keepY(t)-21,rx:110,ry:39},{x:t.x,y:t.y+45,rx:16,ry:11},
 ...(t.style===1?marketPositions(t).map(([a,b])=>({x:t.x+a,y:t.y+b-7,rx:21,ry:10})):[]),
 ...(t.style===3?[{x:t.x+305,y:t.y-75,rx:15,ry:60},{x:t.x+305,y:t.y+93,rx:15,ry:50},{x:t.x+305,y:t.y+232,rx:15,ry:28}]:[])];
const blocked=sectors.flatMap(cityBlocks);
const solid=(a,b)=>blocked.some(z=>{
 const dx=Math.abs(a-z.x),dy=Math.abs(b-z.y),r=5;
 if(dx>=z.rx||dy>=z.ry)return false;
 return dx<=z.rx-r||dy<=z.ry-r||((dx-z.rx+r)**2+(dy-z.ry+r)**2<r*r);
});
const segmentDistance=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],f=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p.x-a[0]-dx*f,p.y-a[1]-dy*f);};
const nearRoad=(p,r=60)=>roadPoints.some(path=>path.some((b,i)=>i&&segmentDistance(p,path[i-1],b)<r));
// Decorative vegetation is generated independently of saved harvest nodes.
const campOrPassages=[templeSite,neutralSite,seaGate,...stairs];
const castillaUrban=p=>p.x>towns.spanish.x-448&&p.x<towns.spanish.x+775&&p.y>towns.spanish.y-345&&p.y<towns.spanish.y+850;
const clearFacade=p=>sectors.every(t=>cityHouses(t).every(([u,v,w])=>Math.abs(p.x-t.x-u)>w*.49+25||p.y<t.y+v-w*.87-20||p.y>t.y+v+25));
const safePlant=(p,r)=>!nearRoad(p,r)&&!solid(p.x,p.y)&&clearFacade(p)&&campOrPassages.every(q=>dist(p,q)>111)&&
 sectors.every(t=>t.style===1?!castillaUrban(p):(dist(p,t)>255||Math.abs(p.x-t.x)>272||p.y<t.y-228));
const treePlan=[
 [[-312,-196],[-202,-242],[173,-242],[312,-133],[-299,136],[147,267],[318,224]],
 [[-280,-192],[-193,-272],[156,-250],[296,-159],[-300,142],[190,274],[300,180]],
 [[-307,-132],[-245,-233],[225,-222],[305,-127],[-319,163],[218,299],[316,259]],
 [[-303,-152],[-172,-264],[176,-266],[214,-208],[-293,148],[-145,288],[389,243]],
 [[-303,-155],[-220,-258],[225,-248],[298,-166],[-300,195],[166,276],[320,196]]
];
const planted=[];
function plant(x,y,k,w,t,buffer){
 const p={x,y};
 if(!safePlant(p,buffer)||planted.some(q=>dist(p,q)<(k>3?40:81)))return;
 planted.push({t:'europeNature',x,y,k,w,town:t,phase:(x*.17+y*.13)%6.283});
}
for(const t of sectors){
 const R=randseed(182172+t.style*143);
 treePlan[t.style].forEach(([u,v],i)=>{
  const k=[[0,1,0],[3,2,3],[0,1,2],[1,0,1],[2,3,3]][t.style][i%3];
  plant(t.x+u,t.y+v,k,108+R()*54,t,86);
 });
 for(let i=0;i<22;i++){
  const a=i*2.399963,b=290+R()*116;
  plant(t.x+Math.cos(a)*b,t.y+Math.sin(a)*b*.77,4+(i%4===0?1:0),42+R()*29,t,55);
 }
}
const wayGrove=randseed(182170);
for(const list of roadPoints)for(let i=1;i<list.length;i++){
 const [ax,ay]=list[i-1],[bx,by]=list[i],u=bx-ax,v=by-ay,L=Math.hypot(u,v);
 if(L<150)continue;
 for(let j=95;j<L-55;j+=141+wayGrove()*50)for(const side of [-1,1]){
  const z=87+wayGrove()*82,k=wayGrove()<.51?Math.floor(wayGrove()*4):4+(wayGrove()<.33?1:0);
  const px=ax+u*j/L-v*side*z/L,py=ay+v*j/L+u*side*z/L;
  if(px>735&&sectors.every(t=>Math.abs(t.x-px)>326||Math.abs(t.y-py)>256))plant(px,py,k,k>3?37+wayGrove()*19:90+wayGrove()*45,null,k>3?47:81);
 }
}
const farmHints=[
 [703,1112,254,110,-.11,1],[925,518,236,111,.03,0],[1260,518,264,104,-.12,0],
 [812,2530,236,106,.16,1],[1335,2500,259,115,-.17,1],[1710,2278,252,100,-.17,0],
 [2175,1129,218,90,.14,0],[2457,1777,248,89,-.16,0],[2890,1510,278,105,.17,2],
 [3230,535,273,112,.09,0],[3652,562,255,118,.12,0],[3993,1204,296,118,.05,2],
 [4540,1930,263,109,-.05,2],[4539,2556,289,133,-.14,2],[4079,2548,277,108,.19,1]
].filter(([x,y,w,h])=>!(x>towns.spanish.x-448-w/2&&x<towns.spanish.x+775+w/2&&y>towns.spanish.y-345-h/2&&y<towns.spanish.y+850+h/2)).filter(([x,y,w,h])=>[[-.5,-.48],[.5,-.48],[-.5,.48],[.5,.48],[0,0]].every(([u,v])=>!nearRoad({x:x+u*w,y:y+v*h},55)));
const banks=[ [1150,462,480,165],[1355,1565,410,170],[2040,946,420,164],[2850,778,460,170],[2770,2440,450,165],[3750,467,450,192],[3690,1600,400,150],[4650,1750,380,155],[4770,2630,410,160] ];
WN[id]='Europa';WREQ[id]=60;WCOL[id]='#657b54';WSUB[id]='Cinco ciudades coloniales · Camino de la Rosa';
ZONES[biome]={n:'Europa',bg:'#657c59',g:'#748462',pc:['#70875c','#8d9a6c','#748363','#a69a74'],tf:'#79875f',a1:'#49684b',a2:'#617959',r1:'#7e8061',r2:'#a09a76'};
const oldPoint=typeof newen1850TerrainBiome==='function'?newen1850TerrainBiome:null;
if(oldPoint)newen1850TerrainBiome=function(a,b,w=gw){return w===id?biome:oldPoint.apply(this,arguments);};
const oldArea=typeof newenCombatAreaAt==='function'?newenCombatAreaAt:null;
if(oldArea)newenCombatAreaAt=function(){return gw===id?null:oldArea.apply(this,arguments);};
if(typeof newenHordeStep==='function'){const old=newenHordeStep;newenHordeStep=function(){return gw===id?null:old.apply(this,arguments);};}
const oldGen=gen;gen=function(){
 if(gw!==id)return oldGen.apply(this,arguments);
 newen313WorldSize(id);ent=[];zone=biome;
 const rnd=randseed(1821305),bank=worldHarvest[id]||(worldHarvest[id]={});
 if(!Array.isArray(bank.nodes)){
  bank.nodes=[];
  for(let i=0;i<205;i++){
   const a={x:Math.floor(630+rnd()*4760),y:Math.floor(250+rnd()*2690)};
   if(castillaUrban(a)||dist(a,nearest(a))<377||nearRoad(a)||dist(a,templeSite)<205||dist(a,neutralSite)<100||stairs.some(p=>dist(a,p)<120))continue;
   bank.nodes.push({...a,t:i%5===0?'rock':'tree',k:i%2?'roble':'araucaria'});
  }
 }
 for(const a of bank.nodes)if(!castillaUrban(a)&&!nearRoad(a)&&dist(a,nearest(a))>=377)ent.push({...a,cd:bank[a.x+','+a.y]?999999:0});
 for(const t of sectors){
  cityHouses(t).forEach(([u,v,w,main],i)=>ent.push({t:'europeHouse',x:t.x+u,y:t.y+v,w,variant:(i+t.style)%3,main:!!main,town:t}));
  ent.push({t:'europeCastle',x:t.x,y:t.y+keepY(t),town:t});
  ent.push({t:'europeSign',x:t.x+112,y:t.y+20,town:t});
  ent.push({t:'europeFountain',x:t.x,y:t.y+46,town:t});
  for(const [i,[u,v]] of marketPositions(t).entries())ent.push({t:'europeMarket',x:t.x+u,y:t.y+v,town:t,v:u>0,marketIndex:i});
  for(const [u,v] of [[-48,-62],[48,-62],[-64,44],[64,44],[-194,4],[195,5],[-170,168],[172,167],[-279,18],[275,19],...(t.style===1?[[415,135],[415,325],[415,500],[460,615],[-60,625],[60,625],[720,300],[720,510]]:[])])
   ent.push({t:'europeLamp',x:t.x+u,y:t.y+v,town:t});
  for(const [u,v] of [[-58,-78],[57,-78],[-63,79],[62,79],[-156,104],[152,106],[-284,-94],[-281,119],[277,-98],[275,114],[-18,222],[19,222]])
   ent.push({t:'europeGreen',x:t.x+u,y:t.y+v,town:t});
 }
 for(const [x,y,tx,ty] of [[1196,829,0,1],[1425,972,1,0],[1935,1339,1,0],[2041,1620,-1,0],[2526,1375,1,0],[3120,1107,1,0],[3695,1023,1,0],[3999,1865,0,1],[1395,2142,1,0]]){
  ent.push({t:'europeMilestone',x:x+ty*35,y:y+tx*35,town:nearest({x,y})});
 }
 for(const e of planted)ent.push(e);
 if(outing)ent.push({t:'europeReturn',...neutralSite});else ent.push({t:'europeHarbour',...seaGate});
 for(const [x,y] of [[1560,1163],[1641,1206],[1735,1168],[1744,1042]])ent.push({t:'europeLamp',x,y,town:{trim:'#e8bf7c',col:'#747161'}});
 
};
const layoutTerrain=()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=384;const c=cv.getContext('2d'),S=384;
 c.fillStyle='#718057';c.fillRect(0,0,S,S);
 const rnd=randseed(772391), wrapping=(x,y,m,paint)=>{for(const ox of [-S,0,S])for(const oy of [-S,0,S])if(x+ox>=-m&&x+ox<=S+m&&y+oy>=-m&&y+oy<=S+m)paint(x+ox,y+oy);};
 for(let i=0;i<83;i++){
  const x=rnd()*S,y=rnd()*S,w=21+rnd()*67,h=10+rnd()*35;
  wrapping(x,y,w,(a,b)=>{c.save();c.translate(a,b);c.scale(1,h/w);const g=c.createRadialGradient(0,0,1,0,0,w);g.addColorStop(0,['#b6aa6346','#243e2347','#9caa6252','#7b693d43'][i%4]);g.addColorStop(1,'#4f684300');c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore();});
 }
 for(let i=0;i<760;i++){
  const x=rnd()*S,y=rnd()*S,w=.8+rnd()*3,h=.5+rnd()*1.5;
  c.fillStyle=['#3f4d3438','#b6bd7945','#695e4149','#a8a17a5c'][i%4];wrapping(x,y,5,(a,b)=>c.fillRect(a,b,w,h));
 }
 for(let i=0;i<450;i++){
  const x=rnd()*S,y=rnd()*S,h=2+rnd()*6,w=1+rnd()*4,stem=['#4b653a','#6c8146','#7b9252','#55663e','#9d9c62'][i%5];
  wrapping(x,y,12,(a,b)=>{
   c.fillStyle='#263c253b';c.beginPath();c.ellipse(a+1,b+1,w*1.25,1.5,0,0,7);c.fill();
   c.fillStyle=stem;c.beginPath();c.moveTo(a-w,b);c.quadraticCurveTo(a-w,b-h*.67,a-w*1.8,b-h*.76);c.quadraticCurveTo(a-1,b-h*.55,a,b-1);c.quadraticCurveTo(a+1,b-h,a+w*.6,b-h*1.06);c.lineTo(a+w*.4,b-2);c.quadraticCurveTo(a+w,b-h*.72,a+w*1.93,b-h*.62);c.lineTo(a+w,b);c.fill();
   if(i%19===0){c.fillStyle=i%3?'#e1c282b0':'#cabedcb0';c.fillRect(a+w*.6,b-h-1,2,2);c.fillRect(a-w-1,b-h*.62-1,1.5,1.5);}
  });
 }
 return cv;
};
let tile=null;const patterns=new WeakMap();
const stones=new WeakMap();
let stoneCache;
function stoneTile(){
 if(stoneCache)return stoneCache;
 const q=document.createElement('canvas');q.width=168;q.height=112;
 const g=q.getContext('2d'),rnd=randseed(18216), colors=['#a89a7f','#9c9077','#a89c86','#9e9484','#b1a48c','#9b8d75','#a79d87'];
 g.fillStyle='#776f60';g.fillRect(0,0,168,112);
 for(let i=0;i<8;i++)for(let j=-1;j<8;j++){
  const px=j*24+(i%2)*12,py=i*14;
  g.fillStyle=colors[Math.floor(rnd()*colors.length)];g.beginPath();g.roundRect(px,py+1,23,12,2);g.fill();
  g.fillStyle='#ded2b344';g.fillRect(px+2,py+2,15+rnd()*5,1);
  g.fillStyle='#4b44343a';g.fillRect(px+5,py+11,13,1);
  for(let k=0;k<9;k++){g.fillStyle=k%2?'#4b423433':'#e5ddbf38';g.fillRect(px+2+rnd()*19,py+2+rnd()*9,1.6,1);}
 }
 return stoneCache=q;
}
function canal(c,t){
 const a=t.x+305,b=t.y;
 c.fillStyle='#645747';c.beginPath();c.roundRect(a-30,b-177,60,456,17);c.fill();
 c.fillStyle='#354f60';c.beginPath();c.roundRect(a-23,b-171,46,444,14);c.fill();
 c.lineWidth=1;c.strokeStyle='#7fa1a0a0';
 for(let i=0;i<32;i++){const y=b-163+13*i,h=(T*.28+i*17)%26;c.beginPath();c.moveTo(a-20+h,y);c.lineTo(a-10+h,y+1);c.stroke();}
 for(const d of [1,179]){
  c.fillStyle='#544339';c.fillRect(a-33,b+d-16,66,33);
  c.fillStyle='#a39171';c.fillRect(a-32,b+d-12,64,25);
  for(let j=-27;j<32;j+=6){c.fillStyle='#6e5a4a';c.fillRect(a+j,b+d-12,1,25);}
  c.fillStyle='#5d4b3d';c.fillRect(a-35,b+d-18,70,4);c.fillRect(a-35,b+d+14,70,4);
 }
}
const farmTextures=[];
function farmTile(k){
 if(farmTextures[k])return farmTextures[k];
 const a=document.createElement('canvas');a.width=288;a.height=130;const f=a.getContext('2d'),q=randseed(81607+k);
 const colors=[['#766341','#9b8150','#bea352','#e3c36b'],['#705a42','#9b744c','#ad9452','#cdad6b'],['#66533c','#8e7049','#698048','#a5a562']][k];
 f.beginPath();f.roundRect(1,2,282,121,[18,31,12,25]);f.fillStyle='#35452e8a';f.fill();
 f.beginPath();f.roundRect(3,2,278,115,[16,28,12,25]);f.clip();f.fillStyle=colors[0];f.fillRect(0,0,288,128);
 for(let j=0;j<9;j++){
  let y=9+j*13;f.strokeStyle=colors[1];f.lineWidth=7;f.beginPath();f.moveTo(0,y+2);f.quadraticCurveTo(151,y-10,288,y+2);f.stroke();
  for(let x=3;x<288;x+=3+q()*6){
   const py=y-5*(1-((x-144)/144)**2)+q()*3;
   f.fillStyle=colors[2];f.fillRect(x,py-3,1.5+q()*2,4+q()*3);
   if(q()<.55){f.fillStyle=colors[3];f.fillRect(x+1,py-4,1.3,2);}
  }
 }
 return farmTextures[k]=a;
}
function relief(c,visible){
 for(const [a,b,w,h] of banks){
  if(!visible({x:a,y:b},w))continue;
  c.save();c.translate(a,b);c.rotate(-.12);c.scale(1,h/w);
  const shade=c.createRadialGradient(22,48,14,8,38,w);shade.addColorStop(0,'#34472965');shade.addColorStop(.66,'#46583935');shade.addColorStop(1,'#34472900');c.fillStyle=shade;c.fillRect(-w,-w,w*2,w*2+50);
  const light=c.createRadialGradient(-57,-53,8,0,-16,w*.83);light.addColorStop(0,'#c5b77945');light.addColorStop(.68,'#a7aa6330');light.addColorStop(1,'#a7aa6300');c.fillStyle=light;c.fillRect(-w,-w,w*2,w*2);c.restore();
 }
 for(const [a,b,w,h,r,k] of farmHints){
  if(!visible({x:a,y:b},w*.55))continue;
  c.save();c.translate(a,b);c.rotate(r);c.drawImage(farmTile(k),-w*.5,-h*.5,w,h);c.restore();
 }
}
const terraceCache=new Map();
function paintScene(c,left,top,vw,vh,lite=false,cached=false){
 if(!outside())return false;
 c.save();c.translate(-left,-top);
 if(!tile)tile=layoutTerrain();
 const m=cached?8:990;const a=Math.floor((left-m)/256)*256,b=Math.floor((top-m)/256)*256;
 c.fillStyle='#748361';c.fillRect(a,b,vw+m*2+256,vh+m*2+256);
 let pattern=patterns.get(c);if(!pattern){pattern=c.createPattern(tile,'repeat');if(pattern)patterns.set(c,pattern);}if(pattern){c.fillStyle=pattern;c.fillRect(a,b,vw+m*2+256,vh+m*2+256);}
 for(const t of sectors){
  if(Math.abs(t.x-left-vw*.5)>vw*.5+550||Math.abs(t.y-top-vh*.5)>vh*.5+550)continue;
  const g=c.createRadialGradient(t.x,t.y,80,t.x,t.y,545);
  g.addColorStop(0,t.ground+'b5');g.addColorStop(1,t.ground+'00');c.fillStyle=g;c.fillRect(t.x-550,t.y-550,1100,1100);
 }
 c.lineCap='round';c.lineJoin='round';
 const visible=(t,pad=455)=>Math.abs(t.x-left-vw*.5)<vw*.5+pad+165&&Math.abs(t.y-top-vh*.5)<vh*.5+pad+152;
 relief(c,visible);
 let stone=stones.get(c);
 if(!stone){stone=c.createPattern(stoneTile(),'repeat');if(stone)stones.set(c,stone);}
 function street(p,width){
  if(root.Newen18333Caminos?.road(c,p,width,width<39?'plaza':'piedra',lite))return;
  c.strokeStyle='#39462d63';c.lineWidth=width+19;c.stroke(p);
  if(!lite){c.strokeStyle='#9a936052';c.lineWidth=width+14;c.stroke(p);}
  if(!lite){c.strokeStyle='#525341';c.lineWidth=width+9;c.stroke(p);}
  c.strokeStyle='#9b8969';c.lineWidth=width+4;c.stroke(p);
  if(root.Newen18275Depth)root.Newen18275Depth.road(c,p,width,'stone',stone||'#9f987e');else{c.strokeStyle=stone||'#9f987e';c.lineWidth=width;c.stroke(p);}
  if(!lite){c.strokeStyle='#e3d2a737';c.lineWidth=width-3;c.setLineDash([1,14,3,10]);c.stroke(p);c.setLineDash([]);}
 }
 for(const t of sectors){
  if(!visible(t,t.style===1?900:455))continue;
  const pad=new Path2D();if(t.style===1)pad.roundRect(t.x-428,t.y-300,1190,1130,70);else pad.roundRect(t.x-402,t.y-208,804,541,83);
  c.fillStyle=t.ground+'82';c.fill(pad);
  // Relief is painted below the original surface, routes and collision. South Castilla keeps its larger plaza footprint.
  const material=t.style===1||t.style===4?'south':t.style===3?'coast':'north';
  const [u,v,pw,ph]=barrios355[t.style].pad;
  root.Newen18333Caminos?.terrainPad(c,material,t.x+u,t.y+v,pw,ph,.65);
  if(t.style===1){
   root.Newen18333Caminos?.terrainPad(c,material,t.x+59,t.y+54,1068,645,.80);
   root.Newen18333Caminos?.terrainPad(c,material,t.x+157,t.y+564,727,487,.71);
  }else root.Newen18333Caminos?.terrainPad(c,material,t.x,t.y+61,819,554,.85);

 }
 // Castilla: projected masonry terraces below the city paths; no global coordinate transform.
 function terrace(a,b,w,h,drop){
  const width=Math.round(w/4)*4,key=width+'_'+h+'_'+drop;
  let cv=terraceCache.get(key);
  if(!cv){
   cv=document.createElement('canvas');cv.width=width+26;cv.height=h+drop+22;
   const g=cv.getContext('2d');g.translate(2,2);
   g.fillStyle='#35382945';g.beginPath();g.roundRect(9,drop+5,width+8,h,8);g.fill();
   const face=g.createLinearGradient(0,h,0,h+drop);face.addColorStop(0,'#aa9171');face.addColorStop(1,'#665743');
   g.fillStyle=face;g.fillRect(0,h-4,width,drop+4);
   g.strokeStyle='#55473586';g.lineWidth=1;g.beginPath();
   for(let row=0;row<2;row++){const yy=h+row*5;g.moveTo(0,yy);g.lineTo(width,yy);for(let xx=(row%2)*12;xx<width;xx+=24){g.moveTo(xx,yy);g.lineTo(xx,Math.min(h+drop,yy+5));}}
   g.stroke();g.fillStyle='#929075';g.beginPath();g.roundRect(0,0,width,h,6);g.fill();
   g.fillStyle='#c7b99a';g.fillRect(2,h-4,width-4,2);
   terraceCache.set(key,cv);
  }
  c.drawImage(cv,a-2,b-2);
 }
 for(const t of sectors){
  if(!visible(t,t.style===1?900:455))continue;
  for(const [u,v,w] of cityHouses(t)){
   const a=t.x+u,b=t.y+v;
   if(!visible({x:a,y:b},w))continue;
   terrace(a-w*.35,b-16,w*.7,20,9);
  }
 }
 for(const p of roads)street(p,48);

 for(const t of sectors){
  if(!visible(t,t.style===1?900:455))continue;
  const plaza=new Path2D();plaza.roundRect(t.x-199,t.y-74,398,251,42);
  root.Newen18333Caminos?.terrainPad(c,t.style===1||t.style===4?'south':t.style===3?'coast':'north',t.x,t.y+60,454,299,.69);
  c.fillStyle='#8b8069';c.fill(plaza);
  c.lineWidth=4;c.strokeStyle='#726550';c.stroke(plaza);
  c.save();c.clip(plaza);c.globalAlpha=.78;c.fillStyle=root.Newen18333Caminos?.pattern(c,'plaza')||root.Newen18275Depth?.material(c,'stone',stone||'#938670')||stone||'#938670';c.fillRect(t.x-202,t.y-76,404,257);c.restore();
  if(t.style===1){
   const market=new Path2D();market.roundRect(t.x-245,t.y+305,490,153,16);
   c.fillStyle='#8b8069';c.fill(market);c.lineWidth=3;c.strokeStyle='#6c614e';c.stroke(market);c.save();c.clip(market);c.fillStyle=root.Newen18333Caminos?.pattern(c,'plaza')||root.Newen18275Depth?.material(c,'stone',stone||'#a89a7f')||stone||'#a89a7f';c.fillRect(t.x-246,t.y+304,492,155);c.restore();
   // shallow raised stone verges, visual only; roads remain on the same collision plane.
   for(const side of [-1,1]){const xx=t.x+side*401; c.fillStyle='#514b3c5c';c.fillRect(xx-6,t.y-252,14,506);c.fillStyle='#c8b79a';c.fillRect(xx-6,t.y-255,12,5);}
  }
  const ways=cityStreets[t.style];
  // Edge strokes go down first across the entire street network. Crossings
  // receive one paving layer instead of raised rounded ends over each other.
  c.lineCap='butt';c.lineJoin='round';
  const pat=root.Newen18333Caminos?.pattern(c,'piedra')||stone||'#aaa086';
  for(const [p,width] of [[ways.lanes,48],[ways.main,66]]){c.strokeStyle='#4c463b66';c.lineWidth=width+7;c.stroke(p);}
  for(const [p,width] of [[ways.lanes,47],[ways.main,65]]){c.strokeStyle='#9c8d73';c.lineWidth=width;c.stroke(p);}
  for(const [p,width] of [[ways.lanes,43],[ways.main,60]]){c.strokeStyle=pat;c.lineWidth=width;c.stroke(p);}
  c.lineCap='round';
  if(!lite)root.Newen18333Caminos?.courtyard(c,'europe',t.x,t.y+42,290,174);
  for(const [u,v] of [[-66,-64],[66,-64],[-65,78],[65,78],[-13,226],[13,226]]){
   const a=t.x+u,b=t.y+v;
   c.fillStyle='#585242';c.beginPath();c.ellipse(a+1,b+3,17,8,0,0,7);c.fill();
   c.fillStyle='#908267';c.beginPath();c.ellipse(a,b,16,7,0,0,7);c.fill();
   c.fillStyle='#617644';c.beginPath();c.ellipse(a,b-1,13,5,0,0,7);c.fill();
   for(let j=0;j<11;j++){const f=j*2.39996,r=2+9*j/11;c.fillStyle=j%3?t.trim:'#f0e0b0';c.fillRect(a+Math.cos(f)*r,b-3+Math.sin(f)*r*.4,1.4+(j%2),1.65);}
  }

  c.beginPath();c.ellipse(t.x,t.y+45,47,28,.0,0,7);c.lineWidth=2;c.strokeStyle=t.trim+'a0';c.stroke();
  c.beginPath();c.ellipse(t.x,t.y+45,43,25,.0,0,7);c.lineWidth=1;c.strokeStyle='#705f4b';c.stroke();
  if(t.style===3)canal(c,t);
  for(const [u,v,k] of barrios355[t.style].decor){
   const px=t.x+u,py=t.y+v;
   root.Newen355Districts?.prop(c,k,px,py,k==='lantern'?17:k==='stone'?74:49);
  }
 }
 if(!cached||visible(templeSite,100)){c.save();c.translate(templeSite.x,templeSite.y+15);
 c.fillStyle='#98866c';c.beginPath();c.ellipse(0,0,96,60,0,0,7);c.fill();
 if(paving.complete&&paving.naturalWidth){c.save();c.clip();c.globalAlpha=.43;c.drawImage(paving,-99,-67,198,134);c.restore();}
 c.beginPath();c.ellipse(0,0,96,60,0,0,7);c.strokeStyle='#b79b6d';c.lineWidth=2;c.stroke();c.restore();}
 if(!cached||left<780){const shore=new Path2D();shore.moveTo(-600,-700);shore.lineTo(245,-700);shore.quadraticCurveTo(445,250,370,546);shore.quadraticCurveTo(305,760,485,1070);shore.quadraticCurveTo(613,1370,545,1725);shore.quadraticCurveTo(449,2150,610,2570);shore.lineTo(710,WH+600);shore.lineTo(-600,WH+600);shore.closePath();
 c.fillStyle='#465f70';c.fill(shore);c.strokeStyle='#c4b28b';c.lineWidth=12;c.stroke(shore);
 c.save();c.clip(shore);
 for(let j=0;j<8;j++){c.strokeStyle=j%2?'#628296':'#54778d';c.lineWidth=1.8;c.beginPath();for(let yy=cached?Math.max(0,Math.floor((top-35)/35)*35):0;yy<(cached?Math.min(WH+20,top+vh+45):WH+20);yy+=35){const xx=95+j*42+Math.sin(yy*.005+j+T*.021)*14;yy?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();}
 c.restore();}c.restore();return true;
}
// A bounded mobile backing layer: keep the real terrain and terraces, redraw
// them only when the camera crosses the overscan. Actors and collision are live.
let mobileGround=null,groundBuilds=0,groundHits=0;
function paint(c){
 if(!outside())return false;
 const q=root.newen222GraphicsEffective?.();
 if(!q?.mobile)return paintScene(c,cam.x,cam.y,W,H);
 const z=Math.max(.65,Math.min(1.5,root.newenViewZoom||1)),factor=root.Newen18123HD?.factor?.()||1;
 const w=W/(z*factor),h=H/z,xx=cam.x+(W-w)/2,yy=cam.y+(H-h)/2;
 const lite=q.surfacePreset==='low',scale=lite?.56:.80,pad=96;
 const x0=Math.floor((xx-pad)/96)*96,y0=Math.floor((yy-pad)/96)*96;
 const ww=Math.ceil(w/96)*96+288,hh=Math.ceil(h/96)*96+288;
 const stamp=(root.Newen18333Caminos?.version||0)+':'+(paving.complete&&paving.naturalWidth?1:0)+':'+(root.Newen355Districts?.ready?.()?1:0)+':'+(root.Newen18275Depth?.stats?.().textures??0)+':'+lite+':'+ww+':'+hh;
 const m=mobileGround;
 if(!m||m.stamp!==stamp||xx<m.x+10||yy<m.y+10||xx+w>m.x+m.w-10||yy+h>m.y+m.h-10){
  const cv=m?.cv||document.createElement('canvas');
  const dw=Math.ceil(ww*scale),dh=Math.ceil(hh*scale);
  if(cv.width!==dw)cv.width=dw;if(cv.height!==dh)cv.height=dh;
  const g=cv.getContext('2d',{alpha:false});g.setTransform(dw/ww,0,0,dh/hh,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
  paintScene(g,x0,y0,ww,hh,lite,true);
  mobileGround={cv,x:x0,y:y0,w:ww,h:hh,stamp};groundBuilds++;
 }else groundHits++;
 const d=mobileGround;
 c.drawImage(d.cv,d.x-cam.x,d.y-cam.y,d.w,d.h);return true;
}

function text(c,title,a,b,col='#f9e6bd',size=13){
 c.font='bold '+size+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#282329';c.strokeText(title,a,b);c.fillStyle=col;c.fillText(title,a,b);
}
// Soft projected shadows and ground contact anchor buildings and trees.
function contour(c,a,b,rx,ry,offset,cut=.72){
 if(root.Newen18275Depth?.shadow(c,a,b+ry*.27,rx,ry,offset))return;
 c.save();c.translate(a+offset,b+ry*.27);c.rotate(-.13);c.scale(1,ry/rx);
 const q=c.createRadialGradient(0,0,2,0,0,rx);
 q.addColorStop(0,'#222b206b');q.addColorStop(cut,'#2630254d');q.addColorStop(1,'#26302500');
 c.fillStyle=q;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();
}
function nature(a){
 const c=x,px=a.x-cam.x,py=a.y-cam.y,k=a.k,w=a.w,z=k<4?1.02:.75;
 c.save();
 if(window.Newen18123HD?.enabled())window.Newen18123HD.upright(c,px);
 contour(c,px,py,w*.55,w*.143,w*.18,.60);
 c.fillStyle='#364c3066';c.beginPath();c.ellipse(px,py+1,w*.23,w*.062,0,0,7);c.fill();
 const hide=P&&P.y< a.y-3&&P.y>a.y-w*.72&&Math.abs(P.x-a.x)<w*.37;
 if(hide)c.globalAlpha=.51;
 if(natureOK())c.drawImage(artNature,k%3*320,Math.floor(k/3)*320,320,320,px-w/2,py-w*z*.92,w,w*z);
 else if(k<4){c.fillStyle='#60513a';c.fillRect(px-3,py-w*.60,7,w*.6);for(const [u,v,r] of [[0,-.59,.23],[-.13,-.43,.15],[.14,-.47,.16]]){c.fillStyle=v<-.5?'#688346':'#425b39';c.beginPath();c.arc(px+w*u,py+w*v,w*r,0,7);c.fill();}}
 else{c.fillStyle=k===4?'#526b38':'#998c68';c.beginPath();c.ellipse(px,py-6,w*.34,9,0,0,7);c.fill();}
 c.restore();
}
function liveliness(c){
 if(!outside()||!P)return;
 c.save();const now=performance.now();
 // Small drifting seeds at planted meadow edges. Low graphics keeps static landscape without particles.
 if(window.newen222GraphicsEffective?.().combat<=1){c.restore();return;}
 let n=0;
 for(const a of planted){
  if(a.k>3||Math.abs(a.x-P.x)>W*.69||Math.abs(a.y-P.y)>H*.8||++n>13)continue;
  for(let i=0;i<2;i++){
   const f=(now*.00019+a.phase*.72+i*.5)%1,theta=f*7+a.phase;
   const xx=a.x-cam.x+5+f*62+Math.sin(theta)*11,yy=a.y-cam.y-26-f*34+Math.cos(theta)*4;
   c.globalAlpha=.60*Math.sin(f*Math.PI);
   c.fillStyle=i?'#eed6a5':'#d9d29c';c.beginPath();c.ellipse(xx,yy,2,1,theta,0,7);c.fill();
  }
 }

 const town=nearest(P);
 if(dist(P,town)<650){
  const f=(now*.000072+town.style*.379)%1;
  for(let i=0;i<3;i++){
   const a=town.x+(f-.5)*490+i*13-cam.x,b=town.y-173+Math.sin(f*5)*28+7*(i%2)+i*3-cam.y;
   const wing=Math.sin(now*.011+i*1.4)*2.7;
   c.globalAlpha=.72*Math.min(1, f*7,(1-f)*7);
   c.strokeStyle='#33342a';c.lineWidth=1.25;c.beginPath();c.moveTo(a-5,b-1+wing);c.quadraticCurveTo(a-2,b-3,a,b);c.quadraticCurveTo(a+2,b-3,a+5,b-1+wing);c.stroke();
  }
 }
 c.restore();
}
const mobileHouseAtlas=new Map();
function houseCrop(style,row,lite){
 const key=style+':'+row+':'+lite;if(mobileHouseAtlas.has(key))return mobileHouseAtlas.get(key);
 const c=document.createElement('canvas'),px=lite?128:192;c.width=c.height=px;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(artVillage,style*256,row*256,256,256,0,0,px,px);
 mobileHouseAtlas.set(key,c);return c;
}
function house(a){
 const px=a.x-cam.x,py=a.y-cam.y,c=x,t=a.town,w=a.w;
 const q=root.newen222GraphicsEffective?.(),mobile=!!q?.mobile,lite=q?.surfacePreset==='low';
 if(mobile){
  const z=Math.max(.65,Math.min(1.5,root.newenViewZoom||1)),f=root.Newen18123HD?.factor?.()||1;
  const rx=W/(2*z*f)+w*.55+14, ry=H/(2*z);
  if(Math.abs(px-W/2)>rx||py+16<H/2-ry||py-w-8>H/2+ry)return;
 }
 c.save();
 if(window.Newen18123HD?.enabled())window.Newen18123HD?.upright(c,px);
 if(P&&P.y<a.y-10&&P.y>a.y-w*.9&&Math.abs(P.x-a.x)<w*.4)c.globalAlpha=.57;
 const roster={english:['inn','cabin','forge'],spanish:['adobe','inn','cabin'],french:['inn','market','cabin'],dutch:['cabin','inn','market'],italian:['adobe','forge','market']};
 const loaded=atlasOK(),key=loaded?null:Object.keys(towns).find(k=>towns[k]===t);
 const art=loaded?null:window.Newen18116Art?.asset?.(roster[key]?.[a.variant]||'inn');
 const k=t.style,dim=a.main?w:w*.99;
 contour(c,px,py,dim*.53,dim*.135,dim*.13);
 c.fillStyle='#3b462d3f';c.beginPath();c.ellipse(px,py+2,dim*.37,dim*.10,0,0,7);c.fill();
 let real=false;
 if(loaded){const style=t.style===1&&a.x>t.x+460&&a.variant===2?4:k,row=a.main?0:1;
  if(mobile)c.drawImage(houseCrop(style,row,lite),px-dim/2,py-dim*(237/256),dim,dim);
  else c.drawImage(artVillage,style*256,row*256,256,256,px-dim/2,py-dim*(237/256),dim,dim);
  real=true;
 }
 if(!real)real=window.Newen18117Art?.paint(c,art,px,py,w*1.13,w*.99);
 if(!real)real=typeof newen183Sprite==='function'&&newen183Sprite(a.variant===0?1:2,px,py,w);
 if(!real){
  c.fillStyle='#51473865';c.beginPath();c.ellipse(px,py,w*.54,w*.13,0,0,7);c.fill();
  c.fillStyle='#c9bc98';c.fillRect(px-w*.37,py-w*.44,w*.74,w*.46);
  c.fillStyle=t.col;c.beginPath();c.moveTo(px-w*.48,py-w*.42);c.lineTo(px,py-w*.89);c.lineTo(px+w*.48,py-w*.42);c.closePath();c.fill();
  c.strokeStyle='#624c42';c.lineWidth=4;c.stroke();c.fillStyle='#664f41';c.fillRect(px-9,py-24,17,24);
  c.fillStyle='#ffd487';for(const dx of [-.23,.21])c.fillRect(px+w*dx,py-w*.32,10,11);
 }
 if(atlasOK()){c.restore();return;}
 const fx=px+w*.34,fy=py-w*.46;
 c.strokeStyle='#66553f';c.lineWidth=2;c.beginPath();c.moveTo(fx,fy+18);c.lineTo(fx,fy-25);c.stroke();
 c.fillStyle=t.col;c.beginPath();c.moveTo(fx,fy-24);c.lineTo(fx+23,fy-21);c.lineTo(fx+15,fy-14);c.lineTo(fx+24,fy-6);c.lineTo(fx,fy-9);c.fill();
 c.strokeStyle=t.trim;c.lineWidth=1;c.stroke();
 if(key==='dutch'&&w===144){
  // Arts already in the base supply the cottage; foreground sails are a separate moving prop.
  c.save();c.translate(px-w*.25,py-w*.66);c.rotate(T*.0025);
  c.strokeStyle='#442f24';c.lineWidth=3;
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);c.fillStyle='#ead7a9';c.beginPath();c.moveTo(5,0);c.lineTo(40,-7);c.lineTo(44,4);c.lineTo(5,4);c.closePath();c.fill();c.stroke();
   c.strokeStyle='#806342';c.lineWidth=1;for(const u of [14,24,34]){c.beginPath();c.moveTo(u,-4);c.lineTo(u,3);c.stroke();}
  }
  c.fillStyle='#534031';c.beginPath();c.arc(0,0,6,0,7);c.fill();c.restore();
 }
 c.restore();
}
function architecture(a){
 const c=x,px=a.x-cam.x,py=a.y-cam.y,t=a.town,big=a.t==='europeCastle';
 const wh=big?(t.style===1?[318,285]:[295,264]):(t.style===1?[83,74]:[77,63]),sx=big?t.style%3:2,sy=big?Math.floor(t.style/3):1;
 c.save();if(window.Newen18123HD?.enabled())window.Newen18123HD.upright(c,px);
 contour(c,px,py,wh[0]*.52,wh[0]*.127,wh[0]*.16);
 c.fillStyle='#29221a49';c.beginPath();c.ellipse(px,py-8,wh[0]*.37,wh[0]*.11,0,0,7);c.fill();
 if(P&&P.y<a.y-5&&P.y>a.y-(big?201:53)&&Math.abs(P.x-a.x)<wh[0]*.39)c.globalAlpha=.49;
 if(castleOK())c.drawImage(artCastle,sx*384,sy*384,384,384,px-wh[0]/2,py-wh[1]*.93,wh[0],wh[1]);
 else if(!big){
  c.fillStyle='#7e583d';c.fillRect(px-24,py-19,48,17);c.fillStyle=t.col;c.fillRect(px-31,py-40,62,10);
  c.fillStyle=t.trim;c.fillRect(px-28,py-34,56,5);c.fillStyle='#706049';c.fillRect(px-26,py-29,3,26);c.fillRect(px+23,py-29,3,26);
 }else{
  c.fillStyle='#8d8272';c.fillRect(px-100,py-95,200,90);c.fillStyle='#756959';
  for(const k of [-99,59]){c.fillRect(px+k,py-122,40,116);c.fillStyle=t.col;c.fillRect(px+k-5,py-129,50,12);c.fillStyle='#756959';}
  c.fillStyle='#453b35';c.beginPath();c.roundRect(px-23,py-53,46,53,[21,21,0,0]);c.fill();
  for(const k of [-91,-60,-29,2,33,64])c.fillRect(px+k,py-102,19,15);
 }
 if(big&&P&&Math.hypot(P.x-a.x,P.y-a.y)<205)text(c,precinct[t.style],px,py+22,t.trim,12);
 c.restore();
}
function streetProp(a){
 const c=x,px=a.x-cam.x,py=a.y-cam.y,t=a.town;
 c.save();c.translate(px,py);
 root.Newen18275Depth?.contact(c,0,2,a.t==='europeFountain'?56:30,36,'warm');
 if(a.t==='europeFountain'){
  for(const [z,ry,color,y] of [[1,15,'#554b3f',4],[.94,13,'#bbae93',0],[.79,10,'#517282',0],[.67,8,'#658c92',0]]){c.fillStyle=color;c.beginPath();c.ellipse(0,y,25*z,ry,0,0,7);c.fill();}
  c.fillStyle='#d5c7a6';c.fillRect(-3,-20,6,19);c.beginPath();c.ellipse(0,-17,10,4,0,0,7);c.fill();
  c.strokeStyle='#acd0cb';c.lineWidth=1;
  for(const u of [-1,1]){c.beginPath();c.moveTo(u*2,-17);c.quadraticCurveTo(u*13,-23,u*(12+Math.sin(T*.13)*4),-2);c.stroke();}
 }else{
  c.strokeStyle='#524635';c.lineWidth=3;c.beginPath();c.moveTo(0,3);c.lineTo(0,-25);c.stroke();
  c.fillStyle=t.col;c.beginPath();c.moveTo(-13,-25);c.lineTo(11,-25);c.lineTo(17,-20);c.lineTo(11,-15);c.lineTo(-13,-15);c.fill();c.strokeStyle=t.trim;c.lineWidth=1;c.stroke();
 }
 c.restore();
}
function sign(a){
 const c=x,px=a.x-cam.x,py=a.y-cam.y,t=a.town;c.save();
 if(window.Newen18123HD?.enabled())window.Newen18123HD?.upright(c,px);
 c.fillStyle='#5b4e36';c.fillRect(px-2,py-21,4,26);c.fillStyle=t.col;c.fillRect(px-56,py-44,112,30);
 c.strokeStyle=t.trim;c.lineWidth=1;c.strokeRect(px-55,py-43,110,28);
 text(c,t.name,px,py-31,t.trim,12);text(c,t.land,px,py-17,'#fbe9d1',10);c.restore();
}
function detail(a){
 const c=x,px=a.x-cam.x,py=a.y-cam.y;
 c.save();c.translate(px,py);
 root.Newen18275Depth?.contact(c,0,1,a.t==='europeLamp'?26:40,30);
 if(a.t==='europeLamp'){
  c.fillStyle='#3d392b66';c.beginPath();c.ellipse(0,0,11,4,0,0,7);c.fill();
  c.strokeStyle='#514735';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-31);c.stroke();
  c.fillStyle='#756047';c.fillRect(-6,-35,12,10);c.fillStyle=a.town.trim;c.fillRect(-3,-33,6,6);
  c.fillStyle=a.town.trim+'22';c.beginPath();c.arc(0,-29,16,0,7);c.fill();
 }else{
  c.fillStyle='#45633b';for(const [u,v,r] of [[-7,-1,8],[7,-2,11],[2,-10,8]]){c.beginPath();c.ellipse(u,v,r,5,0,0,7);c.fill();}
  c.fillStyle=a.town.trim;for(const [u,v] of [[-5,-4],[7,-6],[1,-11]])c.fillRect(u,v,2,2);
 }
 c.restore();
}
function port(c,a,n){
 const px=a.x-cam.x,py=a.y-cam.y;
 c.save();c.translate(px,py);
 c.fillStyle='#382f2b';c.fillRect(-31,2,62,14);c.strokeStyle='#43372f';c.lineWidth=8;
 c.beginPath();c.moveTo(-28,11);c.lineTo(-28,-36);c.quadraticCurveTo(0,-68,28,-36);c.lineTo(28,11);c.stroke();
 c.strokeStyle='#d7b981';c.lineWidth=2;c.stroke();
 c.fillStyle='#624c3c';c.fillRect(-33,-22,66,20);text(c,n,0,-8,'#ffe5b0',12);
 c.restore();
}
const draw0=drawEnt;drawEnt=function(a){
 if(outside()&&a&&/^europe/.test(a.t||'')){
  const zoom=Number(root.newenViewZoom)||1,margin=Math.max(190,a.w||0,a.t==='europeCastle'?340:0)+Math.max(0,1/Math.max(.65,zoom)-1)*Math.max(W,H)/2;
  if(a.x<cam.x-margin||a.x>cam.x+W+margin||a.y<cam.y-margin||a.y>cam.y+H+margin)return;
 }
 if(outside()&&a?.t==='europeNature'){nature(a);return;}
 if(outside()&&a?.t==='europeHouse'){house(a);return;}
 if(outside()&&['europeCastle','europeMarket'].includes(a?.t)){architecture(a);return;}
 if(outside()&&['europeFountain','europeMilestone'].includes(a?.t)){streetProp(a);return;}
 if(outside()&&a?.t==='europeSign'){sign(a);return;}
 if(outside()&&a?.t==='europeHarbour'){port(x,a,'Embarcadero');return;}
 if(outside()&&a?.t==='europeReturn'){port(x,a,'Camino de regreso');return;}
 if(outside()&&(a?.t==='europeLamp'||a?.t==='europeGreen')){detail(a);return;}
 return draw0.apply(this,arguments);
};
const fx0=drawFx;drawFx=function(){const r=fx0.apply(this,arguments);liveliness(x);const o=nativeGate();if(o&&Math.abs(o.x-P.x)<W&&Math.abs(o.y-P.y)<H)port(x,o,'Sendero a Europa');if(gw===3&&!root.newen227Dungeon&&P&&faction(P)&&Math.abs(westGate.x-P.x)<W&&Math.abs(westGate.y-P.y)<H)port(x,westGate,'Embarque a Europa');return r;};

const syncCam=()=>{cam.x=Math.max(0,Math.min(WW-W,P.x-W/2));cam.y=Math.max(0,Math.min(WH-H,P.y-H/2));};
function transfer(k,fresh=false){
 if(!P||room||root.newen227Dungeon||!towns[k])return false;
 const t=towns[k];
 if(gw!==id)rememberWorld();
 gw=id;zone=biome;P.wd=id;P.europe18213=k;temporalProgress().visited[id]=true;
 drops=[];pet=null;stock=[];projectiles=[];zaps=[];terrainFx=null;fxs=[];fl=[];enemyShots.length=0;
 gen();
 if(fresh||!worldBases[id]?.camp){P.camp={x:t.x,y:t.y,lvl:1};rememberWorld();}
 else restoreWorld();
 P.x=Number.isFinite(P.camp?.x)?P.camp.x:t.x;P.y=Number.isFinite(P.camp?.y)?P.camp.y:t.y;
 P.fx=1;P.fy=0;state='play';syncCam();newenW4Hud();save();
 say('Europa · '+t.name+'. Los caminos conectan las cinco villas.','#ffe0a8');
 return true;
}
const start0=start;start=function(k){
 const old=P,r=start0.apply(this,arguments);
 // Only newly created characters are transferred; loading an existing save never calls this branch.
 if(P&&P!==old&&state==='play'&&towns[k]&&faction(P)===k&&gw!==id)transfer(k,true);
 return r;
};
function enterOuting(){
 const g=nativeGate();
 if(!g||outside()||outing||!P||P.lvl<10||room||root.__newenTutorialPractice||state!=='play'||!ov.hidden||newenMenuPaused()||dist(g,P)>=126)return false;
 outing={owner:P,world:gw,zone,px:P.x,py:P.y,fx:P.fx,fy:P.fy,camp:P.camp,wd:P.wd,ent,drops,pet,stock,projectiles,zaps,terrainFx,fxs,fl,sp,shots:enemyShots.slice()};
 gw=id;zone=biome;P.wd=outing.world;P.camp=null;sp=0;
 drops=[];pet=null;stock=[];projectiles=[];zaps=[];terrainFx=null;fxs=[];fl=[];enemyShots.length=0;
 gen();
 P.x=neutralSite.x+24;P.y=neutralSite.y+18;P.fx=1;P.fy=0;state='play';syncCam();
 say('Camino de la Rosa: sigue la ruta al Templo de la Rosa del Alba.','#ffe0a8');
 return true;
}
function leaveOuting(){
 if(!outing||root.newen227Dungeon||P!==outing.owner)return false;
 const r=outing;outing=null;
 gw=r.world;zone=r.zone;newen313WorldSize(gw);
 Object.assign(P,{x:r.px,y:r.py,fx:r.fx,fy:r.fy,camp:r.camp,wd:r.wd});
 ent=r.ent;drops=r.drops;pet=r.pet;stock=r.stock;projectiles=r.projectiles;zaps=r.zaps;terrainFx=r.terrainFx;fxs=r.fxs;fl=r.fl;sp=r.sp;enemyShots.length=0;enemyShots.push(...r.shots);
 state='play';syncCam();return true;
}
const save0=save;save=function(){
 if(!outing||P!==outing.owner)return save0.apply(this,arguments);
 // Persist rewards but project the original surface position and world on every save.
 const r=outing,s={x:P.x,y:P.y,camp:P.camp,wd:P.wd,fx:P.fx,fy:P.fy},wg=gw,z=zone;
 try{gw=r.world;zone=r.zone;Object.assign(P,{x:r.px,y:r.py,camp:r.camp,wd:r.wd,fx:r.fx,fy:r.fy});return save0.apply(this,arguments);}
 finally{gw=wg;zone=z;Object.assign(P,s);}
};
const load0=loadGame;loadGame=function(){if(outing)leaveOuting();return load0.apply(this,arguments);};
const start1=start;start=function(){if(outing)leaveOuting();return start1.apply(this,arguments);};
const die0=die;die=function(){if(outing&&outside()){leaveOuting();P.hp=maxHp();say('Regresaste a tu campamento.','#ffd7ad');return;}return die0.apply(this,arguments);};
const world0=worldGo;worldGo=function(to){
 if(outing){if(to===outing.world&&outside())return leaveOuting();return false;}
 if(to===id){
  if(!P||!faction(P)||room||root.newen227Dungeon){state='play';say('Europa está disponible desde el embarcadero colonial, en modo individual.','#ffc78a');return false;}
  if(gw!==3&&gw!==id){state='play';return false;}
  if(gw===id)return true;
  return transfer(faction(P),false);
 }
 if(outside()&&to!==3){state='play';say('El embarcadero conecta Europa con la Costa de la Resistencia.','#ffc78a');return false;}
 const from=gw;
 const r=world0.apply(this,arguments);
 if(from===id&&gw===3&&P){
  P.x=westGate.x;P.y=westGate.y+43;state='play';syncCam();save();
 }
 return r;
};
const button=document.createElement('button');button.id='europe18213Travel';button.type='button';button.hidden=true;
button.style.cssText='position:fixed;z-index:54;left:50%;bottom:168px;transform:translateX(-50%);border:1px solid #bba476;border-radius:9px;background:#272a32;color:#ffedca;padding:9px 13px;font:700 13px system-ui;touch-action:manipulation;white-space:nowrap';
document.body.appendChild(button);
function accessible(){const a=nearGate();return !!(a&&P&&!room&&!root.__newenTutorialPractice&&state==='play'&&ov.hidden&&!newenMenuPaused()&&dist(a,P)<126);}
button.onclick=()=>{if(!accessible())return;if(outing)leaveOuting();else if(nativeGate())enterOuting();else worldGo(gw===id?3:id);};
const step0=update;update=function(){
 const q=outside()&&P?{p:P,x:P.x,y:P.y}:null;
 const r=step0.apply(this,arguments);
 if(q&&P===q.p&&outside()&&state==='play'&&Math.hypot(P.x-q.x,P.y-q.y)<43&&solid(P.x,P.y)&&!solid(q.x,q.y)){
  const ax=!solid(P.x,q.y),ay=!solid(q.x,P.y);
  if(ax&&(!ay||Math.abs(P.x-q.x)>=Math.abs(P.y-q.y)))P.y=q.y;
  else if(ay)P.x=q.x;else {P.x=q.x;P.y=q.y;}
  syncCam();
 }
 const on=accessible();
 if(button.hidden===on)button.hidden=!on;
 if(on){const n=nativeGate();button.disabled=!!n&&P.lvl<10;
  const s=outing?'Volver a mi campamento':n?(P.lvl>=10?'Sendero a Europa · Templo':'Sendero a Europa · Nv 10'):gw===id?'Embarcar · Costa de la Resistencia':'Embarcar · Europa (Mundo 5)';
  if(button.textContent!==s)button.textContent=s;
 }
 // Follow the painted shoreline without treating grass as water.
 if(outside()&&P&&P.x<621)P.x=621;
 return r;
};
function map(c,w,h){
 if(!outside())return false;
 const sx=x=>x/WMAP*w,sy=y=>y/HMAP*h;
 c.fillStyle='#334832';c.fillRect(0,0,w,h);c.fillStyle='#476b80';c.fillRect(0,0,w*.09,h);
 c.strokeStyle='#9b956e';c.lineWidth=1;
 for(const r of roadPoints){c.beginPath();r.forEach(([x,y],i)=>i?c.lineTo(sx(x),sy(y)):c.moveTo(sx(x),sy(y)));c.stroke();}
 for(const t of sectors){c.fillStyle=t.trim;c.fillRect(sx(t.x)-3,sy(t.y)-3,6,6);c.fillRect(sx(t.x)-3,sy(t.y)-5,2,2);c.fillRect(sx(t.x)+1,sy(t.y)-5,2,2);}
 c.fillStyle='#ffc99e';c.beginPath();c.arc(sx(templeSite.x),sy(templeSite.y),2,0,7);c.fill();
 c.fillStyle='#ba9bdf';for(const a of stairs){c.fillRect(sx(a.x)-1,sy(a.y)-1,3,3);}
 return true;
}
root.Newen18213Europe={world:id,surface:outside,faction,spawn,villageArtReady:atlasOK,cityArtReady:castleOK,natureArtReady:natureOK,landscape:()=>({trees:planted.filter(a=>a.k<4).length,groves:planted.length,farmPlots:farmHints.length}),cityBlocked:solid,roadRoutes:()=>roadPoints.map(r=>r.map(p=>p.slice())),excursion:()=>!!outing,atlas:atlasOK,visiting:()=>!!outing,nativeGate:()=>nativeGate(),neutral:()=>({...neutralSite}),temple:()=>({...templeSite}),underground:()=>stairs.map(s=>({...s})),combatAnchor:k=>anchors[k]?({...anchors[k]}):null,paintCache:()=>({builds:groundBuilds,hits:groundHits}),ports:()=>({europe:{...seaGate},costa:{...westGate}}),towns:()=>Object.fromEntries(Object.keys(towns).map(k=>[k,spawn(k)])),districts:()=>sectors.map(t=>({name:t.name,x:t.x,y:t.y,houses:barrios355[t.style].houses.map(a=>a.slice()),roads:barrios355[t.style].roads})),cityLayout:()=>sectors.map(t=>({name:t.name,x:t.x,y:t.y,houses:cityHouses(t).map(a=>a.slice()),markets:marketPositions(t).map(a=>a.slice())})),housingScale:()=>({min:Math.min(...houses.map(a=>a[2])),max:Math.max(...houses.map(a=>a[2])),perTown:houses.length}),paint,map};
})(window);

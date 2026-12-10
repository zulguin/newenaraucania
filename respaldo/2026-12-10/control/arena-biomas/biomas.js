// Ambientaciones originales sin descargas adicionales. El rayo sólo lo resuelve el anfitrión.
const arenaBiomas=[
 ["osario","Osario de los Caídos","#24201e","#77655a","#e9cc92",0xcdb697,"Calaveras, lápidas y restos de guerreros"],
 ["cueva","Cueva del Espejo","#161524","#463d58","#b9a7f3",0xbfb2ee,"Roca oscura y cristales en la caverna"],
 ["volcan","Foso del Volcán","#2c1920","#4d2a29","#ffad52",0xffa852,"Grietas de lava y brasas en el aire"],
 ["muelle","Muelle de la Guardia","#352820","#89614a","#edce94",0xf2cf90,"Tablas, boyas y linternas del embarcadero"],
 ["mar","Ruinas Bajo el Mar","#113141","#3c6a73","#7be4e3",0x8aece1,"Corales, burbujas y reflejos de la superficie"],
 ["forja","Forja de la Cumbre","#332527","#665052","#ffc089",0xffc089,"Metal, remaches y chispas de la fragua"],
 ["bastion","Bastión de los Estandartes","#272426","#685b52","#f7cf83",0xe8bf7d,"Losa, estandartes y brasa corsaria"],
 ["hielo","Anillo de Hielo","#20303e","#527082","#b8e5ff",0xc8ecff,"Hielo agrietado y nieve en suspensión"],
 ["magia","Santuario de los Rayos","#211c42","#514179","#d4acff",0xe2bbff,"Círculos anuncian rayos al azar"]
];
const arenaBioCache=new Map(),arenaBioReduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function arenaBioRng(seed){return()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);}
function arenaBioCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function arenaBioLine(p,pts,col,w=1){
 p.strokeStyle=col;p.lineWidth=w;p.beginPath();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.stroke();
}
function arenaBioPoly(p,pts,col,edge){
 p.fillStyle=col;p.beginPath();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill();
 if(edge){p.strokeStyle=edge;p.lineWidth=2;p.stroke();}
}
function arenaBioOval(p,x,y,rx,ry,col){
 p.fillStyle=col;p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fill();
}
function arenaBioSkull(p,x,y,sz,r){
 p.save();p.translate(x,y);p.rotate(r);p.scale(sz,sz);
 arenaBioOval(p,0,0,31,21,"#0e0a08bb");
 arenaBioOval(p,0,-9,22,21,"#7e6557");
 arenaBioOval(p,0,-11,20,18,"#d8c2a0");
 arenaBioPoly(p,[[-12,-3],[12,-3],[10,16],[-8,17]],"#b7a087","#6b5148");
 arenaBioOval(p,-8,-8,6,5,"#24171b");arenaBioOval(p,8,-8,6,5,"#24171b");
 arenaBioPoly(p,[[0,-6],[4,3],[-3,3]],"#281a1b");
 for(let j=-1;j<=1;j++)arenaBioLine(p,[[j*4,9],[j*4,17]],"#5a4a40");
 arenaBioLine(p,[[-4,-28],[2,-20],[-1,-16],[4,-12]],"#776558",1.6);
 p.restore();
}
function arenaBioBone(p,x,y,r,sz=1){
 p.save();p.translate(x,y);p.rotate(r);p.scale(sz,sz);
 arenaBioOval(p,0,2,25,6,"#29191aaa");arenaBioLine(p,[[-16,0],[17,0]],"#a38c73",6);
 for(const i of [-1,1]){arenaBioOval(p,i*17,-3,4.7,4,"#c4af8f");arenaBioOval(p,i*17,3,4.7,4,"#b29b82");}
 arenaBioLine(p,[[-13,-2],[14,-2]],"#e4c99c",1.5);p.restore();
}
function arenaBioFallen(p,x,y,r,sz){
 p.save();p.translate(x,y);p.rotate(r);p.scale(sz,sz);
 arenaBioOval(p,-8,2,49,29,"#2a1922c0");
 arenaBioPoly(p,[[-31,-9],[-12,-19],[11,-12],[22,6],[6,21],[-16,17],[-24,8]],"#4e5550","#251e25");
 arenaBioPoly(p,[[-27,-8],[-11,-13],[11,-6],[16,5],[6,15],[-14,14]],"#86827c","#aa9a8e");
 for(let i=0;i<4;i++)arenaBioLine(p,[[-18+i*6,-5],[-12+i*6,5],[-14+i*6,11]],"#484747",2.8);
 arenaBioBone(p,36,-15,.7,.74);arenaBioBone(p,-7,29,-.35,.82);
 arenaBioPoly(p,[[24,12],[46,14],[57,24],[54,30],[31,29],[22,23]],"#5c5652","#a8967d");
 arenaBioSkull(p,-42,-17,.69,-.6);p.restore();
}
function arenaBioGround(d){
 const k=d[0];if(arenaBioCache.has(k))return arenaBioCache.get(k);
 const c=arenaBioCanvas(640,640),p=c.getContext("2d"),rng=arenaBioRng(19017+arenaBiomas.indexOf(d)*99);
 const g=p.createRadialGradient(320,313,72,320,320,366);g.addColorStop(0,d[3]);g.addColorStop(1,d[2]);
 p.fillStyle=g;p.fillRect(0,0,640,640);
 if(k==="muelle"){
  p.fillStyle="#133447";p.fillRect(0,0,640,640);
  for(let y=0;y<640;y+=15)arenaBioLine(p,[[8,y],[193,y-3],[441,y+1],[635,y-1]],y%2?"#63b7b747":"#304f60",2);
  for(let y=94;y<547;y+=23){
   for(let x=50-((y/23|0)%2)*36;x<592;x+=102){
    const xx=Math.max(54,x),w=Math.min(x+100,586)-xx;if(w<3)continue;
    p.fillStyle=[d[3],"#725443","#523c32","#624838"][rng()*4|0];p.fillRect(xx,y,w,21);
    arenaBioLine(p,[[xx+3,y+2],[xx+w-3,y+2]],"#e0a06d77");
    arenaBioLine(p,[[xx+7,y+9],[xx+w*.41,y+13],[xx+w-8,y+8]],"#261e2288");
    for(const j of [xx+5,xx+w-5])arenaBioOval(p,j,y+15,1.6,1.6,"#24242c");
   }
  }
 }else{
  for(let y=18,r=0;y<640;y+=42,r++)for(let x=-35+(r%2)*34;x<640;x+=72){
   const q=x+rng()*10,yy=y+rng()*7,w=60+rng()*14,h=35+rng()*7;
   arenaBioPoly(p,[[q,yy+4],[q+w*.83,yy],[q+w,yy+6],[q+w-4,yy+h],[q+3,yy+h-3]],rng()>.45?"#ffffff0d":"#07091736","#080b1855");
   arenaBioLine(p,[[q+5,yy+6],[q+w*.79,yy+3]],"#fff5dc22");
  }
 }
 for(let i=0;i<3900;i++){
  const x=rng()*640,y=rng()*640;p.fillStyle=i%2?"#ffffff13":"#00000027";p.fillRect(x,y,1+rng()*3,1+rng()*1.5);
 }
 if(["volcan","hielo","forja"].includes(k)){
  for(let i=0;i<22;i++){
   const a=i/22*Math.PI*2,L=260+(i%3)*12,x=320+Math.cos(a)*L,y=320+Math.sin(a)*L,pts=[[x,y]];
   for(let j=1;j<7;j++){const l=L-j*(6+rng()*3);pts.push([320+Math.cos(a+(rng()-.5)*.18)*l,320+Math.sin(a+(rng()-.5)*.14)*l]);}
   arenaBioLine(p,pts,k==="hielo"?"#0e2438":"#201019",8);
   arenaBioLine(p,pts,k==="hielo"?"#8ce4fca1":"#e35332",4);
   arenaBioLine(p,pts,k==="hielo"?"#def9ff":"#ffb85a",1.35);
  }
 }
 if(k==="osario"){
  for(let j=0;j<12;j++){
   const ang=j/12*Math.PI*2,x=320+Math.cos(ang)*260,y=320+Math.sin(ang)*249;
   if(j%3===0){arenaBioFallen(p,x,y,ang+.85,.85);continue;}
   arenaBioOval(p,x,y,31,20,"#411c256a");arenaBioSkull(p,x-4,y,.53,ang);
   arenaBioBone(p,x+21,y+5,ang+.7,.8);arenaBioBone(p,x+13,y-13,ang-.5,.66);

  }
 }
 if(k==="mar"){
  p.save();p.globalCompositeOperation="screen";
  for(let j=0;j<89;j++){
   let x=rng()*640,y=rng()*640;arenaBioLine(p,[[x-12,y-7],[x,y],[x+15,y-5],[x+25,y+5],[x+44,y-8]],j%3?"#37928c72":"#7feef087",j%3?1.3:2.3);
  }p.restore();
 }
 p.save();p.translate(320,320);
 for(let j=0;j<3;j++){
  p.beginPath();p.ellipse(0,0,284-j*9,284-j*9,0,0,Math.PI*2);p.lineWidth=j===0?3:1.2;p.strokeStyle=j===1?"#100e15a3":d[4]+"88";p.stroke();
 }
 if(k==="magia"||k==="cueva"){
  for(const r of [76,116,170,224]){
   p.strokeStyle=d[4]+"79";p.lineWidth=r===170?2.5:1.2;p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.stroke();
  }
  for(let j=0;j<8;j++){
   p.save();p.rotate(j*Math.PI/4);arenaBioLine(p,[[0,86],[-32,192],[0,229],[32,192],[0,86]],d[4]+"61",2);
   arenaBioLine(p,[[0,214],[19,249],[0,267],[-19,249],[0,214]],d[4],2);p.restore();
  }
 }
 p.restore();
 const cover=arenaBioCanvas(640,640),cp=cover.getContext("2d");cp.drawImage(c,0,0);
 const edge=p.createRadialGradient(320,320,291,320,320,318);
 edge.addColorStop(0,"#000");edge.addColorStop(1,"#0000");
 p.globalCompositeOperation="destination-in";p.fillStyle=edge;p.fillRect(0,0,640,640);p.globalCompositeOperation="source-over";
 const map=new ce(c);map.colorSpace=Ut;map.userData={cover};arenaBioCache.set(k,map);return map;
}
function arenaBioRelief(k,variant){
 const key=k+variant+"sprite";if(arenaBioCache.has(key))return arenaBioCache.get(key);
 const c=arenaBioCanvas(148,166),p=c.getContext("2d");
 arenaBioOval(p,74,146,57,15,"#10132377");
 if(k==="osario"){
  arenaBioPoly(p,[[36,145],[39,55],[61,35],[98,38],[115,62],[118,144]],"#464047","#211a20");
  arenaBioPoly(p,[[44,141],[47,62],[64,45],[94,48],[106,65],[109,139]],"#6a6160","#94837c");
  arenaBioLine(p,[[68,63],[89,65],[87,73],[61,75]],"#382d31",2);
  arenaBioSkull(p,50,141,.9,-.18);arenaBioBone(p,99,141,-.15,.9);arenaBioBone(p,106,150,.47);
 }else if(k==="muelle"||k==="bastion"){
  arenaBioPoly(p,[[37,147],[57,130],[81,140],[92,153]],"#685140","#ad8966");
  arenaBioPoly(p,[[58,143],[59,33],[76,23],[88,32],[84,143]],"#503e36","#a47d60");
  arenaBioLine(p,[[63,40],[76,36],[91,40],[103,53]],"#b69a76",4);
  if(k==="muelle"){
   const g=p.createRadialGradient(104,69,3,104,69,28);g.addColorStop(0,"#ffca73d6");g.addColorStop(1,"#ff9c3a00");arenaBioOval(p,104,69,29,29,g);
   arenaBioPoly(p,[[95,58],[113,56],[115,76],[94,78]],"#efb563","#ad783e");
   arenaBioLine(p,[[91,58],[105,48],[117,57],[91,58]],"#513c31",4);
   arenaBioLine(p,[[101,62],[101,76]],"#794848",2);
  }else{
   arenaBioPoly(p,[[76,39],[127,45],[128,101],[104,87],[78,99]],"#9c4446","#e9af72");
   arenaBioPoly(p,[[102,48],[113,64],[103,75],[93,62]],"#ead298");
  }
 }else if(k==="mar"){
  p.lineCap="round";
  for(const [x,y,hue] of [[48,129,"#d47785"],[79,118,"#dc9a6e"],[105,127,"#a376b6"]]){
   arenaBioLine(p,[[72,146],[x,136],[x-4,y-37]],hue,9);
   arenaBioLine(p,[[x,136],[x+15,116],[x+11,y-19]],hue,6);
   arenaBioLine(p,[[x-1,115],[x-17,103],[x-17,y-25]],hue,5);
  }
  arenaBioPoly(p,[[27,145],[43,124],[65,131],[77,122],[102,136],[129,142],[110,152]],"#52666d","#b2c1a9");
 }else{
  const d=arenaBiomas.find(a=>a[0]===k);
  const tri=(x,y,h,w)=>{arenaBioPoly(p,[[x-w,y],[x-w*.56,y-h*.7],[x+3,y-h],[x+w*.73,y-h*.66],[x+w,y-3]],d[3],d[4]+"9a");
   arenaBioPoly(p,[[x-w*.2,y],[x+3,y-h],[x+w*.73,y-h*.66],[x+w,y-3]],d[4]+"57");
   arenaBioLine(p,[[x+3,y-h],[x-7,y-8]],d[4]+"c0",1.5);};
  if(k==="cueva"||k==="hielo"||k==="magia"){tri(70,147,115+(variant%2)*13,29);tri(43,148,68,18);tri(109,145,52,21);}
  else{arenaBioPoly(p,[[31,143],[46,118],[53,91],[81,97],[96,111],[120,141]],d[3],d[2]);
   arenaBioLine(p,[[48,133],[64,118],[73,123],[90,103],[100,116]],d[4],3.4);}
 }
 const tex=new ce(c);tex.colorSpace=Ut;arenaBioCache.set(key,tex);return tex;
}
function arenaBioMesh(a,mesh){ht.add(mesh);a.biomaMeshes.push(mesh);return mesh;}
function arenaBioStart(a){
 const d=arenaBiomas[kp.indexOf(a.config.size)*3+a.config.layout];
 a.bioma=d;a.biomaMeshes=[];a.biomaBits=[];
 // Low-profile mesh follows the existing terrain; it doesn't touch collision.
 const verts=[],uv=[],idx=[],N=30;
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const u=i/N,v=j/N,x=a.x+(u*2-1)*a.rx*1.12,z=a.z+(v*2-1)*a.rz*1.12;
  verts.push(x,yA(x,z)+.058,z);uv.push(u,1-v);
  if(i<N&&j<N){const l=j*(N+1)+i;idx.push(l,l+N+1,l+1,l+1,l+N+1,l+N+2);}
 }
 const geom=new Yt().setAttribute("position",new Dt(verts,3)).setAttribute("uv",new Dt(uv,2)).setIndex(idx);
 arenaBioMesh(a,new ot(geom,new Ht({map:arenaBioGround(d),side:yt,transparent:true,alphaTest:.15,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})));
 for(const c of a.cover){c.wall.material.color.setHex(d[5]);}
 const k=d[0],num=a.config.size===1?10:14,rng=arenaBioRng(425+k.length);
 for(let j=0;j<num;j++){
  const ang=(j+.35)/num*Math.PI*2,x=a.x+Math.cos(ang)*a.rx*.93,z=a.z+Math.sin(ang)*a.rz*.94;
  const spr=new Vt(new wt({map:arenaBioRelief(k,j%2),transparent:true,alphaTest:.14,toneMapped:false,depthWrite:false}));
  spr.center.set(.5,.14);spr.position.set(x,yA(x,z)+.12,z);const s=1.35+rng()*.65;spr.scale.set(s,s*1.12,1);arenaBioMesh(a,spr);
 }
 for(let j=0;j<14;j++){
  const ring=k==="mar"||k==="magia";
  const dot=arenaBioMesh(a,new ot(new pi(ring?.69:.05,1,ring?9:5),new Ht({color:d[5],transparent:true,opacity:.5,depthWrite:false,side:yt,toneMapped:false})));
  a.biomaBits.push({dot,x:(rng()-.5)*1.6*a.rx,z:(rng()-.5)*1.55*a.rz,p:rng(),s:.036+rng()*.075});
 }
 if(k==="mar"){
  let tex=arenaBioCache.get("pez");
  if(!tex){
   const c=arenaBioCanvas(112,38),p=c.getContext("2d");
   arenaBioPoly(p,[[15,19],[34,10],[67,9],[96,20],[70,30],[40,31],[26,27],[3,33],[10,20],[2,5]],"#8ed1d393","#a0dbda8a");
   arenaBioOval(p,82,18,1.5,1.5,"#163039");tex=new ce(c);tex.colorSpace=Ut;arenaBioCache.set("pez",tex);
  }
  a.fish=[];
  for(let j=0;j<6;j++){
   const f=new Vt(new wt({map:tex,transparent:true,depthWrite:false,opacity:.62,toneMapped:false}));
   f.scale.set(.5+j*.07,.18+j*.023,1);a.fish.push(arenaBioMesh(a,f));
  }
 }
 if(k==="magia")arenaRayoStart(a);
}
function arenaBioClear(a){
 if(!a?.biomaMeshes)return;
 for(const m of a.biomaMeshes){
  ht.remove(m);m.geometry?.dispose?.();m.material?.dispose?.();
 }
 a.biomaMeshes.length=0;
}
function arenaRayoStart(a){
 const g=new pi(.95,1,44),r=2.0;
 const warn=arenaBioMesh(a,new ot(g,new Ht({color:0xffe5a0,side:yt,transparent:true,opacity:.94,depthWrite:false,toneMapped:false})));
 warn.rotation.x=-Math.PI/2;warn.scale.setScalar(r);warn.renderOrder=6;warn.visible=false;
 const fill=arenaBioMesh(a,new ot(new pi(.02,1,44),new Ht({color:0xe8aeff,side:yt,transparent:true,opacity:.16,depthWrite:false,toneMapped:false})));
 fill.rotation.x=-Math.PI/2;fill.renderOrder=5;fill.scale.setScalar(r);fill.visible=false;
 const sign=arenaBioMesh(a,Pg("⚡ RAYO · SAL DEL CÍRCULO",0xffe6a1,3.6));sign.visible=false;
 const p=new Yt();p.setAttribute("position",new Dt([-.41,5.6,0,-.03,5.6,0,.68,3.83,0,1.04,3.83,0,-.45,2.64,0,-.14,2.64,0,.03,.12,0,.13,.12,0],3));p.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6,5,7,6]);
 const beam=arenaBioMesh(a,new ot(p,new Ht({color:0xfdf3ff,side:yt,depthWrite:false,toneMapped:false})));beam.visible=false;beam.renderOrder=7;
 const slots=[[0,0],[-.49,0],[.49,0],[0,-.53],[0,.53],[-.32,-.44],[.32,.44],[-.32,.44],[.32,-.44]].map(([x,z])=>[x*a.rx,z*a.rz]).filter(([x,z])=>a.cover.every(c=>Math.hypot(x+a.x-c.x,z+a.z-c.z)>c.r+.48));
 a.rayo={warn,fill,beam,sign,slots,r,next:6.5,until:0,flash:0,idx:-1,count:0,affected:0};
}
function arenaRayoCenter(a,h){const [dx,dz]=h.slots[h.idx]??[0,0];return [a.x+dx,a.z+dz];}
function arenaRayoTick(a){
 const h=a.rayo;if(!h)return;
 if(!a.guest&&!a.outcome&&!a.awaiting&&arenaRoundNow(a)>0){
  if(h.until&&pA>=h.until){
   h.until=0;h.flash=pA+.48;h.affected=0;const [x,z]=arenaRayoCenter(a,h);
   for(const u of a.units){
    if(u.hp<=0||Math.hypot(u.sp.position.x-x,u.sp.position.z-z)>h.r)continue;
    const before=u.hp;u.hp=Math.max(0,u.hp-11);u.hit=.19;h.affected++;
    if(u===a.me){fA=u.hp;arenaMarca(a,null,u,before-u.hp);if(!u.hp){Mt=null;qt.set(0,0,0);}}
    if(!u.hp){u.eligible=false;u.pending=null;u.velocity?.set(0,0,0);}
   }
   h.next=pA+7.8;
   // A simultaneous neutral knockout is a draw, not a team-order tie break.
   if(!a.units.some(u=>u.team==="a"&&u.hp>0)&&!a.units.some(u=>u.team==="b"&&u.hp>0))Ik("draw");else pk();
  }else if(!h.until&&pA>=h.next&&h.slots.length>1){
   const eligible=h.slots.map((_,i)=>i).filter(i=>i!==h.idx);
   h.idx=eligible[Math.floor(Math.random()*eligible.length)];h.until=pA+1.45;h.count++;
  }
 }
 const alert=!a.outcome&&h.until>pA,land=!a.outcome&&h.flash>pA,[x,z]=arenaRayoCenter(a,h),y=yA(x,z);
 h.warn.visible=alert||land;h.fill.visible=alert||land;h.beam.visible=land;h.sign.visible=alert;
 if(alert||land){
  h.warn.position.set(x,y+.17,z);h.fill.position.set(x,y+.16,z);h.sign.position.set(x,y+.65,z);
  h.beam.position.set(x,y,z);h.warn.material.opacity=alert?.96:.77;h.fill.material.opacity=alert?.24:.34;
  if(land&&arenaBioReduced.matches)h.beam.visible=false;
  if(land)h.beam.rotation.y=Math.atan2(ut.position.x-x,ut.position.z-z);
 }
}
function arenaBioTick(a){
 arenaRayoTick(a);
 if(!a.biomaBits)return;
 const k=a.bioma[0],limit=tt<35?6:14,reduced=arenaBioReduced.matches;
 for(const [i,f] of (a.fish||[]).entries()){
  f.visible=!reduced&&Rt.state().on;
  if(f.visible){const phase=(pA*.115+i*.12)%1,xx=a.x+(phase-.5)*a.rx*2.05,zz=a.z-a.rz*.72+Math.sin(pA*.65+i*.6)*.28+i*.19;
   f.position.set(xx,yA(xx,zz)+.48+i*.08,zz);f.material.opacity=Math.sin(phase*Math.PI)*.62;}
 }
 for(let i=0;i<a.biomaBits.length;i++){
  const {dot,x,z,p,s}=a.biomaBits[i],t=(p+pA*s*2)%1;
  dot.visible=!reduced&&i<limit&&Rt.state().on;
  if(!dot.visible)continue;
  const xx=a.x+x+Math.sin(t*7+i)*.30,zz=a.z+z+Math.cos(t*5+i)*.24;
  dot.position.set(xx,yA(xx,zz)+.27+(k==="hielo"?1-t:t)*3.3,zz);
  dot.rotation.y=.55;dot.scale.setScalar((k==="mar"?.10:.041)+t*(k==="mar"?.23:.09));dot.material.opacity=Math.sin(t*Math.PI)*.55;
 }
}
function arenaRayoRead(a,raw){
 const h=a.rayo;if(!h||!raw||!Number.isInteger(raw.idx)||raw.idx< -1||raw.idx>=h.slots.length)return;
 h.idx=raw.idx;for(const k of ["until","flash"])if(Number.isFinite(raw[k]))h[k]=_n(raw[k],0,pA+2,0);
}

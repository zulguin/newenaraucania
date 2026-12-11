// Pintura procedural del probador de espalda. No reemplaza equipo ni recompensas.
const phantomStyles=new Set(["phantom-pvp","phantom-wings","phantom-royal"]);
function phantomPath(c,ops){
 c.beginPath();for (const [op,...a] of ops)c[op](...a);c.closePath();
}
function phantomStar(c,x,y,s,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.beginPath();
 for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,r=i%2?s*.31:s; c[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);}
 c.closePath();c.fill();c.restore();
}
function newenPhantomDraw(c,t,id,{low=false,face=1,angle="game",mounted=false,anchor=null}={}){
 if(!phantomStyles.has(id))return false;
 const flank=angle==="left"||angle==="right"||angle==="game"||angle.startsWith("diagonal");
 const side=angle==="left"?-1:angle==="right"?1:anchor?.away??-face;
 const sway=Math.sin(t*3.1), ease=.85+.15*Math.cos(t*2.8);
 const x=anchor?.torsoX??128,y=Math.max(87,Math.min(148,(anchor?.shoulder??110)+5));
 c.save();c.translate(x+(flank?side*(id==="phantom-royal"?36:24):0),y);
 c.globalAlpha*=mounted?.57:1;
 const scale=mounted?.84:1;c.scale(scale,scale);c.lineJoin="round";c.lineCap="round";

 if(id==="phantom-pvp"){
  const rx=flank?36:58,ry=flank?53:48;
  c.translate(flank?side*20:0,18+2.3*sway);c.rotate(flank?side*.23:.05*sway);
  const mist=c.createRadialGradient(0,-10,8,0,0,ry*1.38);
  mist.addColorStop(0,"rgba(162,119,255,.10)");mist.addColorStop(.64,"rgba(85,35,184,.38)");mist.addColorStop(1,"rgba(41,17,83,0)");
  c.fillStyle=mist;c.fillRect(-93,-91,186,182);
  c.strokeStyle="#130920";c.lineWidth=12;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke();
  const edge=c.createLinearGradient(0,-ry,0,ry);edge.addColorStop(0,"#eef4ff");edge.addColorStop(.35,"#bc93ff");edge.addColorStop(.72,"#643fb8");edge.addColorStop(1,"#d19dfc");
  c.strokeStyle=edge;c.lineWidth=5;c.stroke();
  c.strokeStyle="rgba(169,149,255,.62)";c.lineWidth=1.1;c.beginPath();c.ellipse(0,0,rx+9,ry+7,0,t*.9,t*.9+Math.PI*1.78);c.stroke();
  c.beginPath();c.ellipse(0,0,rx-8,ry-7,0,-t*.5,-t*.5+Math.PI*1.1);c.stroke();
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6, lx=Math.cos(a)*(rx+1),ly=Math.sin(a)*(ry+1);
   c.save();c.translate(lx,ly);c.rotate(a+Math.PI/2);c.fillStyle=i%3===0?"#e6d9ff":"#9f79e0";
   c.beginPath();c.moveTo(0,-(i%3===0?10:5));c.lineTo(4,0);c.lineTo(0,5);c.lineTo(-4,0);c.fill();c.restore();
  }
  c.fillStyle="#f7e4ff";phantomStar(c,0,-ry-12,11,.13*t);
  for(let i=0;i<(low?3:7);i++){
   const a=t*(i%2?.72:-.57)+i*2.39996;
   c.fillStyle=i%2?"rgba(231,233,255,.88)":"rgba(142,204,255,.70)";
   phantomStar(c,Math.cos(a)*(rx+13+i%3*4),Math.sin(a)*(ry+12),2.1+(i%3),a);
  }
 }

 // Phantom: conserva el perfil y aleteo originales; cada pluma tiene volumen propio.
 if(id==="phantom-wings"){
  c.translate(flank?side*7:0,14);
  const outer=[["moveTo",9,16],["bezierCurveTo",30,-3,25,-59,99,-74],["bezierCurveTo",92,-58,81,-51,74,-47],["bezierCurveTo",95,-50,99,-61,111,-66],["bezierCurveTo",108,-43,90,-30,72,-22],["quadraticCurveTo",95,-24,104,-41],["bezierCurveTo",98,-8,76,5,52,9],["quadraticCurveTo",74,12,86,-1],["bezierCurveTo",76,26,52,42,29,33],["quadraticCurveTo",11,36,9,16]];
  // Cada fila va de la pluma inferior a la superior, para que se solapen como tejas.
  const primary=[[17,24,50,32,7],[23,23,71,17,8],[23,17,86,1,8.5],[27,11,97,-15,9],[24,4,106,-35,10],[30,-3,101,-46,9],[28,-13,111,-64,9],[27,-17,93,-69,9.5],[25,-24,77,-62,7]];
  const secondary=[[12,25,40,28,6],[16,19,54,19,7],[19,14,62,8,7.5],[20,7,71,-7,8],[21,-2,76,-24,7.5],[24,-11,77,-39,6.5],[25,-20,72,-51,5.5]];
  const overlaps=[[12,18,31,20,5],[15,12,40,10,5.8],[18,8,47,1,5.7],[20,1,51,-12,5.7],[22,-6,57,-23,5.3],[22,-13,57,-33,4.8]];
  // Dibuja dos valvas distintas, un raquis curvado y estrías en tonos azules.
  function feather([ax,ay,bx,by,w],layer,i){
   const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),hand=i%3===0?1:-1;
   c.save();c.translate(ax,ay);c.rotate(Math.atan2(dy,dx));
   const arc=w*(.31+hand*.06), l=len, width=w*(1+sway*.016);
   const mid=arc*.93, edge=layer===0?.83:.71;
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.18,-width*.83,l*.59,-width+mid,l,arc);
   c.bezierCurveTo(l*.89,arc+width*.38,l*.66,arc+width*.41,l*.49,arc+width*.43);
   c.quadraticCurveTo(l*.28,arc+width*.47,0,0);c.closePath();
   const tint=c.createLinearGradient(0,width,l*.92,-width*.42);
   tint.addColorStop(0,"rgba(40,30,88,.84)");
   tint.addColorStop(.35,layer===0?"rgba(87,84,164,.84)":"rgba(73,91,171,.89)");
   tint.addColorStop(.65,"rgba(115,149,218,.77)");
   tint.addColorStop(1,"rgba(172,220,252,.65)");
   c.fillStyle=tint;c.fill();c.strokeStyle=layer===0?"rgba(50,39,103,.79)":"rgba(58,56,130,.82)";c.lineWidth=layer===0?1.14:.82;c.stroke();
   c.save();c.clip();
   // El lado inferior queda en sombra y el superior recibe una luz cian discreta.
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.43,arc*.40,l,arc);
   c.lineTo(l,width*1.25);c.lineTo(0,width*1.32);c.closePath();c.fillStyle="rgba(24,33,85,.23)";c.fill();
   if(!low&&layer<2){
    for(let j=1;j<=5;j++){
     const f=.18+j*.10, sx=f*l,sy=arc*f;
     c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+w*.74,sy-width*.25,sx+w*1.58,sy-width*.73);
     c.strokeStyle=j%2?"rgba(186,225,252,.24)":"rgba(102,116,197,.43)";c.lineWidth=.48;c.stroke();
     c.beginPath();c.moveTo(sx+1,sy+.6);c.quadraticCurveTo(sx+w*.95,sy+width*.38,sx+w*1.52,sy+width*.59);
     c.strokeStyle="rgba(151,177,234,.27)";c.stroke();
    }
   }
   c.restore();
   c.beginPath();c.moveTo(l*.10,arc*.09);c.quadraticCurveTo(l*.43,arc*.40,l*edge,arc*.91);c.strokeStyle=layer===0?"rgba(176,219,249,.67)":"rgba(172,212,246,.62)";c.lineWidth=layer===0?1.15:.89;c.stroke();
   c.beginPath();c.moveTo(l*.28,-width*.55);c.quadraticCurveTo(l*.59,-width+mid,l*.91,arc-width*.19);c.strokeStyle="rgba(178,218,252,.38)";c.lineWidth=.72;c.stroke();
   if(!low&&layer===0&&i%3===1){
    c.fillStyle="rgba(189,223,255,.52)";phantomStar(c,l*.73,arc-width*.19,1.95,.12);
   }
   c.restore();
  }
  for(const dir of [-1,1]){
   c.save();c.scale(dir*(flank&&dir!==side?.72:1),1);c.rotate(dir*(.08+sway*.11));if(flank&&dir!==side)c.globalAlpha*=.68;
   const veil=c.createLinearGradient(9,44,108,-62);
   veil.addColorStop(0,"rgba(45,31,92,.93)");veil.addColorStop(.45,"rgba(116,124,213,.77)");veil.addColorStop(.79,"rgba(164,218,255,.69)");veil.addColorStop(1,"rgba(225,249,255,.36)");
   phantomPath(c,outer);c.fillStyle=veil;c.fill();
   c.save();c.clip();
   for(let i=0;i<primary.length;i++) feather(primary[i],0,i);
   for(let i=0;i<secondary.length;i++) if(!low||i%2===0)feather(secondary[i],1,i);
   if(!low)for(let i=0;i<overlaps.length;i++)feather(overlaps[i],2,i);
   c.restore();
   phantomPath(c,outer);c.strokeStyle="rgba(171,218,252,.77)";c.lineWidth=1.6;c.stroke();
   c.fillStyle="rgba(184,223,255,.78)";phantomStar(c,79,-43,3.7+.46*sway,.12);
   if(!low){for(let i=0;i<4;i++){
    c.fillStyle="rgba(169,199,255,.55)";phantomStar(c,64+i*12,14+i*4+sway*(4+i),2.2+(i%2));
   }}
   c.restore();
  }
 }

 if(id==="phantom-royal"){
  c.translate(flank?side*16:17,1);c.rotate(flank?side*-.065:-.036);
  const d=9*sway, w=flank?57:62;
  const shape=[["moveTo",-37,-13],["quadraticCurveTo",1,-3,35,-12],["bezierCurveTo",31,25,w+d,101,w+13+d,160],["bezierCurveTo",41+d,154,26+d,188,4+d,170],["bezierCurveTo",-16+d,158,-30+d,180,-54+d,170],["bezierCurveTo",-46+d,93,-34,45,-37,-13]];
  phantomPath(c,shape);
  const satin=c.createLinearGradient(-w,-11,w,151);
  satin.addColorStop(0,"rgba(22,25,70,.88)");satin.addColorStop(.37,"rgba(40,51,132,.83)");satin.addColorStop(.63,"rgba(105,94,205,.70)");satin.addColorStop(1,"rgba(95,133,234,.46)");
  c.fillStyle=satin;c.fill();c.strokeStyle="rgba(255,221,162,.78)";c.lineWidth=3;c.stroke();
  c.save();c.clip();
  c.strokeStyle="rgba(231,206,165,.53)";c.lineWidth=1;
  for(let k=0;k<7;k++){const a=-32+k*11;c.beginPath();c.moveTo(a,-8);c.bezierCurveTo(a+12,49,a+d*1.1,112,a*1.32+d,170);c.stroke();}
  const stars=[[-18,17,4],[15,27,4.5],[-27,63,3],[5,58,8],[30,75,5],[-14,95,5],[31,113,3],[0,125,4],[-37,136,2],[37,144,5],[21,159,3]];
  for(let i=0;i<(low?7:stars.length);i++){
   const [a,b,z]=stars[i];c.fillStyle=i%3===0?"#ffe3a8":"#e1eaff";phantomStar(c,a+d*b/170,b,z*(.82+.18*ease),.15);
  }
  c.restore();c.fillStyle="#ffe0ac";phantomStar(c,-33,-10,6);phantomStar(c,32,-10,6);
  c.strokeStyle="rgba(255,226,173,.77)";c.lineWidth=2.3;c.beginPath();c.moveTo(-37,-13);c.quadraticCurveTo(1,11,35,-12);c.stroke();
 }
 c.restore();return true;
}

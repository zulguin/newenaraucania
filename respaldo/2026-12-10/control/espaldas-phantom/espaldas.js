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

 if(id==="phantom-wings"){
  c.translate(flank?side*7:0,14);
  for (const dir of [-1,1]){
   c.save();c.scale(dir*(flank&&dir!==side?.72:1),1);c.rotate(dir*(.08+sway*.11));if(flank&&dir!==side)c.globalAlpha*=.68;
   const veil=c.createLinearGradient(9,44,108,-62);
   veil.addColorStop(0,"rgba(45,31,92,.93)");veil.addColorStop(.45,"rgba(116,124,213,.77)");veil.addColorStop(.79,"rgba(164,218,255,.69)");veil.addColorStop(1,"rgba(225,249,255,.36)");
   const outer=[["moveTo",9,16],["bezierCurveTo",30,-3,25,-59,99,-74],["bezierCurveTo",92,-58,81,-51,74,-47],["bezierCurveTo",95,-50,99,-61,111,-66],["bezierCurveTo",108,-43,90,-30,72,-22],["quadraticCurveTo",95,-24,104,-41],["bezierCurveTo",98,-8,76,5,52,9],["quadraticCurveTo",74,12,86,-1],["bezierCurveTo",76,26,52,42,29,33],["quadraticCurveTo",11,36,9,16]];
   phantomPath(c,outer);c.fillStyle=veil;c.fill();c.lineWidth=2.1;c.strokeStyle="rgba(190,239,255,.82)";c.stroke();
   c.save();c.clip();c.lineWidth=1.6;
   for(let i=0;i<(low?5:9);i++){
    c.strokeStyle=i%2?"rgba(247,251,255,.48)":"rgba(169,200,255,.59)";
    c.beginPath();c.moveTo(14+i*2,25-i*2);c.bezierCurveTo(48+i,19-i*3,56+i*5,-15-i*3,98+i*2,-69+i*10);c.stroke();
   }
   c.restore();c.fillStyle="#e3f9ff";phantomStar(c,67,-39,6*t%1+4);
   c.fillStyle="rgba(171,226,255,.63)";phantomStar(c,89,-57,3.7);
   if(!low){for(let i=0;i<4;i++){c.fillStyle="rgba(169,199,255,.60)";phantomStar(c,64+i*12,14+i*4+sway*(4+i),2.2+(i%2));}}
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

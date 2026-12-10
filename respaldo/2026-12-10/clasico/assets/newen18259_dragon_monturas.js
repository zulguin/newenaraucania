/* Newen .259 · mounted adult dragons. The existing boss atlases and growth saves stay intact. */
(function(root){'use strict';
const fire='n257Dragon',ice='n257Frost',ids=new Set([fire,ice]),TAU=Math.PI*2;
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const config={
 [fire]:{name:'Aliento de Fuego',icon:'🔥',style:'adultFire',range:261,arc:.86,mult:1.78,level:.65,push:15,color:'#ff8250',cooldown:485},
 [ice]:{name:'Bola de Nieve',icon:'❄️',style:'adultSnow',range:282,radius:47,mult:1.80,level:.66,push:25,color:'#8bdfff',cooldown:465}
};
const poseFrames={
 [fire]:[[10,-137],[5,-142],[21,-150],[3,-134]],
 [ice]:[[9,-136],[3,-137],[18,-148],[2,-131]]
};
const rank=(a,id)=>root.Newen18257Dragones?.rank(a,id)||1;
const mature=(a,id=a?.tribeMount)=>ids.has(id)&&rank(a,id)===3;
function cfg(id,a,base){return mature(a,id)?config[id]:base;}
function rig(a,moving,phase){
 const id=a?.tribeMount;if(!ids.has(id))return null;
 const r=rank(a,id),adult=r===3,elapsed=48-(Number(a.mountAttackAnim)||0),cast=elapsed<48;
 const s=r===1?.48:r===2?.61:id===ice?.82:.88;
 const frame=cast?(elapsed<6?1:elapsed<29?2:3):moving?(Math.floor(phase*2)%2?1:3):0;
 const bob=Math.sin(phase)*(moving?2.5:1.0),base=9;
 const [ax,ay]=poseFrames[id][frame],face=a.fx<0?-1:1;
 return {id,rank:r,adult,frame,s,bob,dy:base+bob,face,ax,ay,riderX:ax*s*face,riderY:base+bob+ay*s+(adult?16:14)};
}
function saddle(c,p){
 const cold=p.id===ice,adult=p.adult;
 const dark=cold?'#1e2b43':'#351e27',edge=cold?'#a2d8eb':'#ddaa73',hi=cold?'#ebffff':'#ffe0a3';
 c.save();try{
 c.translate(p.ax,p.ay);c.rotate(p.frame===2?-.075:.025);
 const g=c.createLinearGradient(0,-14,3,25);
 g.addColorStop(0,cold?'#7194b1':'#a77251');g.addColorStop(.46,cold?'#384d63':'#54303a');g.addColorStop(1,dark);
 c.fillStyle=g;c.strokeStyle=dark;c.lineWidth=3.6;
 c.beginPath();c.moveTo(-32,4);c.quadraticCurveTo(-27,-11,-17,-10);c.quadraticCurveTo(-4,-6,11,-9);c.quadraticCurveTo(22,-16,28,-8);c.lineTo(34,2);c.lineTo(19,16);c.quadraticCurveTo(2,17,-19,25);c.closePath();c.fill();c.stroke();
 c.strokeStyle=edge;c.lineWidth=1.8;c.beginPath();c.moveTo(-27,4);c.quadraticCurveTo(-12,-4,10,-4);c.quadraticCurveTo(23,-12,28,-4);c.stroke();
 c.strokeStyle=dark;c.lineWidth=6;c.beginPath();c.moveTo(-10,10);c.quadraticCurveTo(-1,30,-4,43);c.stroke();
 c.strokeStyle=edge;c.lineWidth=2;c.stroke();c.strokeRect(-10,40,13,8);
 c.fillStyle=hi;for(const [xx,yy] of [[-20,11],[-16,15],[17,9],[22,4]])c.fillRect(xx,yy,2.7,2.7);
 if(adult){
  c.fillStyle=cold?'#4c92ad':'#b74834';c.strokeStyle=edge;c.lineWidth=1.1;c.beginPath();
  c.moveTo(12,13);c.lineTo(23,12);c.lineTo(20,28);c.lineTo(14,34);c.lineTo(10,27);c.closePath();c.fill();c.stroke();
 }
 }finally{c.restore();}
}
function front(c,p){
 if(!p?.adult)return;
 c.save();try{
  const cold=p.id===ice,edge=cold?'#a7ddf0':'#eab985';
  c.scale(p.face,1);
  // Near stirrup remains in front of the rider, far leather stays behind their leg.
  c.strokeStyle=cold?'#273a52':'#392327';c.lineWidth=2.9;c.beginPath();
  c.moveTo(-6,1);c.quadraticCurveTo(-9,8,-6,15);c.stroke();
  c.strokeStyle=edge;c.lineWidth=1.18;c.stroke();c.beginPath();c.roundRect(-10,13,9,6,2);c.stroke();
 }finally{c.restore();}
}
function puff(c,x,y,r,col,alpha){c.save();c.globalAlpha*=alpha;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
function mouth(id){
 // Ground collision and the mouth's art anchors are separate coordinate spaces.
 const s=id===ice?.82:.88;
 return id===ice?[109*s*.78,-159*s*.78]:[121*s*.78,-151*s*.78];
}
function snowWorld(c){
 const u=clip((c.age-9)/25),d=62+(c.cfg.range-62)*u;
 return {x:c.x+c.dx*d,y:c.y+c.dy*d,d,u};
}
function specialStep(c,ents,valid,hit){
 const a=c.cfg;
 if(a.style==='adultFire'){
  if(c.age>=8&&c.age<=30){
   const u=clip((c.age-7)/14),distance=a.range*u;
   for(const e of ents)if(valid(e)){
    const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy),along=dx*c.dx+dy*c.dy;
    if(d<=distance+9*(e.sz||1)&&along>=-1&&(d<1||along/d>=a.arc))hit(c,e);
   }
  }
  return true;
 }
 if(a.style!=='adultSnow')return false;
 if(c.age<9||c.snowBreak)return true;
 const p=snowWorld(c),last=c.snowLast||{x:c.x,y:c.y},tx=p.x-last.x,ty=p.y-last.y,t2=tx*tx+ty*ty||1;
 let found=null;
 for(const e of ents)if(valid(e)){
  const t=clip(((e.x-last.x)*tx+(e.y-last.y)*ty)/t2),x=last.x+tx*t,y=last.y+ty*t;
  if(Math.hypot(e.x-x,e.y-y)<17+4*(e.sz||1)&&(!found||t<found.t))found={t,x,y};
 }
 c.snowLast=p;
 if(found||p.u>=1){
  const q=found||p;c.snowBreak={x:q.x,y:q.y,age:c.age};
  for(const e of ents)if(valid(e)&&Math.hypot(e.x-q.x,e.y-q.y)<=a.radius+4*(e.sz||1))hit(c,e);
 }
 return true;
}
function stroke(c,p,col,w,alpha=1){c.save();c.globalAlpha*=alpha;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();}
function ink296(c,key,x,y,u,size){
 const g=root.newen222GraphicsEffective?.(),V=root.Newen18273VFX;
 if(!V||g?.combat===0||g?.preset==='low'||g?.surfacePreset==='low')return false;
 V.warm?.([key]);return (V.paintMount||V.paint)?.(c,key,x,y,clip(u,0,.99),size,0,.82)||false;
}
function cone(c,age,len){
 const u=clip((age-7)/14),d=len*u,fade=1-clip((age-30)/16);
 if(!u||!fade)return;
 const hot=c.createLinearGradient(0,0,Math.max(1,d),0);hot.addColorStop(0,'#fff0af');hot.addColorStop(.24,'#ffae55');hot.addColorStop(.66,'#f36536');hot.addColorStop(1,'#b8413260');
 const setting=root.newen222GraphicsEffective?.(),low=setting?.preset==='low'||setting?.surfacePreset==='low'||(setting?.combat??2)<=1;
 c.save();c.globalAlpha*=fade;
 // Broader continuous flame, fewer independent lines on the mobile budget.
 c.fillStyle=hot;c.globalAlpha*=.53;c.beginPath();c.moveTo(0,-2);
 c.bezierCurveTo(d*.29,-11,d*.67,-12-d*.16,d,27-d*.23);
 c.quadraticCurveTo(d+5,27,d,27+d*.23);
 c.bezierCurveTo(d*.61,23+d*.19,d*.29,14,0,3);c.closePath();c.fill();c.globalAlpha/=.53;
 const bands=low?3:5,steps=low?8:12;
 for(let j=0;j<bands;j++){
  const tone=(j-(bands-1)*.5)*1.8/(bands-1),pts=[];
  for(let n=0;n<=steps;n++){
   const t=n/steps,xx=t*d,yy=t*t*t*d*tone*.49+Math.sin(t*12-age*.47+j)*t*9+t*27;
   pts.push([xx,yy]);
  }
  stroke(c,pts,hot,12-j*.5,.32+(j%2)*.17);
  if(j>0&&j<4)stroke(c,pts,j%2?'#ffe9af':'#ffbe6c',2.7,.64);
 }
 for(let i=0;i<(low?7:12);i++){
  const t=clip(((age*.052+i*.131)%1)*1.04),xx=t*d,spread=Math.sin(i*4.13)*t*46;
  const yy=t*27+spread+Math.sin(i+age*.22)*7;
  puff(c,xx,yy,1.1+(i%3)*1.05,i%3?'#ffd18a':'#fff0bd',1-t*.68);
 }
 c.restore();
}
function shock(c,x,y,u){
 if(u>1)return;
 const material=ink296(c,'ice',x,y,.24+.69*u,75),g=root.newen222GraphicsEffective?.(),low=g?.preset==='low'||g?.surfacePreset==='low';
 c.save();c.translate(x,y);c.scale(1,.5);c.strokeStyle='#c7f5ff';c.lineWidth=2.3;
 c.globalAlpha=.85*(1-u);c.beginPath();c.arc(0,0,15+u*42,0,TAU);c.stroke();c.restore();
 for(let i=0;i<(material?4:low?7:11);i++){
  const a=i*2.39996,r=(13+i%4*5)*u*2.1,yy=Math.sin(a)*r*.58-25*Math.sin(u*Math.PI),xx=Math.cos(a)*r;
  c.save();c.translate(x+xx,y+yy);c.rotate(a+u*2);c.fillStyle=i%2?'#dffaff':'#8ad7ed';c.globalAlpha=(1-u)*.91;
  c.beginPath();c.moveTo(0,-8+i%3);c.lineTo(3,0);c.lineTo(-1,5);c.lineTo(-4,0);c.closePath();c.fill();c.restore();
 }
}
function paint(c,cast,age,o){
 const id=cast.id,a=cast.cfg;if(!['adultFire','adultSnow'].includes(a.style))return false;
 const {dx,dy}=cast,face=dx<0?-1:1,[mx,my]=mouth(id),X=o.x+face*mx,Y=o.y+my;
 c.save();try{
  if(age<10){
   const s=clip(age/10),hi=id===ice?'#e4fbff':'#fff0a6';
   const material=id===fire&&ink296(c,'fire',X,Y,.19+.47*s,44+12*s);
   if(!material)puff(c,X,Y,5+s*9,hi,.23+s*.26);puff(c,X,Y,3+s*5,hi,.8);
  }
  if(a.style==='adultFire'){c.translate(X,Y);c.scale(face,1);c.rotate(Math.atan2(dy,Math.abs(dx))*.58);cone(c,age,Math.max(40,a.range-mx));return true;}
  const stop=cast.snowBreak,extra=clip(age-cast.age),p=snowWorld({...cast,age:cast.age+extra});
  if(stop){shock(c,o.x+stop.x-cast.x,o.y+stop.y-cast.y-11,clip((age-stop.age)/15));return true;}
  if(age<9)return true;
  // Starts at the jaw, then follows the flight path down to the target plane.
  if(cast.remote&&p.u>=1){shock(c,o.x+dx*p.d,o.y+dy*p.d-11,clip((age-34)/13));return true;}
  const posX=o.x+dx*p.d+(1-p.u)*(face*mx-dx*62),posY=o.y+dy*p.d+(my-dy*62)*(1-p.u)-30*Math.sin(p.u*Math.PI);
  for(let j=0;j<8;j++){const h=j*4.3+5,alpha=.63-j*.069; puff(c,posX-dx*h,posY-dy*h+Math.sin(j*3+age*.4)*j*.85,1.9+j*.64,'#a9eeff',alpha);}
  const r=10+4*Math.sin(p.u*Math.PI),g=c.createRadialGradient(posX-4,posY-5,1,posX,posY,r);
  g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#e7f9ff');g.addColorStop(.8,'#a0d9f5');g.addColorStop(1,'#5993ca');puff(c,posX,posY,r,g,1);
  c.save();c.translate(posX,posY);c.rotate(p.u*15);c.strokeStyle='#6898c5';c.lineWidth=1.2;c.globalAlpha=.47;
  for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,0,r*.64,r*(.34+j*.12),j*Math.PI/3,0,TAU);c.stroke();}c.restore();
  puff(c,posX+dx*3,posY-4,2.7,'#fff',.84);return true;
 }finally{c.restore();}
}
root.Newen18259DragonRide={cfg,rig,saddle,front,specialStep,paint,mature};
})(window);

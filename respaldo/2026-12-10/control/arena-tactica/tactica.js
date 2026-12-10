// Separate duel lanes and team layouts; escape routes remain exclusive to the mirror duel.
let arenaMasonry;
function arenaMasonryTexture(){
 if(arenaMasonry)return arenaMasonry;
 const c=document.createElement("canvas");c.width=192;c.height=128;
 const p=c.getContext("2d");p.fillStyle="#3b3533";p.fillRect(0,0,192,128);
 let seed=490238;
 const rng=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
 for(let row=0;row<6;row++)for(let j=-1;j<5;j++){
  const y=row*21,x=j*47-(row%2)*22,n=Math.floor(143+rng()*68);
  const g=p.createLinearGradient(x,y,x,y+19);g.addColorStop(0,`rgb(${n+17},${n+13},${n+8})`);g.addColorStop(1,`rgb(${n-31},${n-33},${n-30})`);
  p.beginPath();p.roundRect(x+1,y+1,45,19,3);p.fillStyle=g;p.fill();
  for(let k=0;k<32;k++){
   p.fillStyle=k%2?"#ffffff1f":"#00000022";p.fillRect(x+3+rng()*41,y+3+rng()*14,1+rng()*2,1);
  }
 }
 arenaMasonry=new ce(c);arenaMasonry.colorSpace=Ut;return arenaMasonry;
}
function arenaTacSetup(a){
 const duel=[
  [[0,-2.05,1.02],[0,2.05,1.02]],
  [[-.45,-1.32,.85],[.45,1.32,.85]],
  [[-.8,2.16,.90],[.8,-2.16,.90]]
 ];
 const lane3=[
  [[-3.7,-3.15,1.02],[3.7,3.15,1.02]],
  [[0,-3.95,1.20],[0,3.95,1.20]],
  [[-3.55,3.35,1.10],[3.55,-3.35,1.10]]
 ];
 const lane5=[
  [[-4.9,-3.9,1.14],[4.9,-3.9,1.14],[-4.9,3.9,1.14],[4.9,3.9,1.14]],
  [[-3.9,-4.85,1.22],[3.9,-4.85,1.22],[-3.9,4.85,1.22],[3.9,4.85,1.22]],
  [[-5.25,-4.1,1.19],[5.25,4.1,1.19],[-1.9,3.85,1.05],[1.9,-3.85,1.05]]
 ];
 const layouts=a.config.size===1?duel:a.config.size===3?lane3:lane5;
 a.cover=[];a.rebounds=[];
 const theme=[0xc2a685,0x9e79c4,0x785753][a.config.layout];
 for(const [dx,dz,r] of layouts[a.config.layout]){
  const x=a.x+dx,z=a.z+dz,y=yA(x,z),n=8, vertices=[],idx=[],uv=[],shade=[];
  for(let j=0;j<n;j++){
   const angle=j/n*Math.PI*2,xx=Math.cos(angle),zz=Math.sin(angle);
   vertices.push(r*xx,0,r*zz,r*.88*xx,2.35,r*.88*zz);
   uv.push(j/n,0,j/n,1);
   const lum=.62+.34*(Math.cos(angle-.5)+1)*.5;
   shade.push(lum,lum,lum,lum*.95,lum*.95,lum*.95);
   const k=j*2, next=(k+2)%(2*n);
   idx.push(k,k+1,next,k+1,next+1,next);
   if(j>0&&j<n-1)idx.push(1,k+1,next+1);
  }
  const geom=new Yt().setAttribute("position",new Dt(vertices,3)).setAttribute("uv",new Dt(uv,2)).setAttribute("color",new Dt(shade,3)).setIndex(idx);geom.computeVertexNormals();
  const wall=new ot(geom,new Ht({color:theme,map:arenaMasonryTexture(),vertexColors:true,side:yt,toneMapped:false}));
  wall.position.set(x,y,z);ht.add(wall);
  const cap=new ot(new pi(.91,1,18),new Ht({color:0xf4deaa,side:yt,toneMapped:false}));
  cap.position.set(x,y+.035,z);cap.rotation.x=-Math.PI/2;cap.scale.setScalar(r+.07);ht.add(cap);
  const ring=new ot(new pi(.79,1,14),new Ht({color:0xc2ad91,side:yt,toneMapped:false}));
  ring.position.set(x,y+2.36,z);ring.rotation.x=-Math.PI/2;ring.scale.setScalar(r*.90);ht.add(ring);
  a.cover.push({x,z,r,wall});
 }
 if(a.config.size!==1||a.config.layout!==1)return;
 // Both sides have the same access and both endpoints cost the same cooldown.
 for(const side of [-1,1])for(const edge of [-1,1]){
  const x=a.x+side*a.rx*.43,z=a.z+edge*a.rz*.59, y=yA(x,z);
  const mark=new ot(new pi(.70,1,32),new Ht({color:0xc1baff,side:yt,toneMapped:false}));
  mark.rotation.x=-Math.PI/2;mark.scale.setScalar(.73);mark.position.set(x,y+.07,z);ht.add(mark);
  const label=Pg("↔ Paso del espejo",0xc1baff,2.4);label.position.set(x,y+.63,z);ht.add(label);
  a.rebounds.push({x,z,toX:x,toZ:a.z-edge*a.rz*.59,mark});
 }
}
function arenaCoverBetween(a,v,w){
 if(!a?.cover?.length)return null;
 const x=w.x-v.x,z=w.z-v.z,len=x*x+z*z;if(len<.01)return null;
 for(const p of a.cover){
  const u=((p.x-v.x)*x+(p.z-v.z)*z)/len;if(u<=0||u>=1)continue;
  if(Math.hypot(v.x+x*u-p.x,v.z+z*u-p.z)<p.r)return p;
 }
 return null;
}
function arenaCoverWalk(a,v,ox,oz){
 if(!a?.cover?.length)return;
 for(const c of a.cover){
  const r=c.r+.25,dx=v.x-c.x,dz=v.z-c.z,n=Math.hypot(dx,dz);
  if(n>=r)continue;
  if(n>1e-4){v.x=c.x+dx*r/n;v.z=c.z+dz*r/n;}
  else{const x=ox-c.x,z=oz-c.z,n=Math.hypot(x,z)||1;v.x=c.x+x*r/n;v.z=c.z+(z||.01)*r/n;}
 }
}
function arenaBlockReal(a,from,to){
 const c=arenaCoverBetween(a,from.sp.position,to.sp.position);
 if(!c)return false;
 if(a.me===from||a.me===to){a.coverToast=performance.now()+1100;a.coverBlocks=(a.coverBlocks||0)+1;}
 if(Rt.state().on)ct.particles(c.x,yA(c.x,c.z)+1.17,c.z,0xded1af,4,.6);
 return true;
}
function arenaBotFlank(a,bot,other){
 const q=bot.sp.position,t=other.sp.position, c=arenaCoverBetween(a,q,t);
 if(!c)return false;
 const edge=q.z<c.z?-1:1,goalZ=c.z+edge*(c.r+1.33),dx=(t.x-q.x)*.16,dz=goalZ-q.z,n=Math.hypot(dx,dz)||1;
 bot.velocity.set(dx/n*3.6,0,dz/n*3.6);
 return true;
}
function arenaClosestRebound(a,who){
 return a?.rebounds?.find(c=>Math.hypot(who.sp.position.x-c.x,who.sp.position.z-c.z)<1.18);
}
function arenaRebound(a,who,r){
 if(!r||!who.hp||a.outcome||a.awaiting||arenaTimeEnd(a)||a.guest||who.rebound||(a.reboundUntil||0)>pA)return false;
 a.reboundUntil=pA+15;
 const q=who.sp.position;
 who.rebound={start:pA,x:q.x,z:q.z,toX:r.toX,toZ:r.toZ};
 who.pending=null;who.velocity?.set(0,0,0);
 if(who===a.me){Mt=null;qt.set(0,0,0);a.reboundToast=performance.now()+950;}
 return true;
}
function arenaMoveRebound(a,who){
 const f=who.rebound;if(!f||a.guest)return;
 if(a.outcome||!who.hp){who.rebound=null;return;}
 const t=Math.min(1,(pA-f.start)/.52),u=t*t*(3-2*t),q=who.sp.position;
 q.x=f.x+(f.toX-f.x)*u;q.z=f.z+(f.toZ-f.z)*u;
 if(t>=1)who.rebound=null;
}

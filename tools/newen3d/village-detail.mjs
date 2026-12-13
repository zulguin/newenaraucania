// Original experimental generic buildings; not historically validated, not official map assets.
export function villageDetailed(land){
 const positions=[],colors=[],indices=[],obstacles=[];
 const wood=[.38,.24,.13],dark=[.21,.13,.085],roof=[.40,.34,.22],stone=[.38,.38,.33];
 function tri(a,b,c,color){const i=positions.length/3;positions.push(...a,...b,...c);colors.push(...color,...color,...color);indices.push(i,i+1,i+2);}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color);}
 function box(x,y,z,w,h,d,color){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 quad(a,A,B,b,color);quad(b,B,C,c,color);quad(c,C,E,e,color);quad(e,E,A,a,color);quad(A,E,C,B,color);quad(a,b,c,e,color);
 }
 for(const [x,z,w,d,h] of [[-6,-5,3.6,4,2.1],[6,1,4,3.5,2.4],[-6,7,3.2,3.6,2.0]]){
 const heights=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)heights.push(land.groundHeight(x+i*w/2,z+j*d/2));
 if(heights.some(v=>v===null||!Number.isFinite(v)))continue;
 const base=Math.max(...heights)+.12,low=Math.min(...heights)-.15;
 box(x,low,z,w,base-low,d,stone);box(x,base,z,w,h,d,wood);
 const left=x-w/2-.28,right=x+w/2+.28,front=z-d/2-.32,back=z+d/2+.32,eave=base+h-.05,ridge=eave+1.45;
 const a=[left,eave,front],b=[right,eave,front],c=[right,eave,back],e=[left,eave,back],f=[x,ridge,front],g=[x,ridge,back];
 quad(a,e,g,f,roof);quad(f,g,c,b,roof);tri(a,f,b,dark);tri(e,c,g,dark);
 // decorative door and beams, on front; not an enterable building.
 box(x,base,z-d/2-.025,.83,1.65,.055,dark);
 for(const k of [-1,1]){box(x+k*(w/2-.13),base,z-d/2-.035,.14,h,.08,dark);box(x+k*w*.27,base+.94,z-d/2-.045,.55,.54,.07,dark);}
 box(x,base+h-.18,z-d/2-.04,w,.15,.09,dark);
 // Thin timber courses, stone foundation courses and roof strips.
 for(let j=1;j<Math.floor(h/.22);j++){
  const yy=base+j*.22;
  box(x,yy,z+d/2+.012,w,.018,.036,[.24,.15,.09]);
  for(const k of [-1,1])box(x+k*(w/2+.012),yy,z,.036,.018,d,[.24,.15,.09]);
 }
 // End-facing windows on both sides, recessed dark panels and raised frames.
 for(const k of [-1,1]){
  const xx=x+k*(w/2+.025),yy=base+.88;
  box(xx,yy,z,.055,.65,.84,[.12,.10,.075]);
  for(const e of [-1,1])box(xx+k*.034,yy,z+e*.42,.065,.68,.075,dark);
  box(xx+k*.034,yy+.61,z,.065,.075,.91,dark);
  box(xx+k*.034,yy,z,.065,.075,.91,dark);
  box(xx+k*.045,yy+.31,z,.065,.045,.84,wood);
  box(xx+k*.045,yy,z,.065,.65,.045,wood);
 }
 // Roof has real raised battens following the pitched geometry.
 for(let j=0;j<Math.ceil((back-front)/.25);j++){
  const z0=front+j*.25,z1=Math.min(back,z0+.052);
  if(z1<=z0)continue;
  const c=[.30+.035*Math.sin(j*1.7),.25+.025*Math.sin(j*1.7),.15];
  quad([left,eave+.028,z0],[left,eave+.028,z1],[x,ridge+.028,z1],[x,ridge+.028,z0],c);
  quad([x,ridge+.028,z0],[x,ridge+.028,z1],[right,eave+.028,z1],[right,eave+.028,z0],c);
 }
 box(x,base+.03,z-d/2-.16,1.04,.14,.32,stone);
 box(x+.31,base+.82,z-d/2-.071,.07,.09,.035,[.62,.43,.20]);
 obstacles.push({x,z,minX:left,maxX:right,minZ:front,maxZ:back});
 }
 function blocked(x,z,r=.35){return obstacles.some(o=>x+r>o.minX&&x-r<o.maxX&&z+r>o.minZ&&z-r<o.maxZ);}
 function move(x,z,dx,dz,r=.35){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));if(steps>1000)throw RangeError("step too large");for(let i=0;i<steps;i++){const nx=Math.max(-14,Math.min(14,x+dx/steps));if(!blocked(nx,z,r))x=nx;const nz=Math.max(-14,Math.min(14,z+dz/steps));if(!blocked(x,nz,r))z=nz;}return {x,z};}
 return {positions:new Float32Array(positions),colors:new Float32Array(colors),indices:new Uint16Array(indices),obstacles,blocked,move};
}
export function testVillageDetailed(){
 const v=villageDetailed({groundHeight:(x,z)=>.02*x-.03*z});const check=(a,m)=>{if(!a)throw Error(m)};
 check(v.obstacles.length===3,"three houses");check(v.positions.length===v.colors.length&&v.indices.every(i=>i<v.positions.length/3),"mesh buffers");
 check(!v.blocked(0,0)&&v.blocked(6,1),"walkable center");
 const stop=v.move(0,1,10,0);check(stop.x<4&&!v.blocked(stop.x,stop.z),"swept collision");
 const free=v.move(0,0,0,6);check(free.z>5.99,"path");
 const edge=v.move(0,0,50,0);check(edge.x<=14,"world bounds");
 return {houses:v.obstacles.length,triangles:v.indices.length/3,tests:"PASS: mesh, collision, clear route, bounds"};
}

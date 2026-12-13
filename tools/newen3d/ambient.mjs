// Experimental reservoir, campfire and smoke meshes. Original geometry; not final artwork.
export function ambient(land,time=0){
 const positions=[],colors=[],indices=[];
 const tri=(a,b,c,col)=>{let i=positions.length/3;positions.push(...a,...b,...c);colors.push(...col,...col,...col);indices.push(i,i+1,i+2);};
 const pond={x:9,z:-9,rx:2.8,rz:2.1};const {x,z,rx,rz}=pond;
 function basin(x,z){return Math.hypot((x-pond.x)/rx,(z-pond.z)/rz);}
 const center=land.groundHeight(x,z),edge=land.groundHeight(x+rx,z);const level=Math.min(center,edge)-.16;
 // Raised rim: water is a small lined reservoir, not an excavated natural lake.
 const waterY=Math.max(...Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return land.groundHeight(x+rx*Math.cos(a),z+rz*Math.sin(a));}),center)+.18;
 for(let i=0;i<48;i++){const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
 const pt=(a,r,y)=>[x+rx*r*Math.cos(a),y,z+rz*r*Math.sin(a)];
 const A=pt(a,1,waterY+.12),B=pt(b,1,waterY+.12),C=pt(a,1.14,0),D=pt(b,1.14,0);C[1]=land.groundHeight(C[0],C[2])-.08;D[1]=land.groundHeight(D[0],D[2])-.08;
 const col=[.33+.04*Math.sin(i*2.3),.34,.30];tri(A,B,C,col);tri(B,D,C,col);
 const colWater=[.095+.023*Math.sin(i*.7+time*1.8),.28+.035*Math.sin(i*.7+time*1.8),.30+.035*Math.sin(i*.7+time*1.8)];
 tri([x,waterY,z],pt(b,1,waterY),pt(a,1,waterY),colWater);}
 const fx=-3.5,fz=-.4,fy=land.groundHeight(fx,fz);
 for(let i=0;i<10;i++){const a=i*Math.PI/5,b=a+.55;
 const p=(t,r,h)=>[fx+r*Math.cos(t),fy+h,fz+r*Math.sin(t)];
 tri(p(a,.55,.02),p(b,.55,.02),p(a+.28,.45,.23),[.34,.33,.29]);
 tri(p(a,.55,.02),p(a+.28,.45,.23),p(a,.33,.02),[.46,.42,.34]);}
 for(let i=0;i<7;i++){const a=i*2.39996,h=.45+.22*Math.sin(time*3+i*1.7);
 const v=[fx+.25*Math.cos(a),fy+.07,fz+.25*Math.sin(a)],w=[fx+.25*Math.cos(a+.9),fy+.07,fz+.25*Math.sin(a+.9)],tip=[fx+.10*Math.sin(time+i),fy+h,fz+.08*Math.cos(time+i)];
 tri(v,w,tip,[1,.38+.2*(i%2),.045]);tri(w,v,tip,[1,.61,.10]);}
 for(let i=0;i<5;i++){const y=fy+.7+i*.32,r=.11+i*.035,sx=fx+.08*i+.05*Math.sin(time+i),sz=fz+.07*i;
 for(let k=0;k<6;k++){const a=k*Math.PI/3,b=(k+1)*Math.PI/3;tri([sx,y+r,sz],[sx+r*Math.cos(a),y,sz+r*Math.sin(a)],[sx+r*Math.cos(b),y,sz+r*Math.sin(b)],[.43,.45,.42]);}}
 const blocked=(x,z,r=0)=>Math.hypot((x-pond.x)/(rx*1.14+r),(z-pond.z)/(rz*1.14+r))<1||Math.hypot(x-fx,z-fz)<.62+r;
 return {positions:new Float32Array(positions),colors:new Float32Array(colors),indices:new Uint16Array(indices),blocked,pond:{...pond,waterY},fire:{x:fx,y:fy,z:fz}};
}

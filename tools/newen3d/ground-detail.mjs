// Experimental original ground geometry, no external assets. Y up. Not integrated into the game.
export function groundDetail(land, seed=7321){
 let s=seed>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const p=[],c=[],i=[];let grass=0,rocks=0;
 function vertex(x,y,z,color){const n=p.length/3;p.push(x,y,z);c.push(...color);return n;}
 for(let k=0;k<1900;k++){
  const x=rnd()*30-15,z=rnd()*30-15,y=land.groundHeight(x,z),d=Math.abs(x-land.pathX(z));if(y===null||d<2.2)continue;
  const h=.14+rnd()*.28,w=.018+rnd()*.025,a=rnd()*Math.PI*2,dx=Math.cos(a)*w,dz=Math.sin(a)*w;
  const v=vertex(x-dx,y,z-dz,[.11,.19,.055]);vertex(x+dx,y,z+dz,[.15,.25,.07]);vertex(x+.08*Math.sin(a),y+h,z-.08*Math.cos(a),[.31,.42,.13]);i.push(v,v+1,v+2);grass++;
 }
 for(let k=0;k<100;k++){
  const x=rnd()*30-15,z=rnd()*30-15,y=land.groundHeight(x,z);if(y===null||Math.abs(x-land.pathX(z))<2.8)continue;
  const r=.13+rnd()*.43,h=r*(.35+rnd()*.6),a=rnd()*6.283,v=p.length/3;
  for(let j=0;j<7;j++){const t=a+j*6.283/7,rr=r*(.8+rnd()*.4);vertex(x+rr*Math.cos(t),y-.04,z+rr*Math.sin(t),[.25,.26,.22]);}
  for(let j=0;j<7;j++){const t=a+j*6.283/7;vertex(x+r*.56*Math.cos(t),y+h*(.65+rnd()*.3),z+r*.56*Math.sin(t),[.38,.39,.32]);}
  const top=vertex(x+.1*r,y+h,z,[.43,.45,.36]);
  for(let j=0;j<7;j++){const n=(j+1)%7;i.push(v+j,v+7+j,v+n,v+n,v+7+j,v+7+n,v+7+j,top,v+7+n);}rocks++;
 }
 return {positions:new Float32Array(p),colors:new Float32Array(c),indices:new Uint16Array(i),grass,rocks};
}

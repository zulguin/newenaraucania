// Original experimental conifer geometry; not an approved asset or a map replacement.
export function vegetation(land, seed=20261212){
 let state=seed>>>0; const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const positions=[],colors=[],indices=[],trees=[];
 function ring(x,z,y,r,sides,phase,irregular=0){const start=positions.length/3;for(let i=0;i<sides;i++){const a=phase+i*2*Math.PI/sides,rr=r*(1+irregular*(rng()-.5));positions.push(x+rr*Math.cos(a),y+irregular*r*(rng()-.5),z+rr*Math.sin(a));}return start;}
 function cone(x,z,y,h,r,sides,phase,color,irregular){const start=ring(x,z,y,r,sides,phase,irregular),tip=positions.length/3;positions.push(x+h*.06,y+h,z);for(let i=0;i<=sides;i++)colors.push(...color.map(c=>c*(.89+.22*rng())));for(let i=0;i<sides;i++)indices.push(start+i,tip,start+(i+1)%sides);}
 for(let k=0;k<90;k++){const x=rng()*29-14.5,z=rng()*29-14.5;if(Math.abs(x-land.pathX(z))<4.1||trees.some(t=>Math.hypot(x-t.x,z-t.z)<2.0))continue;const y=land.groundHeight(x,z),h=2.5+rng()*2.8,r=h*(.22+rng()*.06);if(y===null)continue;trees.push({x,y,z,h,r});const phase=rng()*6.283;
 cone(x,z,y-.08,h*.76,r*.18,7,phase,[.30,.20,.11],.15);
 for(let j=0;j<4;j++)cone(x,z,y+h*(.22+j*.16),h*(.52-j*.035),r*(1-j*.19),9,phase+j*.61,[.12+j*.018,.27+j*.025,.105+j*.012],.52);
 }
 return {positions:new Float32Array(positions),colors:new Float32Array(colors),indices:new Uint16Array(indices),trees};
}

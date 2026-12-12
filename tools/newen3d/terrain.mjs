// Newen Survival: experimental terrain tile, Y up, meters; not an existing map replacement.
export function terrain({cells=32,spacing=1}={}){
 if(!Number.isInteger(cells)||cells<2||cells>128||!Number.isFinite(spacing)||spacing<=0)throw RangeError("Invalid terrain");
 const half=cells*spacing/2, positions=[],normals=[],uvs=[],indices=[];
 const pathX=z=>2.4*Math.sin(z*.14);
 function height(x,z){const distance=Math.abs(x-pathX(z));const blend=Math.min(1,Math.max(0,(distance-1.6)/3));const smooth=blend*blend*(3-2*blend);return .2*Math.sin(z*.13)+smooth*(1.5+.7*Math.sin(x*.28)*Math.cos(z*.22)+.45*Math.sin((x+z)*.36));}
 for(let j=0;j<=cells;j++)for(let i=0;i<=cells;i++){
  const x=i*spacing-half,z=j*spacing-half,y=height(x,z),e=.05;
  const dx=(height(x+e,z)-height(x-e,z))/(2*e),dz=(height(x,z+e)-height(x,z-e))/(2*e),n=Math.hypot(dx,1,dz);
  positions.push(x,y,z);normals.push(-dx/n,1/n,-dz/n);uvs.push(i/cells,j/cells);
 }
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){const a=j*(cells+1)+i,b=a+1,c=a+cells+1,d=c+1;indices.push(a,c,b,b,c,d);}
 function groundHeight(x,z){if(x< -half||x>half||z< -half||z>half)return null;const u=(x+half)/spacing,v=(z+half)/spacing,i=Math.min(cells-1,Math.floor(u)),j=Math.min(cells-1,Math.floor(v)),s=u-i,t=v-j,a=j*(cells+1)+i,b=a+1,c=a+cells+1,d=c+1;const y=k=>positions[k*3+1];return s+t<=1?y(a)+(y(b)-y(a))*s+(y(c)-y(a))*t:y(d)+(y(c)-y(d))*(1-s)+(y(b)-y(d))*(1-t);}
 return {positions:new Float32Array(positions),normals:new Float32Array(normals),uvs:new Float32Array(uvs),indices:new Uint16Array(indices),groundHeight,pathX};
}
export function testTerrain(){const m=terrain();const check=(c,s)=>{if(!c)throw Error(s)};check(m.positions.length===1089*3,"vertices");check(m.indices.length===2048*3,"triangles");check(m.indices.every(i=>i<1089),"index range");for(let i=0;i<m.normals.length;i+=3)check(Math.abs(Math.hypot(...m.normals.slice(i,i+3))-1)<1e-5&&m.normals[i+1]>0,"normal");for(let i=0;i<m.positions.length;i+=3)check(Math.abs(m.groundHeight(m.positions[i],m.positions[i+2])-m.positions[i+1])<1e-5,"ground height");check(m.groundHeight(17,0)===null,"outside");for(let i=0;i<m.indices.length;i+=3){const [a,b,c]=Array.from(m.indices.slice(i,i+3)).map(k=>Array.from(m.positions.slice(k*3,k*3+3)));check((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0,"winding");}return "PASS: 1089 vertices, 2048 triangles, normals, indices, winding, ground collision";}

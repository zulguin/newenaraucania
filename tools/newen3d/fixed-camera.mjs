// Newen Survival — experimental engine-independent orthographic camera.
// World: Y up; clip space: WebGL [-1,1]; matrix column-major. Not integrated.
export function fixedCamera({target=[0,0,0],yaw=45,pitch=38,halfHeight=12,aspect=16/9,distance=40,near=0.1,far=100}={}){
  if(!Array.isArray(target)||target.length!==3||!target.every(Number.isFinite)||![yaw,pitch,halfHeight,aspect,distance,near,far].every(Number.isFinite)||pitch<=0||pitch>=90||halfHeight<=0||aspect<=0||near<=0||far<=near||distance<=near||distance>=far) throw new RangeError("Invalid camera");
  const rad=Math.PI/180, a=yaw*rad,p=pitch*rad,c=Math.cos(a),s=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p);
  const right=[c,0,-s],up=[-s*sp,cp,-c*sp],back=[s*cp,sp,c*cp];
  const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  const w=halfHeight*aspect,z=-2/(far-near);
  const matrix=new Float32Array([
    right[0]/w,up[0]/halfHeight,z*back[0],0,
    right[1]/w,up[1]/halfHeight,z*back[1],0,
    right[2]/w,up[2]/halfHeight,z*back[2],0,
    -dot(right,target)/w,-dot(up,target)/halfHeight,2*(distance-near)/(far-near)-1-z*dot(back,target),1
  ]);
  function project(point){const d=point.map((v,i)=>v-target[i]);return [dot(right,d)/w,dot(up,d)/halfHeight,2*(distance-dot(back,d)-near)/(far-near)-1]}
  function groundAt(x,y,groundY=0){const base=target.map((v,i)=>v+right[i]*x*w+up[i]*y*halfHeight);const t=(groundY-base[1])/back[1];return base.map((v,i)=>v+t*back[i])}
  return {matrix,project,groundAt};
}

export function selfTest(){
  const eq=(a,b)=>{if(Math.abs(a-b)>1e-5)throw Error(`${a} != ${b}`)};
  const cam=fixedCamera({target:[4,0,-7],aspect:2});
  const origin=cam.project([4,0,-7]);eq(origin[0],0);eq(origin[1],0);
  for(const p of [[0,0,0],[8,0,-5],[-4,0,3],[1,3,-2]]){
    const q=cam.project(p),m=cam.matrix;
    for(let i=0;i<3;i++)eq(q[i],m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]);
    if(p[1]===0)cam.groundAt(q[0],q[1]).forEach((x,i)=>eq(x,p[i]));
  }
  const shifted=fixedCamera({target:[14,0,3],aspect:2});
  const q=cam.project([5,1,-8]),r=shifted.project([15,1,2]);q.forEach((v,i)=>eq(v,r[i]));
  let rejected=false;try{fixedCamera({pitch:0})}catch{rejected=true}if(!rejected)throw Error("Invalid pitch accepted");
  return "PASS: center, matrix agreement, ground picking, camera tracking, invalid pitch";
}

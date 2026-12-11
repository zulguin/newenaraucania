// Modelled arena architecture, baked vertex light; one geometry/material per arena.
// The local (x,z) footprints, not the meshes, drive walking and line of sight.
const patioArte=[
 ["Monumento de los Caídos",0x696273,0xc2af8b,0xa6836d,0xe1c5a2],
 ["Fuente de la Guardiana",0x67728f,0xb6bcce,0x61b9cf,0xddeddf],
 ["Obelisco de Basalto",0x4a383e,0xa97b64,0xd25436,0xffb05c],
 ["Ancla de la Guardia",0x584942,0x9e8060,0x42696d,0xebca87],
 ["Tridente del Abismo",0x355664,0x79a39d,0x6ac5bf,0xdcba7e],
 ["Yunque de la Cumbre",0x4b4549,0x958d89,0xb9703d,0xffc07b],
 ["Estandarte de la Guardia",0x595663,0xaaaaa2,0x843d55,0xe2bf7e],
 ["Agujas de Escarcha",0x476275,0x9dc8d4,0x7ac1e0,0xdbf5ff],
 ["Sello de los Rayos",0x514968,0x9487b4,0x9f75cd,0xf2c4ff]
];
function patioConstruir(a){
 const ix=kp.indexOf(a.config.size)*3+a.config.layout, cave=ix===1;
 const [name,stone,trim,accent,pale]=patioArte[ix];
 const pos=[],col=[],rip=[]; let tx=a.x,ty=0,tz=a.z,agua=0;
 function tint(c,k){return [((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255].map(x=>Math.min(1,x**2.15*k));}
 function tri(A,B,C,c,l=1){
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const mag=Math.hypot(nx,ny,nz)||1;
  const rgb=tint(c,l*(.67+.33*Math.abs((nx*.43+ny*.83-nz*.35)/mag)));
  for(const p of [A,B,C]){pos.push(tx+p[0],ty+p[1],tz+p[2]);col.push(...rgb);rip.push(agua);}
 }
 const quad=(a,b,c,d,color,l)=>{tri(a,b,c,color,l);tri(a,c,d,color,l);};
 function loc(dx,dz){tx=a.x+dx;tz=a.z+dz;ty=yA(tx,tz);}
 function lat(x,y,z,b,t,h,color,n=10,s=0,zScale=1){
  for(let i=0;i<n;i++){
   const p=s+i*6.283185307/n,q=s+(i+1)*6.283185307/n, u=[Math.cos(p),Math.sin(p)],v=[Math.cos(q),Math.sin(q)];
   const C=[x+t*u[0],y+h,z+t*u[1]*zScale],D=[x+t*v[0],y+h,z+t*v[1]*zScale];
   quad([x+b*u[0],y,z+b*u[1]*zScale],[x+b*v[0],y,z+b*v[1]*zScale],D,C,color,.88+.11*Math.sin((i+1)*1.83)**2);
   if(t>.005)tri(C,D,[x,y+h,z],color,1.07);
  }
 }
 function ann(x,y,z,r,w,color,n=16){
  for(let i=0;i<n;i++){
   const A=i*6.283185307/n,B=(i+1)*6.283185307/n,f=(v,s)=>[x+Math.cos(v)*s,y,z+Math.sin(v)*s];
   quad(f(A,r),f(B,r),f(B,r-w),f(A,r-w),color);
  }
 }
 function beam(A,B,r1,r2,c,n=6){
  const ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],d=Math.hypot(ax,ay,az)||1;
  const nx=ax/d,ny=ay/d,nz=az/d;let ux=-nz,uy=0,uz=nx,k=Math.hypot(ux,uz);
  if(k<.001){ux=1;uz=0;k=1;}ux/=k;uz/=k;
  const vx=ny*uz,vy=nz*ux-nx*uz,vz=-ny*ux;
  const f=(p,r,i)=>{const v=i*6.283185307/n,m=Math.cos(v)*r,o=Math.sin(v)*r;return [p[0]+ux*m+vx*o,p[1]+uy*m+vy*o,p[2]+uz*m+vz*o];};
  for(let i=0;i<n;i++){const C=f(B,r2,i+1),D=f(B,r2,i);quad(f(A,r1,i),f(A,r1,i+1),C,D,c);if(r2>.003)tri(C,D,B,c);}
 }
 function prism(x,y,z,r,h,c){lat(x,y,z,r*.18,r,h*.56,c,5,.33);lat(x,y+h*.56,z,r,.02,h*.44,c,5,.33);}
 function plinth(r,cc=stone){lat(0,.04,0,r,r,.18,cc,12,.26);lat(0,.22,0,r*.96,r*.82,.13,trim,12,.26);lat(0,.35,0,r*.81,r*.79,.09,cc,12,.26);}
 const dx=0,dz=cave?.36:a.rz*(arenaSpec(a.config.size,a.config.layout)[7]>=0?-.37:.37),r=cave?1.46:a.config.size===1?1.02:1.32;
 loc(dx,dz);
 if(cave){
  // Twelve-sided stone basin, inset turquoise water, gold lip and two shallow ripples.
  lat(0,.04,0,1.52,1.50,.15,stone,16,.11);
  lat(0,.19,0,1.48,1.35,.26,0x637896,16,.11);
  lat(0,.45,0,1.36,1.40,.07,0x354563,16,.11);
  lat(0,.52,0,1.38,1.43,.14,trim,16,.11);
  lat(0,.574,0,1.413,1.419,.035,0xc7ab75,16,.11);
  agua=1;lat(0,.655,0,1.306,1.302,.016,0x369fb8,24,.11);agua=0;
  ann(0,.668,0,1.43,.112,0xb7c7d3);
  agua=.7;ann(0,.675,0,1.22,.031,0x76cedb,24);ann(0,.675,0,.78,.018,0x64bbcc,20);agua=0;
  for(let j=0;j<10;j++){
   const t=j*6.283185307/10,X=Math.cos(t),Z=Math.sin(t);
   lat(X*1.405,.24,Z*1.405,.064,.065,.31,0x9ca7be,5,t);
   lat(X*1.37,.525,Z*1.37,.083,.051,.12,0x81a7b0,5,t);
  }
  lat(0,.67,0,.56,.48,.19,0x778995,10);lat(0,.86,0,.49,.36,.12,0xb7c9cc,10);ann(0,.983,0,.385,.047,0xbcad7f);
  // Guardiana: flowing carved robe, shoulders, head and uplifted hands holding the mirror.
  lat(0,.98,0,.37,.25,.56,0x8ba4ac,8,0,.70);
  lat(0,1.54,0,.25,.31,.26,0x9cb4b8,8,0,.66);lat(0,1.80,0,.31,.21,.15,0xaebdbe,8,0,.64);
  lat(0,1.93,0,.105,.11,.12,0xbcc9c8,8);lat(0,2.05,0,.127,.160,.13,0xbaccc9,9);lat(0,2.18,0,.16,.116,.16,0xcbd5cd,9);
  lat(0,2.33,0,.125,.088,.065,0xcbb180,9);
  for(const d of [-1,1]){
   beam([d*.057,2.216,.127],[d*.079,2.220,.125],.012,.010,0x63818b,5);
   beam([d*.094,2.28,.082],[d*.132,2.11,.024],.030,.023,0x829ca3,6);
  }
  beam([0,2.205,.131],[0,2.163,.155],.018,.019,0xd0d7c7,5);
  beam([-.032,2.129,.135],[.030,2.129,.135],.007,.008,0x78949a,6);
  prism(0,2.345,.075,.034,.092,0xbddad5);
  for(const s of [-1,1]){
   beam([s*.245,1.85,.025],[s*.41,1.70,.055],.105,.083,trim);
   beam([s*.41,1.70,.055],[s*.28,1.93,.31],.082,.063,0xadc6c5);
   beam([s*.32,1.04,.098],[s*.127,1.55,.16],.040,.017,0xc8d0c8);
   beam([s*.23,1.53,.09],[s*.19,1.77,.18],.025,.039,0x667e91);
  }
  beam([0,1.91,.290],[0,1.91,.332],.23,.23,0xe9d5a5,14);
  beam([0,1.91,.333],[0,1.91,.360],.192,.189,0x6dcbd4,14);
  agua=1;
  for(const side of [-1,1]){
   let p=[side*.30,1.12,.15];
   for(let i=1;i<=7;i++){
    const u=i/7,q=[side*(.30+.77*u),1.12+.25*Math.sin(u*Math.PI)-.435*u,.15+.24*u];
    beam(p,q,.030-.011*u,.029-.012*u,i%2?0xb4eded:0x6bd6dd,5);p=q;
   }
  }
  agua=0;
 }else{
  plinth(r);
  ann(0,.447,0,r*.74,.047,pale,12);
  if(ix===0){
   lat(0,.44,0,.68,.44,.22,trim,6);lat(0,.66,0,.44,.31,1.12,stone,6);
   lat(0,1.78,0,.32,.32,.14,trim,6);lat(0,1.92,0,.26,.16,.28,accent,7);
   beam([-.27,1.44,.325],[.27,1.44,.325],.055,.055,pale);
   beam([0,1.08,.328],[0,1.72,.328],.048,.048,pale);
  }else if(ix===2||ix===7||ix===8){
   prism(0,.44,0,.46,ix===8?2.02:1.62,accent);
   for(let j=0;j<6;j++){
    const v=j*6.283185307/6;
    prism(.57*Math.cos(v),.44,.57*Math.sin(v),.17,.48+j%3*.24,j%2?pale:trim);
   }
   if(ix===8){ann(0,1.18,0,.68,.052,pale,14);ann(0,1.85,0,.59,.044,trim,14);}
  }else if(ix===3){
   const stem=[0,.69,.12];
   beam(stem,[0,2.02,.12],.095,.085,trim);
   beam([-.31,1.72,.12],[.31,1.72,.12],.071,.071,pale);
   for(const d of [-1,1]){
    beam(stem,[d*.46,.87,.12],.10,.086,trim);
    beam([d*.46,.87,.12],[d*.62,1.19,.12],.085,.055,pale);
    beam([d*.62,1.19,.12],[d*.60,1.40,.12],.13,.009,trim);
   }
   beam([0,2.079,.06],[0,2.079,.17],.125,.125,accent,12);
  }else if(ix===4){
   beam([0,.50,0],[0,2.12,0],.092,.077,trim);
   beam([-.49,1.62,0],[.49,1.62,0],.081,.081,pale);
   for(const d of [-1,0,1]){
    beam([d*.43,1.62,0],[d*.50,d?2.08:2.25,0],.075,.045,pale);
    beam([d*.50,d?2.08:2.25,0],[d*.50,d?2.25:2.48,0],.115,.006,pale);
   }
   for(let j=0;j<5;j++)prism(.58*Math.cos(j*1.25),.45,.58*Math.sin(j*1.25),.125,.44+j%2*.2,accent);
  }else if(ix===5){
   lat(0,.46,0,.57,.38,.21,trim,8);lat(0,.67,0,.38,.32,.52,stone,8);
   beam([-.72,1.25,0],[.65,1.25,0],.25,.22,trim,4);
   beam([.64,1.25,0],[1.02,1.27,0],.22,.017,pale,6);
   for(let i=-2;i<=2;i++)beam([i*.19,.7,.30],[i*.19,.95,.31],.025,.019,accent);
  }else{
   beam([0,.47,0],[0,2.63,0],.077,.052,pale);
   beam([-.78,2.37,0],[.78,2.37,0],.049,.047,trim);
   quad([-.66,2.36,0],[.66,2.36,0],[.57,1.24,0],[-.57,1.24,0],accent,1.1);
   tri([-.57,1.24,0],[.57,1.24,0],[0,.96,.025],accent,1.08);
   quad([0,2.09,.014],[.25,1.77,.014],[0,1.48,.014],[-.25,1.77,.014],pale,1.13);
  }
 }
 a.cover.push({x:tx,z:tz,r,feature:name});
 const center=[tx,tz,r];const posts=[];
 function pillar(x,z,scale,blocked){
  loc(x,z);const R=.66*scale,H=1.92*scale;
  lat(0,.035,0,R,R,.13*scale,stone,8,.20);
  lat(0,.165*scale,0,R*.91,R*.77,.27*scale,trim,8,.20);
  lat(0,.435*scale,0,R*.74,R*.62,H,stone,9,.20);
  for(const h of [.62,1.25,1.77]){
   lat(0,h*scale,0,R*.738,R*.734,.036*scale,stone,9,.20);
   lat(0,(h+.031)*scale,0,R*.734,R*.726,.023*scale,trim,9,.20);
  }
  if(ix===1){
   for(let i=0;i<9;i++){
    const angle=.20+i*6.283185307/9,X=Math.cos(angle),Z=Math.sin(angle);
    beam([X*R*.737,.452*scale,Z*R*.737],[X*R*.629,(.435*scale+H-.07),Z*R*.629],.021*scale,.013*scale,i%2?0x808fa9:0xa4adbd,4);
   }
   lat(0,2.48*scale,0,R*.855,R*.862,.038*scale,0xb29364,8,.20);
  }
  lat(0,.435*scale+H,0,R*.65,R*.87,.16*scale,trim,8,.2);
  lat(0,.595*scale+H,0,R*.88,R*.70,.18*scale,stone,8,.2);
  if(ix===1||ix===7||ix===8)prism(0,.78*scale+H,0,.20*scale,.26*scale,accent);
  if(blocked){a.cover.push({x:tx,z:tz,r:R,feature:"Columna fija"});posts.push([tx,tz,R]);}
 }
 if(cave){
  for(const sign of [-1,1])for(const end of [-1,1])pillar(sign*3.9,end*2.64,end<0?1.0:.82,true);
 }else{
  for(const sign of [-1,1])pillar(sign*a.rx*.86,-a.rz*.64,.81,true);
 }
 // Side jugs and lights are low, so they never create invisible collision.
 for(const sign of [-1,1])for(const end of [-1,1]){
  loc(sign*a.rx*.77,end*a.rz*.20);
  lat(0,.03,0,.29,.33,.27,stone,8);
  lat(0,.30,0,.33,.20,.19,accent,8);
  lat(0,.49,0,.20,.23,.079,trim,8);
  lat(0,.57,0,.18,.11,.083,accent,8);
 }
 const g=new Yt().setAttribute("position",new Dt(pos,3)).setAttribute("color",new Dt(col,3));
 const mat=new Ht({vertexColors:true,toneMapped:false,side:yt});
 const water={value:0};
 if(cave){
  g.setAttribute("patioWater",new Dt(rip,1));
  mat.customProgramCacheKey=()=>"newen-patio-water-1";
  mat.onBeforeCompile=h=>{
   h.uniforms.uPatioClock=water;
   h.vertexShader="attribute float patioWater; varying vec3 vPatioWater;\n"+h.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvPatioWater=vec3(position.x,position.z,patioWater);");
   h.fragmentShader="uniform float uPatioClock; varying vec3 vPatioWater;\n"+h.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
    if(vPatioWater.z>.01){
     float shimmer=sin(vPatioWater.x*8.1+vPatioWater.y*5.9-uPatioClock*3.4);
     diffuseColor.rgb+=vec3(.009,.047,.062)*(shimmer*.5+.5)*vPatioWater.z;
    }
   `);
  };
 }
 const mesh=arenaBioMesh(a,new ot(g,mat));
 a.patio={name,center,posts,mesh,triangles:pos.length/9,water:cave?water:null};
}

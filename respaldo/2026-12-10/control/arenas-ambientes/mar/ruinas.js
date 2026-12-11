// Ruinas Bajo el Mar (3v3, variante 1). Solo presentación del bioma.
// Se reutilizan material de suelo, peces y anillos de burbuja existentes.
function ruinaMarStart(a,suelo){
 if(a.config.size!==3||a.config.layout!==1||a.bioma[0]!=="mar"||!suelo?.material)return;
 const r={clock:{value:0},origin:{value:[a.x,a.z,a.rx,a.rz]},suelo,compilado:false};
 a.ruinaMar=r;
 const mat=suelo.material;
 mat.customProgramCacheKey=()=>"newen-ruinas-profundidad-v1";
 mat.onBeforeCompile=shader=>{
  r.compilado=true;
  shader.uniforms.uRuinaTime=r.clock;shader.uniforms.uRuinaZone=r.origin;
  shader.vertexShader="varying vec2 vRuinaXZ;\n"+shader.vertexShader.replace(
   "#include <begin_vertex>","#include <begin_vertex>\nvRuinaXZ=position.xz;"
  );
  shader.fragmentShader="uniform float uRuinaTime; uniform vec4 uRuinaZone; varying vec2 vRuinaXZ;\n"+
   shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
   vec2 raw=vRuinaXZ-uRuinaZone.xy;
   vec2 local=raw/uRuinaZone.zw;
   float fade=1.0-smoothstep(.63,1.11,length(local));
   float t=uRuinaTime*.46;
   vec2 xy=raw*1.31;
   float w1=sin(xy.x*2.10+xy.y*.78+t+sin(xy.y*.67-t)*1.17);
   float w2=sin(xy.y*2.62-xy.x*.91-t*.81);
   float w3=sin(xy.x*1.38+xy.y*1.74+t*.55);
   float lattice=abs(w1+w2*.73+w3*.35);
   float softEdge=1.0-smoothstep(.05,.38,lattice);
   float thread=1.0-smoothstep(.035,.18,lattice);
   float oval=1.0-smoothstep(.06,.49,abs(local.x+.43*local.y+.24));
   float shaft=1.0-smoothstep(.075,.28,abs(local.x+.43*local.y-.29));
   float depth=1.0-smoothstep(-.64,1.01,local.y);
   // Líneas de luz estrechas en las losas; sin velo sobre jugadores ni HUD.
   float glow=(.23+.77*depth)*(.72+.28*sin(raw.y*.87-t*.52));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.85,1.07,1.14),.74);
   diffuseColor.rgb+=vec3(.012,.082,.079)*(oval*.64+shaft*.42)*fade;
   diffuseColor.rgb+=vec3(.081,.225,.214)*(softEdge*.22+thread*.42)*glow*fade;
   `);
 };
 mat.needsUpdate=true;
}
function ruinaMarTick(a){
 const r=a.ruinaMar;if(!r)return;
 const reduced=arenaBioReduced.matches, runFX=Rt.state().on;
 const active=!reduced&&runFX;
 r.clock.value=active&&tt>=35?pA:0;
 const time=pA*.66;
 // Dos pequeños cardúmenes quedan a los lados; no simulan proyectiles.
 for(const [i,f] of (a.fish||[]).entries()){
  if(!active){f.visible=false;continue;}
  const row=i<3?-1:1,m=i%3,w=row<0?1:-1;
  const phase=((time*.115+.12*m+(row>0?.48:0))%1+1)%1;
  const u=phase*.96+.02, xx=a.x+(u-.5)*a.rx*1.92, zz=a.z+a.rz*(row<0?-.67:.52)+.16*Math.sin(time+m)+m*.22;
  const card=w>0?xx:2*a.x-xx;
  f.visible=true;f.position.set(card,yA(card,zz)+.58+.12*m+.08*Math.sin(time*.9+i),zz);
  f.material.rotation=row<0?-.04:.05;
  f.material.opacity=Math.sin(phase*Math.PI)*(row<0?.76:.69);
  f.scale.set((row>0?-1:1)*(.59+.07*m),.21+.022*m,1);
 }
 // Burbujeo localizado en dos corales y el fondo, con menor densidad a FPS bajos.
 for(let i=0;i<(a.biomaBits||[]).length;i++){
  const {dot,p,s}=a.biomaBits[i];
  dot.visible=active&&i<(tt<35?5:11);
  if(!dot.visible)continue;
  const q=(p+pA*(.16+s))%1,j=i%3;
  const sx=[-.60,.60,-.26][j],sz=[.35,.39,-.69][j];
  const xx=a.x+a.rx*sx+Math.sin(i*1.41+q*3.6)*.29,zz=a.z+a.rz*sz+Math.cos(i*.82+q*3)*.23;
  dot.position.set(xx,yA(xx,zz)+.12+q*(2.8+(i%3)*.26),zz);
  dot.rotation.y=Math.atan2(ut.position.x-xx,ut.position.z-zz);
  dot.scale.setScalar(.075+q*.15+i%3*.019);
  dot.material.color.setHex(0xb4f5ec);
  dot.material.opacity=Math.sin(q*Math.PI)*.74;
 }
}

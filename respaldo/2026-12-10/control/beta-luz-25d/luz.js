// Light and contact shadows for Villa de la Corona; no data, maps, or collision changes.
let villaLuzModo=true, villaLuzBatch=null;
function villaLuzPlaza(t){
 const estilo={value:villaLuzModo?1:0};
 t.userData.villaLuz=estilo;
 t.customProgramCacheKey=()=>"newen-villa-piedra-dia-1";
 t.onBeforeCompile=s=>{
  s.uniforms.uVillaLuz=estilo;
  s.vertexShader="varying vec2 vVillaLocal;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvVillaLocal=position.xz;");
  s.fragmentShader="uniform float uVillaLuz; varying vec2 vVillaLocal;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
   float sun=clamp(.57+dot(vVillaLocal,vec2(-.062,.044)),0.,1.);
   vec3 c=diffuseColor.rgb;
   float stone=dot(c,vec3(.2126,.7152,.0722));
   float face=smoothstep(.022,.20,stone);
   vec3 daylight=c*mix(vec3(.84,1.01,1.25),vec3(1.35,1.30,1.12),sun)
     +vec3(.014,.021,.030)+face*mix(vec3(.023,.035,.045),vec3(.071,.054,.034),sun);
   daylight=daylight/(vec3(1.)+max(daylight-vec3(.53),vec3(0.))*.48);
   diffuseColor.rgb=mix(c,daylight,uVillaLuz);
  `);
 };
}
function villaLuzCasa(sp){
 const t=sp.material, original=t.onBeforeCompile, factor={value:villaLuzModo?1:0};
 t.userData.villaLuz=factor;
 t.customProgramCacheKey=()=>"newen-prop-color-hd-villa-dia-1";
 t.onBeforeCompile=s=>{
  original(s);
  s.uniforms.uVillaLuz=factor;
  s.fragmentShader="uniform float uVillaLuz;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
   #ifdef USE_MAP
    vec3 c=diffuseColor.rgb;
    float vertical=smoothstep(.16,.81,vMapUv.y);
    float sun=mix(.23,.9,1.-vMapUv.x)*mix(.29,1.,vertical);
    vec3 painted=c*mix(vec3(.76,.92,1.08),vec3(1.42,1.24,.91),sun)
      +mix(vec3(.009,.018,.031),vec3(.065,.033,.014),sun);
    painted=painted/(vec3(1.)+max(painted-vec3(.50),vec3(0.))*.46);
    diffuseColor.rgb=mix(c,painted,uVillaLuz);
   #endif`);
 };
}
function villaLuzSombras(houses){
 if(!houses.length)return;
 const positions=[],colors=[],index=[];
 // Contact shadow + soft falloff share one untextured mesh.
 const rings=3, n=14, slope=[0,.59,1], opacity=[.36,.155,0];
 function point(x,z,a){
  positions.push(x,yA(x,z)+.105,z);colors.push(.065,.085,.122,a);
 }
 for (const {x,z} of houses){
  const start=positions.length/3;
  for(let r=0;r<rings;r++){
   const t=slope[r], sx=.56+2.5*t, sz=.16+1.30*t;
   for(let j=0;j<n;j++){
    const a=j/n*2*Math.PI;
    point(x+.21+t*.48+Math.cos(a)*sx,z+.48-t*.36+Math.sin(a)*sz,opacity[r]);
   }
  }
  for(let r=0;r<rings-1;r++)for(let j=0;j<n;j++){
   const a=start+r*n+j,b=start+r*n+(j+1)%n;index.push(a,b,a+n,b,b+n,a+n);
  }
 }
 const geo=new Yt();geo.setAttribute("position",new Dt(positions,3));
 geo.setAttribute("color",new Dt(colors,4));geo.setIndex(index);
 const mat=new Ht({side:yt,transparent:true,vertexColors:true,depthWrite:false,toneMapped:false,forceSinglePass:true});
 const mesh=new ot(geo,mat);mesh.visible=villaLuzModo;mesh.renderOrder=-1;
 ht.add(mesh);villaLuzBatch=mesh;
}
function villaLuzCambiar(mode){
 villaLuzModo=!!mode;
 if(villaLuzBatch?.parent===ht)villaLuzBatch.visible=villaLuzModo;
 ht?.traverse(o=>{const u=o.material?.userData?.villaLuz;if(u)u.value=+villaLuzModo;});
}

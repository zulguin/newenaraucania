 if(ix===0||ix===6){
  g.setAttribute("wearType",new Dt(wearTypes,1));
  mat.customProgramCacheKey=()=>"newen-arena-wear-hd-v1";
  mat.onBeforeCompile=shader=>{
   shader.vertexShader="attribute float wearType; varying vec4 vWear;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvWear=vec4(position,wearType);");
   shader.fragmentShader=
   "varying vec4 vWear; float wHash(vec3 v){v=fract(v*.1031);v+=dot(v,v.yxz+31.32);return fract((v.x+v.y)*v.z);} float wLayer(vec3 v){vec3 q=floor(v),f=fract(v);f=f*f*(3.-2.*f);float a=mix(wHash(q),wHash(q+vec3(1,0,0)),f.x);float b=mix(wHash(q+vec3(0,1,0)),wHash(q+vec3(1,1,0)),f.x);return mix(mix(a,b,f.y),wHash(q+vec3(0,0,1)),f.z*.68);}\n"+
   shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
    vec3 rock=vWear.xyz;
    float large=wLayer(rock*5.1),fine=wLayer(rock*29.);
    float chips=wHash(floor(rock*41.+vec3(0,0.23,0))), dither=1.-smoothstep(.013,.065,max(length(dFdx(rock)),length(dFdy(rock))));
    float metal=step(1.5,vWear.w), herald=step(2.5,vWear.w);
    float grains=mix(.81+large*.31,.83+large*.26,metal);
    grains+=(fine-.50)*mix(.15,.11,metal)*dither;
    diffuseColor.rgb*=grains;
    float mark=smoothstep(.61,.79,large*.76+fine*.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,.90,.70),mark*metal*(1.-herald*.72)*.29);
    diffuseColor.rgb+=vec3(.075,.070,.060)*smoothstep(.83,.97,chips)*metal*dither*.25;
   `);
  };
 }

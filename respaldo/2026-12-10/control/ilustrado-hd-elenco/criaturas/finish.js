// NEWEN_HD_ACTOR_FINISH: localized grade for the existing world sprites.
// Single map sample. No texture resize, alpha changes, pose edits or extra atlas.
const creatureFinishPresets=Object.freeze({
  npc:[.145,.105,.13], wild:[.178,.115,.11], boss:[.198,.132,.17]
});
const creatureFinishTestDisabled=new URLSearchParams(location.search).has("test")&&
  new URLSearchParams(location.search).get("criaturasHD")==="0";
function creatureFinish(mat,role){
  if(!mat?.map||mat.userData.creatureFinish||creatureFinishTestDisabled)return mat;
  const preset=creatureFinishPresets[role]||creatureFinishPresets.wild;
  const older=mat.onBeforeCompile, key=mat.customProgramCacheKey();
  mat.userData.creatureFinish=role;
  mat.customProgramCacheKey=()=>key+"|newen-illustration-actor-v1:"+role;
  mat.onBeforeCompile=function(shader,renderer){
    older.call(this,shader,renderer);
    const include="#include <map_fragment>";
    if(!shader.fragmentShader.includes(include))return;
    shader.fragmentShader=shader.fragmentShader.replace(include,MG.replace(
      "diffuseColor *= sampledDiffuseColor;",
      `
        vec3 nwPaint=sampledDiffuseColor.rgb;
        float nwLum=dot(nwPaint,vec3(.2126,.7152,.0722));
        // Source reflectance controls the illustrated shading; transparent
        // texels and proof alpha are never written by this pass.
        float nwMid=(4.0*nwLum*(1.0-nwLum))*(nwLum-.315);
        float nwShade=1.0-smoothstep(.035,.38,nwLum);
        float nwLight=smoothstep(.24,.86,nwLum);
        float nwChroma=max(nwPaint.r,max(nwPaint.g,nwPaint.b))-min(nwPaint.r,min(nwPaint.g,nwPaint.b));
        float nwSelective=1.0-${preset[2].toFixed(3)}*smoothstep(.52,.9,nwChroma);
        vec3 nwGrade=vec3(nwLum+${preset[0].toFixed(3)}*nwMid)+(nwPaint-vec3(nwLum))*(1.0+${preset[1].toFixed(3)}*nwSelective);
        nwGrade+=nwShade*vec3(-.004,.004,.013)+nwLight*vec3(.020,.011,-.003);
        sampledDiffuseColor.rgb=clamp(nwGrade,0.0,1.0);
        diffuseColor *= sampledDiffuseColor;
      `));
  };
  return mat;
}

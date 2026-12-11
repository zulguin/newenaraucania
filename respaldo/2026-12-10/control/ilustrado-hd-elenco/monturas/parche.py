from pathlib import Path
import sys
p=Path(__file__).parent
s=Path(sys.argv[1]).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('function BB(t){let A={kind:{value:0},phase:{value:0}',(p/'perfiles.js').read_text()+'\nfunction BB(t){let A={paint:{value:0},rich:{value:0},kind:{value:0},phase:{value:0}')
one('e.uniforms.nMountStyle=A.kind,','e.uniforms.nCriaturaPaint=A.paint,e.uniforms.nCriaturaRich=A.rich,e.uniforms.nMountStyle=A.kind,')
one('   uniform float nMountStyle;','   uniform float nMountStyle;\n   uniform float nCriaturaPaint,nCriaturaRich;')
one('   diffuseColor*=videoColor;', (p/'pintura.glsl').read_text()+'   diffuseColor*=videoColor;')
one('=>"newen-mount-pose-2",A}', '=>"newen-mount-pose-2-criaturas-pintadas",A}')
one('t.detail.value=i&&A?.mountDetail||0}', 't.detail.value=i&&A?.mountDetail||0,t.paint.value=newenCriaturaFamilia(A),t.rich.value=i&&t.paint.value?1:0}')
one('function cerbWorld(m){','let newenCerbPaint=null;\nfunction cerbWorld(m){')
one(' cerbFollower.center.set(.5,.07);',' newenCerbPaint=BB(cerbFollower.material);\n cerbFollower.center.set(.5,.07);')
one('attacking?2:moving?1:0,vt.face||1);','attacking?2:moving?1:0,vt.face||1);\n  if(newenCerbPaint)sI(newenCerbPaint,newenArteCerbero,cerbFollower.material.map,tt>=40);')
if '--qa' in sys.argv:
 one('var da=false;window.NewenWorldTour=', 'var da=true;window.NewenWorldTour=')
 one('testSoundEvents:()=>Si.drain()', '''testCriaturas:async (op,id)=>{
  if(op==="zona"){W.set(W.x+3.4,yA(W.x+3.4,W.z+4.1),W.z+4.1);qt.set(0,0,0);return true;}
  if(op==="habilitar"){dA.award([{id:cerbPet.id,kind:"mascota",name:cerbPet.name}]);cerbEquipPet(true);return true;}
  if(op==="cargar"){if(pe.mode!=="foot")return false;const i=Fi.findIndex(m=>m.id===id);if(i<0)return false;_I=i;Hg=await fS(Fi[i]);zE=0;cp();return true}
  if(op==="cerca"){
   const at=VA.position;ut.position.set(at.x+1.7,at.y+5.7,at.z+8.8);ni.set(at.x,at.y+1.65,at.z);ut.lookAt(ni);ut.updateMatrixWorld();
   ho.render(te,ut);
  }
  const read=(sp)=>sp?.material?.map&&({center:sp.center.toArray(),position:sp.position.toArray(),scale:sp.scale.toArray(),rotation:sp.material.rotation,visible:sp.visible,uv:sp.material.map.offset.toArray().concat(sp.material.map.repeat.toArray()),texture:[sp.material.map.image.width,sp.material.map.image.height]})||null;
  return {mount:Bi().id,rider:read(VA.userData.rider),main:read(VA),pet:read(cerbFollower),petVisible:cerbFollower?.visible||false,paint:BE.paint.value,petPaint:newenCerbPaint?.paint.value||0,stage:pe.mode,draws:ho.info.render.calls};
 },testSoundEvents:()=>Si.drain()''')
Path(sys.argv[2]).write_text(s)

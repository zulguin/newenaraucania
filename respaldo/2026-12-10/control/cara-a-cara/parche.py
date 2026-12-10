from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-avisos-vitral','newen-prueba-cara-a-cara')
one('function rumboDeAtaque(target){','''function rumboPantallaEntre(origin,target,previous,dead=.05){
 const k=ut.matrixWorld.elements,delta=(target.x-origin.x)*k[0]+(target.z-origin.z)*k[2];
 return Math.abs(delta)>dead?Math.sign(delta):previous;
}
function rumboDeAtaque(target){''')
one('const face=h>.05?(right<0?-1:1):vt.face;', 'const face=rumboPantallaEntre(W,p,vt.face);')
one('const aim=Mt?.newenAim;\n  if(aim){vt.face=aim.face;vt.view=aim.view;}', '''const close=!Qt&&a<.12&&qt.length()<.46&&!Mt?PS(4.75):null;
  const idle=close?.beast?.source==="newen/familias-sombra"?rumboDeAtaque(close):null;
  const aim=Mt?.newenAim||idle;
  if(aim){vt.face=aim.face;vt.view=aim.view;}''')
one('qE(t,t.sp,t.m,t.d,g,a.pose[l],t.heading,l)}function oK()', '''const shadow=a.source==="newen/familias-sombra";
 let facing=t.heading;
 if(shadow&&t.hp>0){
  // The new painted sprite faces screen-right unmirrored. Preserve attacks' committed direction.
  if(t.warning&&!t.newenDrawCommitted)t.newenDrawCommitted=rumboPantallaEntre(o,t.warning.plan.end||W,t.newenDrawFace||facing,.13);
  if(!t.warning&&!t.phase)t.newenDrawCommitted=null;
  facing=t.newenDrawCommitted||rumboPantallaEntre(o,W,t.newenDrawFace||facing,.13);
  t.newenDrawFace=facing;
 }
 qE(t,t.sp,t.m,t.d,g,a.pose[l],facing,l)
}function oK()''')
one('testRumboInput:(dx,dz)=>','''testCaraACara:id=>{
 const e=Jt.find(t=>t.n.id===id);
 if(!e||!rumboDD)return null;
 const here=W.clone().project(ut),there=e.sp.position.clone().project(ut);
 return {hero:{x:here.x,side:Pt().pose?.face,pose:Pt().pose?.row,view:rumboDD.view},
  foe:{x:there.x,side:e.drawInfo?.side,asset:e.drawInfo?.asset,warning:!!e.warning,life:e.hp}};
 },testRumboInput:(dx,dz)=>''')
out.write_bytes(s.encode())

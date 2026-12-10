from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:]);s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-giro-combate','newen-prueba-avisos-vitral')
one('function $S(t,A){','''// Draw from the actual hazard plan; purely visual, no hitbox/timer edits.
function marcaAvisoVitral(A){
 const data=[],lift=.226;
 const point=(x,z)=>[x,yA(x,z)+lift,z];
 const bar=(a,b,w)=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  if(l<.02)return;
  const x=-dz/l*w/2,z=dx/l*w/2;
  const p=point(a.x+x,a.z+z),q=point(a.x-x,a.z-z),r=point(b.x+x,b.z+z),s=point(b.x-x,b.z-z);
  data.push(...p,...q,...r,...r,...q,...s);
 };
 const mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k});
 if(A.shape==="disc"){
  for(let i=0;i<A.outline.length;i+=2){
    const p=A.outline[i];
    bar(mix(A.center,p,.79),mix(A.center,p,.96),.075);
  }
 }else{
  const start=A.outline[0],p=A.end,u=Math.hypot(p.x-start.x,p.z-start.z)||1,dx=(p.x-start.x)/u,dz=(p.z-start.z)/u;
  for(const k of [.39,.59,.79]){
   const tip=mix(start,p,k),back=mix(start,p,k-.09),w=.42+k*.28;
   bar({x:back.x-dz*w,z:back.z+dx*w},tip,.09);
   bar({x:back.x+dz*w,z:back.z-dx*w},tip,.09);
  }
 }
 const geom=new Yt;geom.setAttribute("position",new Dt(data,3));
 const mesh=new ot(geom,new Ht({color:0xfff2d8,side:yt,transparent:true,opacity:.94,depthWrite:false,toneMapped:false}));
 mesh.name="Newen aviso por forma";mesh.renderOrder=4;te.add(mesh);return mesh;
}
function $S(t,A){''')
one(' t.warning={plan:A,objects:[E,i,s]},',''' const vitral=t.beast?.source==="newen/familias-sombra"&&
  (A.kind==="infernal-sello"||A.kind==="infernal-runa");
 const visual=vitral?marcaAvisoVitral(A):null;
 if(vitral){E.material.color.setHex(0x26162e);E.material.opacity=.42;i.material.color.setHex(0xffefd4);}
 t.warning={plan:A,objects:visual?[E,i,s,visual]:[E,i,s]},''')
one('warning:!!x.warning,label:x.topo.label','warning:!!x.warning,guide:x.warning?.objects?.find(a=>a.name==="Newen aviso por forma")?.geometry?.attributes?.position?.count??0,label:x.topo.label')
out.write_bytes(s.encode())

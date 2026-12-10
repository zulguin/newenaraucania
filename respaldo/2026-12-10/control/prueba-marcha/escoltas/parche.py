from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 if s.count(a)!=1:raise ValueError((a[:90],s.count(a)))
 s=s.replace(a,b,1)
one('newen-prueba-marcha-cierre','newen-prueba-marcha-posicion')
one('function $S(t,A){','''// The visual language and spacing are isolated to La Marca expeditions.
function marcaRol(actor){
 const run=marcaExpedicion;
 if(eA||it||_i||!run||run.won||JA!=="marcha-"+run.id||run.hero!==Pt().id)return "";
 const cfg=marcaCapas[run.id];
 if(!cfg.guards.includes(actor?.n.bestiary))return "";
 return actor.n.bestiary===cfg.guards[1]?"jefe":"guardia";
}
function marcaFlanco(actor,dt){
 if(marcaRol(actor)!=="guardia"||actor.hp<=0||actor.warning||actor.phase)return false;
 const chief=Jt.find(x=>x.hp>0&&marcaRol(x)==="jefe");
 if(!chief)return false;
 const a=actor.sp.position,b=chief.sp.position,px=W.x,pz=W.z;
 const dx=b.x-px,dz=b.z-pz,n=Math.hypot(dx,dz)||1;
 const near=Math.hypot(a.x-b.x,a.z-b.z);
 if(near>=2.75||Math.hypot(px-a.x,pz-a.z)>7||n>7)return false;
 const sx=-dz/n,sz=dx/n;
 const score=(side)=>{
    const tx=b.x+sx*2.65*side,tz=b.z+sz*2.65*side;
    const m=Math.hypot(tx-a.x,tz-a.z)||1, d=Math.min(m,Math.max(0,dt)*2.1);
    const x=a.x+(tx-a.x)*d/m,z=a.z+(tz-a.z)*d/m;
    if(Math.hypot(x-actor.spawnX,z-actor.spawnZ)>=2.88||Math.hypot(x-px,z-pz)<1.45)return null;
    const sep=Math.hypot(x-b.x,z-b.z);
    return sep>near+1e-4?{x,z,sep,d}:null;
 };
 const a1=score(1),a2=score(-1),best=a1&&(!a2||a1.sep>=a2.sep)?a1:a2;
 if(!best)return false;
 a.set(best.x,yA(best.x,best.z),best.z);
 actor.stride+=best.d;
 actor.heading=Math.sign(px-a.x)||actor.heading;
 actor.marcaFlanks=(actor.marcaFlanks||0)+1;
 return true;
}
function marcaMarcaSuelo(t,visible){
 const role=marcaRol(t),show=!!(role&&visible&&t.hp>0);
 if(!show){if(t.marcaRing)t.marcaRing.visible=false;return;}
 if(!t.marcaRing){
   const m=new Ht({color:0xffffff,transparent:true,opacity:.86,side:yt,depthWrite:false,toneMapped:false});
   const mesh=new ot(XR.clone(),m);
   mesh.rotation.x=-Math.PI/2;mesh.renderOrder=1;ht.add(mesh);t.marcaRing=mesh;
 }
 const p=t.sp.position,m=t.marcaRing;
 m.visible=true;m.position.set(p.x,yA(p.x,p.z)+.095,p.z);
 const size=role==="jefe"?1.04:.72;m.scale.setScalar(size);
 m.material.color.setHex(t.warning?0xffb161:role==="jefe"?0xffd784:0x79d7e5);
}
function $S(t,A){''')
one('t.warning={plan:A,objects:[E,i,s]},q("message").textContent=A.caption+" \\xB7 "+A.avoid', '''const marked=marcaRol(t);
 if(marked){
  E.material.color.setHex(0xda552e);E.material.opacity=.31;
  i.material.color.setHex(0xffc675);s.material.color.setHex(0xffedc6);
  i.renderOrder=3;s.renderOrder=3;
 }
 t.warning={plan:A,objects:[E,i,s]},
 q("message").textContent=(marked?(marked==="jefe"?"Jefe: ":"Guardia: "):"")+A.caption+" · "+A.avoid''')
one('if(!m&&p<Math.max(2.05,s.reach)*.92','if(marcaFlanco(t,e)){r=true;}else if(!m&&p<Math.max(2.05,s.reach)*.92')
one('if(Y.beast){(!it||!At?.done||Y.hp===0)&&aK(Y,rA,t),vn(Y,Y.sp.visible);continue}','if(Y.beast){(!it||!At?.done||Y.hp===0)&&aK(Y,rA,t),marcaMarcaSuelo(Y,Y.sp.visible),vn(Y,Y.sp.visible);continue}')
one('(Y.type||Y.beast)&&(ee(Y),Y.clock=0,Y.phase=!1),vn(Y,!1);continue}', 'marcaMarcaSuelo(Y,false);(Y.type||Y.beast)&&(ee(Y),Y.clock=0,Y.phase=!1),vn(Y,!1);continue}')
one('testMarca:id=>', '''testMarcaColocacion:()=>Jt.filter(a=>marcaRol(a)).map(a=>({role:marcaRol(a),id:a.n.bestiary,x:a.sp.position.x,z:a.sp.position.z,ring:!!a.marcaRing?.visible,warning:a.warning?.plan.shape??null,danger:a.warning?.objects?.[0]?.material?.opacity??null,flanks:a.marcaFlanks||0})),testMarcaStress:()=>{
 const boss=Jt.find(a=>marcaRol(a)==="jefe"),guard=Jt.find(a=>marcaRol(a)==="guardia");
 if(!boss||!guard)return false;
 const x=boss.sp.position.x,z=boss.sp.position.z;
 W.set(x-2.9,yA(x-2.9,z),z);qt.set(0,0,0);
 ee(guard);guard.clock=0;guard.phase=false;
 guard.spawnX=x-.44;guard.spawnZ=z+.31;
 guard.sp.position.set(guard.spawnX,yA(guard.spawnX,guard.spawnZ),guard.spawnZ);
 return true;
},testMarca:id=>''')
out.write_bytes(s.encode())

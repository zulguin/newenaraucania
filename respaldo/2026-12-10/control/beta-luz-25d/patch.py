from pathlib import Path
import sys
inp,out=sys.argv[1:3]
s=Path(inp).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:110],s.count(a))
 s=s.replace(a,b,1)
one('function SR(t,A,e,i){',(Path(__file__).parent/'luz.js').read_text()+'\nfunction SR(t,A,e,i){')
one("function uR(){if(ht){", "function uR(){villaLuzBatch=null;if(ht){")
one('let m=new ot(p,h);m.position.set(a,0,o),m.userData.disposable=h.map,ht.add(m),Ka.push(m);let c=[];',
    'let m=new ot(p,h);const villaIluminada=JA==="europe"&&t.label==="Villa de la Corona";if(villaIluminada)villaLuzPlaza(h);m.position.set(a,0,o),m.userData.disposable=h.map,ht.add(m),Ka.push(m);let c=[];')
one('JA==="europe"&&t===parcelaRelieve&&!casaRelieve&&z<14?construirCasaRelieve(A,y,L,x):Nt(V,A,y,L,x),qI(y,L,4.1,1.8),c.push({x:y,z:L})}',
    'let casa=JA==="europe"&&t===parcelaRelieve&&!casaRelieve&&z<14?construirCasaRelieve(A,y,L,x):Nt(V,A,y,L,x);if(villaIluminada&&casa?.isSprite)villaLuzCasa(casa);qI(y,L,4.1,1.8),c.push({x:y,z:L})}if(villaIluminada)villaLuzSombras(c);')
if '--qa' in sys.argv:
 one("var da=false;window.NewenWorldTour=", "var da=true;window.NewenWorldTour=")
 one('testSoundEvents:()=>Si.drain()', '''testVillaLuz:async (op)=>{
 const stats=()=>({zone:JA,draws:ho.info.render.calls,triangles:ho.info.render.triangles,px:[ho.domElement.width,ho.domElement.height],x:W.x,z:W.z,hp:fA,houses:ar.find(v=>v.id===parcelaRelieve?.id)?.buildings,near:Zt?.id});
 if(op==="start"){
  ai="french_f";await co("europe",null,null,false);
  const v=st.find(u=>u.label==="Villa de la Corona");if(!v)throw Error("villa no encontrada");
  W.set(v.x-1.3,yA(v.x-1.3,v.z+1.2),v.z+1.2);qt.set(0,0,0);
  const y=yA(v.x,v.z);ut.position.set(v.x+2,y+14.4,v.z+15.8);
  ni.set(v.x,y+1,v.z-.8);ut.lookAt(ni);ut.updateMatrixWorld();LE(0,true);
  return {...stats(),name:v.label,id:v.id,active:!!villaLuzBatch,site:ar.find(a=>a.id===v.id)};
 }
 if(typeof op==="boolean")villaLuzCambiar(op);
 if(op==="saves")return Object.keys(localStorage).sort().map(key=>[key,localStorage.getItem(key)]);
 if(op==="profile"){let a=[];for(let j=0;j<18;j++){const t=performance.now();ho.render(te,ut);ho.getContext().finish();a.push(performance.now()-t);}return a;}
 ho.render(te,ut);return stats();
 },testSoundEvents:()=>Si.drain()''')
Path(out).write_text(s)

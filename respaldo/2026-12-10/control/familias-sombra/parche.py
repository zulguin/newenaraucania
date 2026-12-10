from pathlib import Path
from io import BytesIO
from base64 import b64encode
from sprites import atlas
import sys
src,out=map(Path,sys.argv[1:]);s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-marcha-atuendos','newen-prueba-familias-sombra')
urls=[]
for role in ('boss','guard'):
 with BytesIO() as mem:
  atlas(role).save(mem,format='WEBP',lossless=True,method=5)
  urls.append(f'"sombra_{role}":"data:image/webp;base64,{b64encode(mem.getvalue()).decode()}",')
print('Atlas codificados:',sum(len(x) for x in urls),'bytes')
one('"topo_lava":"data:image/webp;base64,',''.join(urls)+'"topo_lava":"data:image/webp;base64,')
one('function topoModel(k){','''function topoModel(k,zone){
 if(zone===4&&(k==="sello"||k==="vitral"))return {asset:k==="vitral"?"sombra_boss":"sombra_guard",
  cols:4,rows:6,foot:166,pose:[0,1,2,3,4,5],source:"newen/familias-sombra"};
''')
one('.map(k=>topoModel(k).asset);','.map(k=>topoModel(k,i).asset);')
one('topoModel(tr.species),asset','topoModel(tr.species,tr.i),asset')
one('sello:["Demonio Rompesellos",','sello:[iSelloName(),') if False else None
one('return {i,id,species,label:a[0],patterns:', 'return {i,id,species,label:i===4&&species==="sello"?"Sabueso Rompesellos":a[0],patterns:')
one('t.topo.patterns[Q%t.topo.patterns.length]', 't.topo.patterns[(a.source==="newen/familias-sombra"?t.turn:Q)%t.topo.patterns.length]')
one('const unit=Ar(s,t[asset],[asset,model.cols,model.rows,model.foot,tr.color]);','''const unit=Ar(s,t[asset],[asset,model.cols,model.rows,model.foot,tr.color]);
 if(model.source==="newen/familias-sombra"){
  if(tr.mini)unit.sp.scale.multiplyScalar(.77);
  unit.sp.material.toneMapped=false;
 }''')
one('cue:x.lastPlan?.kind,warning:!!x.warning,patterns:', 'cue:x.lastPlan?.kind,warning:!!x.warning,label:x.topo.label,pose:x.drawInfo?.pose,col:x.drawInfo?.col,patterns:')
out.write_bytes(s.encode())

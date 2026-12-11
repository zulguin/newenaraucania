"""Aplicar sobre candidato con los biomas de arena y el patio ya integrados."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
s=Path(sys.argv[1]).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
one('function arenaBioStart(a){',(root/'ruinas.js').read_text()+'\nfunction arenaBioStart(a){')
one(' if(k==="magia")arenaRayoStart(a);',' ruinaMarStart(a,a.biomaMeshes[0]);\n if(k==="magia")arenaRayoStart(a);')
one('}\nfunction arenaRayoRead(a,raw)',' ruinaMarTick(a);\n}\nfunction arenaRayoRead(a,raw)')
if '--qa' in sys.argv:
 one('testSoundEvents:()=>Si.drain()','''testRuinasMar:({wide=false}={})=>{
   const a=eA;if(!a)return null;
   if(wide){const y=yA(a.x,a.z);ut.position.set(a.x+.2,y+14.6,a.z+16.7);ni.set(a.x,y+.64,a.z-.15);ut.lookAt(ni);ut.updateMatrixWorld();ho.render(te,ut);}
   return {nombre:a.bioma[1],fx:!!a.ruinaMar,compilado:a.ruinaMar?.compilado??false,clock:a.ruinaMar?.clock.value??null,
    cubiertas:a.cover.map(c=>[c.x,c.z,c.r,c.feature]),colliders:a.cover.length,draws:ho.info.render.calls,
    peces:(a.fish||[]).map(f=>[f.position.x,f.position.y,f.position.z,f.visible]),
    burbujas:(a.biomaBits||[]).filter(i=>i.dot.visible).map(i=>i.dot.position.toArray()),
    centro:a.patio?.name??null,radio:[a.rx,a.rz],ritmo:pA,batches:a.biomaMeshes.length};
  },testSoundEvents:()=>Si.drain()''')
Path(sys.argv[2]).write_text(s)

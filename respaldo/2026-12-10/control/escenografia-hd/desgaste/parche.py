from pathlib import Path
import sys
p=Path(__file__).parent
s=Path(sys.argv[1]).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('pos=[],col=[],rip=[]; let tx=a.x,ty=0,tz=a.z,agua=0;', 'pos=[],col=[],rip=[],wearTypes=[]; let tx=a.x,ty=0,tz=a.z,agua=0,desgaste=1;')
one('col.push(...rgb);rip.push(agua);','col.push(...rgb);rip.push(agua);if(ix===0||ix===6)wearTypes.push(desgaste);')
one(' function escudo(x,y,z,r,kind=0,land=false){',(p/'detalle.js').read_text()+'\n function escudo(x,y,z,r,kind=0,land=false){\n  if(ix===0||ix===6)return escudoGastado(x,y,z,r,kind,land);')
one('   escudo(s*.34,.63,.57*r,r*.61,index,false);','   escudo(s*.34,.63,.57*r,r*.61,index,false);\n   if(index===0)corazaGastada(.42,.405,.51,r*.48,0);')
one('   escudo(s*.07,.87,.51*r,r*.72,index,false);','   escudo(s*.07,.87,.51*r,r*.72,index,false);\n   if(index===0||index===3)corazaGastada(.44*s,.42,.65,r*.58,1);')
one(' const mesh=arenaBioMesh(a,new ot(g,mat));\n a.patio=', (p/'material.js').read_text()+'\n const mesh=arenaBioMesh(a,new ot(g,mat));\n a.patio=')
if '--qa' in sys.argv:
 one(' if(op==="wide"){',''' if(op==="wearClose"){
  const c=a.cover[0], y=yA(c.x,c.z);
  ut.position.set(c.x+1.55,y+3.16,c.z+5.45);ni.set(c.x,y+.75,c.z);ut.lookAt(ni);ut.updateMatrixWorld();
  ho.render(te,ut);
  return {props:a.patio.scenarioBits,triangles:a.patio.triangles,draws:ho.info.render.calls,wear:!!a.patio.mesh.geometry.getAttribute("wearType"),cover:a.cover.map(c=>[c.x,c.z,c.r])};
 }
 if(op==="wide"){''')
Path(sys.argv[2]).write_text(s)

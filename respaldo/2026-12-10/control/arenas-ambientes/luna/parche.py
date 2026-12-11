from pathlib import Path
import sys
src,dst=sys.argv[1:3]
d=Path(__file__).parent
s=Path(src).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('  }else if(ix===2||ix===7||ix===8){', '  }else '+(d/'altar.js').read_text().strip())
one('ix===8?2.02:1.62','1.62')
one('   if(ix===8){ann(0,1.18,0,.68,.052,pale,14);ann(0,1.85,0,.59,.044,trim,14);}\n','')
one('function arenaBioStart(a){',(d/'moon.js').read_text()+'\nfunction arenaBioStart(a){')
one(' patioConstruir(a);\n if(k==="magia")arenaRayoStart(a);',' patioConstruir(a);\n patioLunaSantuario(a);\n if(k==="magia")arenaRayoStart(a);')
if '--qa' in sys.argv:
 one(' if(op==="wide"){',''' if(op==="altarLive"){
  const u=a.rayo;if(!u)return null;
  if(u.idx<0)u.idx=2;const [x,z]=arenaRayoCenter(a,u);u.until=pA+1.5;arenaRayoTick(a);
  const v=new b().copy(a.lunaSantuario.moon.position).project(ut);
  return {x,z,visible:u.warn.visible,moon:[v.x,v.y],warningOrder:u.warn.renderOrder,cover: a.cover.length};
 }
 if(op==="wide"){''')
Path(dst).write_text(s)

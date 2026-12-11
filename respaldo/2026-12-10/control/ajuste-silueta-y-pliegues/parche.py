from pathlib import Path
import sys
d=Path(__file__).parent;s=Path(sys.argv[1]).read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b,1)
once('const NewenCorteVestuario=(()=>{',(d/'pliegues.js').read_text()+'\nconst NewenCorteVestuario=(()=>{')
once('if(p?.parts)p=p.parts.back||null;\n  if(!p)return false;','if(p?.parts)p=p.parts.back||null;\n  if(!p)return false;\n  if(NewenPliegues.live)return NewenPliegues.hem(c,p,x,y,h,time);')
once('NewenCorteVestuario.relief(p.corte,xx,yy,arm,p.g))*inside','NewenCorteVestuario.relief(p.corte,xx,yy,arm,p.g)+NewenPliegues.facet(p.corte,xx,yy,arm,p.g))*inside')
Path(sys.argv[2]).write_text(s)

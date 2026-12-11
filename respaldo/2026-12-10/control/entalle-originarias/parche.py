from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b,1)
one('const NewenPliegues=(()=>{',(d/'atuendo.js').read_text()+'\nconst NewenPliegues=(()=>{')
one('const elegant=p.corte?.fit==="entallado", strong=p.corte?.fit==="fuerte";','const elegant=p.corte?.fit==="entallado", strong=p.corte?.fit==="fuerte", originaria=NewenOriginarias.get(p.hero);')
one('const length=elegant?.73+(p.corte?.drop??.86)*.029:.66+p.pattern*.013;', 'const length=originaria?.745+(p.corte?.drop??.86)*.040:elegant?.73+(p.corte?.drop??.86)*.029:.66+p.pattern*.013;')
one('const w=width+wide, upper=elegant?.085:.152, mid=elegant?.098:.217,d=fall+dip;', 'const w=width+wide-(originaria?.038:0), upper=originaria?.052:elegant?.085:.152, mid=originaria?.063:elegant?.098:.217,d=fall+dip;')
one('a.bezierCurveTo(upper+.063,.142,mid,.255,mid+.027,.37);','a.bezierCurveTo(upper+(originaria?.031:.063),.142,mid,originaria?.273:.255,mid+.027,.37);')
one('if(layout===0){drape(-1,.98,.005,.012);drape(1,.70,-.04,-.014);}','if(originaria){NewenOriginarias.sideCloth(c,p,fall,kick);drape(-1,1,.023,.008);drape(1,.70,-.023,-.023);}\n  else if(layout===0){drape(-1,.98,.005,.012);drape(1,.70,-.04,-.014);}')
one('details=[1.5,2.0,2.5,3.5,4.7,6.1][p.g],arm=kind==="armor";','details=[1.5,2.0,2.5,3.5,4.7,6.1][p.g],arm=kind==="armor",originaria=arm?NewenOriginarias.get(p.hero):null;')
one('NewenPliegues.facet(p.corte,xx,yy,arm,p.g))*inside','NewenPliegues.facet(p.corte,xx,yy,arm,p.g)+NewenOriginarias.clothRelief(originaria,xx,yy,p.g))*inside')
# Finish the same original equipment, preserving its UVs, transparency and pivot.
Path(sys.argv[2]).write_text(s)

from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('function bowDress(c,row,col,ends=[87,20,263],hold=null){','''const puntaFlechaCargada=x=>Math.max(168,x+140)+3;
function bowDress(c,row,col,ends=[87,20,263],hold=null){''')
one('const tip=Math.max(168,x+140),shaft=', 'const tip=puntaFlechaCargada(x)-3,shaft=')
one('return {ready,draw,describe,weaponPlan,bodyReady:', 'return {ready,draw,describe,weaponPlan,puntaFlechaCargada,bodyReady:')
one('return i?.bow?{u:(256+(i.front[0]-de.foot[0]+4)*2*e)/512,v:(302+(i.front[1]-de.foot[1])*2)/320}:null','''if(!i?.bow)return null;
 if(!new URLSearchParams(location.search).has("flecha-anterior")){
  // Projectile replaces the visible arrow in the last fully-drawn frame; both use the same local tip.
  const p=Ci.weaponPlan("arco",de.classes[le][t*de.cols+3],t,3);
  if(p?.bow){
   const tip=(Ci.puntaFlechaCargada(p.bow.rx)-p.sx)*p.scale,k=320/de.h;
   return {u:(256+(p.front[0]+Math.cos(p.a)*tip-de.foot[0])*k*e)/512,
    v:(302+(p.front[1]+Math.sin(p.a)*tip-de.foot[1])*k)/320};
  }
 }
 return {u:(256+(i.front[0]-de.foot[0]+4)*2*e)/512,v:(302+(i.front[1]-de.foot[1])*2)/320}''')
Path(sys.argv[2]).write_text(s)

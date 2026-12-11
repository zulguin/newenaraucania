from pathlib import Path
import argparse
p=argparse.ArgumentParser()
p.add_argument("source",type=Path);p.add_argument("target",type=Path)
a=p.parse_args()
s=a.source.read_text()
def sub(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old))
 s=s.replace(old,new,1)
sub('function Wp(t,A,e,i,a,o,s,n,r,E,l=!1){', '''// Coreografía a pie: el punto 5.5 es el impacto de los ataques de macana.
const macanaCoord=Object.freeze({
 grip:[[0,0],[-7,-8],[-15,-20],[-23,-29],[-18,-30],[18,-17],[25,8],[0,0]],
 tilt:[-.13,-.50,-1.05,-1.53,-1.48,.95,2.10,-.13],
 body:[0,-3,-6,-8,-7,10,12,0],
 drop:[0,1,3,6,5,4,8,0],
 steps:[0,1,3,7,9,14,13,0],
});
const macanaCoordEnabled=!new URLSearchParams(location.search).has("macana-anterior");
function Wp(t,A,e,i,a,o,s,n,r,E,l=!1){''')
sub('S=C||qp[A]||qp.mano,u=ea(n??s,0,7)', 'mc=macanaCoordEnabled&&U&&!l&&t==="m_h"&&A==="macana",S=mc?macanaCoord:C||qp[A]||qp.mano,u=ea(n??s,0,7)')
sub('ea(G[1],C?-34:-24,16)', 'ea(G[1],C||mc?-34:-24,16)')
sub('H=C?qi(C.body,u)*(l?.78:1):U?', 'H=mc?qi(macanaCoord.body,u):C?qi(C.body,u)*(l?.78:1):U?')
sub('y=z?qi([0,2,5,8,6,7,11,0],u):0', 'y=z?qi(mc?macanaCoord.drop:[0,2,5,8,6,7,11,0],u):0')
sub('let rA=qi([0,1,4,9,14,19,15,0],u)','let rA=qi(mc?macanaCoord.steps:[0,1,4,9,14,19,15,0],u)')
sub('if(U&&["macana","arpon","baston"].includes(A)&&t!=="m_f")','if(mc){w=[-d[0]*.35,d[1]*.20]}else if(U&&["macana","arpon","baston"].includes(A)&&t!=="m_f")')
sub('C=V=>Math.round(V*2)/2,S=vk(A,','C=V=>Math.round(V*2)/2,pos=macanaCoordEnabled&&A==="m_h"&&Q==="macana"&&!o&&(e===2||e===3)?Math.round(k*4)/4:C(k),S=vk(A,')
sub('Q,e,i,C(k),e===1?C(B)','Q,e,i,pos,e===1?C(B)')
sub('p=E&&M?[Math.round(E.pose*2)/2,','p=E&&M?[macanaCachePose(le,t,o,E.pose),')
sub('Math.round((g.lookMotion?.pose||0)*2),Math.round','macanaCachePose(t,g.row,g.mounted,g.lookMotion?.pose||0),Math.round')
sub('function Wp(t,A,e,i,a,o,s,n,r,E,l=!1){let','''function macanaCachePose(id,row,mounted,pose){
 const scale=macanaCoordEnabled&&id==="m_h"&&(row===2||row===3)&&!mounted?4:2;
 return Math.round(pose*scale)/scale;
}
function Wp(t,A,e,i,a,o,s,n,r,E,l=!1){let''')
a.target.write_text(s)

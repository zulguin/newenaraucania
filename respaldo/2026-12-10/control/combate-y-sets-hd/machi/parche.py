from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
sub('function macanaCachePose(id,row,mounted,pose){','''// Machi: the equipped artwork holds a drum in the other hand. Don't move that arm off its instrument.
const machiGestoEnabled=!new URLSearchParams(location.search).has("machi-anterior");
const machiGesto={
 grip:[[0,0],[-4,-9],[-10,-20],[-13,-26],[14,-21],[19,-14],[9,-9],[0,0]],
 tilt:[-.13,-.30,-.55,-.61,.69,.76,.41,-.13],
 body:[0,-1,-5,-7,5,8,4,0],
 dip:[0,1,3,5,4,3,2,0],
 step:[0,0,0,0,0,0,0,0]
};
const machiPose=(age,release,impact)=>age<release?3.65*ea(age/release):age<impact
 ?4+1.25*ea((age-release)/(impact-release)):Math.min(7,5.25+1.75*(age-impact)/.19);
function macanaCachePose(id,row,mounted,pose){''')
# 3.65 to 4 continuity; release lands in the exact on-orb pose.
sub('3.65*ea(age/release)','4*ea(age/release)')
sub('macanaCoordEnabled&&id==="m_h"&&(row===2||row===3)&&!mounted?4:2','((macanaCoordEnabled&&id==="m_h")||(machiGestoEnabled&&id==="m_f"))&&(row===2||row===3)&&!mounted?4:2')
sub('C=U&&A==="baston"&&t==="b_f"&&!l?cacuBastonApoyo:', 'mg=machiGestoEnabled&&U&&A==="baston"&&t==="m_f"&&!l,C=mg?machiGesto:U&&A==="baston"&&t==="b_f"&&!l?cacuBastonApoyo:')
sub('if(mc){w=[-d[0]*.35,d[1]*.20]}else','if(mg){w=[0,0]}else if(mc){w=[-d[0]*.35,d[1]*.20]}else')
sub('pos=macanaCoordEnabled&&A==="m_h"&&Q==="macana"&&!o&&(e===2||e===3)?Math.round(k*4)/4:C(k)', 'pos=macanaCachePose(A,e,o,k)')
sub('let O=K*V.pivote[1],f=d+Math.sin(F)*O,X=z-Math.cos(F)*O;Object.assign(ch,{u:(256+a*f)/512,v:X/320,weapon:Q,angle:F})',
'''let glow=machiGestoEnabled&&A==="m_f"&&Q==="baston"&&!bw&&!o,oy=K*((glow?.13:0)-V.pivote[1]),
 ox=glow?K*w.width/w.height*(.53-V.pivote[0]):0,f=d+Math.cos(F)*ox-Math.sin(F)*oy,
 X=z+Math.sin(F)*ox+Math.cos(F)*oy;Object.assign(ch,{u:(256+a*f)/512,v:X/320,weapon:Q,angle:F})''')
sub('if(G==="b_f"&&Xo(G)&&ii.weapon&&!ji){','''if(machiGestoEnabled&&G==="m_f"&&Xo(G)&&ii.weapon&&!ji){
   D.pose=machiPose(Q,B,U);
   muestraPesoAtaque={tipo:"machi",pose:D.pose,phase:Q<B?"apoyo":Q<U?"pulso":"recuperación"};
  }else if(G==="b_f"&&Xo(G)&&ii.weapon&&!ji){''')
sub('return{pose:l,gait:E.gait,speed:r}}var kp=', 'if(E.row===2&&machiGestoEnabled&&i.hero==="m_f"&&o>0&&s>o)l=machiPose(t,o,s);return{pose:l,gait:E.gait,speed:r}}var kp=')
# A healing skill still resolves at the caster/ground; only the staff casting glint uses the crystal.
sub('h=g||M;if(h){let I=', 'machiHeal=e.healing&&machiGestoEnabled&&!Qt&&le==="m_f"?lE():null,h=g||M||(machiHeal?.weapon==="baston"?machiHeal:null);if(h){let I=')
sub('Be.visualPose=Pt().pose.col,Be.visualOrigin={...l}}let p=e.healing?', 'Be.visualPose=Pt().pose.col,Be.visualOrigin={...l};if(machiHeal&&h===machiHeal){ct.particles(l.x,l.y,l.z,0xdebcff,n?3:6,.52);l={x:W.x,y:W.y+.85,z:W.z}}}let p=e.healing?')
Path(sys.argv[2]).write_text(s)

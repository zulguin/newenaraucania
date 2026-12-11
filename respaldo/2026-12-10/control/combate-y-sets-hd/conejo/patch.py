#!/usr/bin/env python3
from pathlib import Path
import argparse
p=argparse.ArgumentParser()
p.add_argument("input",type=Path)
p.add_argument("output",type=Path)
a=p.parse_args()
if a.input.resolve()==a.output.resolve():p.error("Use a distinct output file")
s=a.input.read_text()
def one(old,new):
 global s
 c=s.count(old)
 if c!=1:raise ValueError(f"expected one anchor, got {c}: {old[:100]}")
 s=s.replace(old,new,1)
one("function eK(t,A,e){let i=Ss[t.type];",Path(__file__).with_name("runtime.js").read_text()+"\nfunction eK(t,A,e){if(t.quest?.rabbit)return rabbitTick(t,e,A);let i=Ss[t.type];")
one("r&&([a,o]=r),Rs(e,i[1],i[2],a,o,s);let E=ZB(",'''r&&([a,o]=r);let lunar=null;
if(t.quest?.rabbit&&i[0]==="rabbit_temple"){lunar=rabbitPose(t,i[1],a);a=lunar.frame;o=lunar.row;s=lunar.mirror;}
Rs(e,i[1],i[2],a,o,s);let E=ZB(''')
one("A.position.y=l+(g?.105:.042),t.drawInfo={...E,pose:n,col:a,row:o,asset:i[0],side:s,onRoad:g}","A.position.y=l+(g?.105:.042)+(lunar?.lift||0),t.drawInfo={...E,pose:n,col:a,row:o,asset:i[0],side:s,onRoad:g,rabbit:lunar}")
one('return Mt={move:e,slot:t,target:i,castFace:St,newenAim:aim,origin:{x:r,y:a.y+1.15,z:E},end:{x:l.x,y:yA(l.x,l.z)+.54,z:l.z}', '''const lunarStrike=!eA&&!it&&!_i&&!e.healing?rabbitAttack(i,e,W):null;
return Mt={move:e,slot:t,target:i,castFace:St,newenAim:aim,rabbitStrike:lunarStrike,origin:{x:r,y:a.y+1.15,z:E},end:lunarStrike?rabbitContact(lunarStrike,W).end:{x:l.x,y:yA(l.x,l.z)+.54,z:l.z}''')
one('if(!t.impact&&A>=e.impact){if(t.impact=!0,Be.phase=', '''if(!t.impact&&A>=e.impact){const luna=t.rabbitStrike?rabbitContact(t.rabbitStrike,W):null;
if(luna){a=t.end=luna.end;Be.rabbitContact={hit:luna.hit,dist:luna.dist,point:luna.end,reach:rabbitMeleeReach};}
if(t.impact=!0,Be.phase=''')
one('else{let l=e.radius?Jt.filter(g=>g.hp>0','else{let l=luna?(luna.hit?[o]:[]):e.radius?Jt.filter(g=>g.hp>0')
one('e.kind==="shot"&&r||(e.fx==="agua"||e.fx==="lava"||e.fx==="arcana"?ct.impact(e.fx,a.x,a.z,r?2:n?4:9):ct.ring(a.x,a.z,e.color,.38,t.slot===2?2.55:1.45))','''if(luna){if(Be.hits)ct.particles(a.x,a.y+.08,a.z,e.color,n?4:8,1.15);}
else e.kind==="shot"&&r||(e.fx==="agua"||e.fx==="lava"||e.fx==="arcana"?ct.impact(e.fx,a.x,a.z,r?2:n?4:9):ct.ring(a.x,a.z,e.color,.38,t.slot===2?2.55:1.45))''')
one('r&&(!e.metalCut||Be.hits)){let l={...a,y:a.y+(e.healing?.52:.37)}','r&&(!luna||Be.hits)&&(!e.metalCut||Be.hits)){let l={...a,y:a.y+(e.healing?.52:.37)}')
one('const idle=close?.beast?.source==="newen/familias-sombra"?rumboDeAtaque(close):null;', '''const lunarIdle=close?.quest?.rabbit&&close.hp>0&&fA>0&&!jt.busy&&ve.armed(close.quest)&&go()===close.quest&&Math.hypot(close.sp.position.x-W.x,close.sp.position.z-W.z)<=3.35;
  const idle=close?.beast?.source==="newen/familias-sombra"||lunarIdle?rumboDeAtaque(close):null;''')
a.output.write_text(s)

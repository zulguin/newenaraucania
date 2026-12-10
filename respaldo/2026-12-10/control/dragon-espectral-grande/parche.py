from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa='--qa' in sys.argv[3:]
if not qa: assert sha256(raw).hexdigest()=="4574615644855605845b4993e91e67b1279778cf567f55710d106ca078ca2603"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('  Fi.push({...src,id:row.id,name:row.name,category:"Premios de arena",arenaBase:src.id,scaleGroup:undefined});',
'''  const big=row.id==="arena-dragon"?{height:src.height*1.52,widthScale:(src.widthScale||1)*1.12,riderHeight:src.riderHeight*1.40}:{};
  Fi.push({...src,...big,id:row.id,name:row.name,category:"Premios de arena",arenaBase:src.id,scaleGroup:undefined});''')
one('if(!$&&F.id.startsWith("n257"))','if(!$&&(F.arenaBase||F.id).startsWith("n257"))')
one('nA=PQ(F,Y,vt,m,C,ge,$);if(F.stance', '''nA=PQ(F,Y,vt,m,C,ge,$);
 if(F.id==="arena-dragon"){
  // The hip stays over the saddle in each frame, not over the extended wing.
  const perch=[[.540,.555],[.538,.560],[.587,.501],[.551,.603]][UA]||[.54,.555];
  nA.x=perch[0];nA.y=perch[1];nA.rise*=.55;
 }
 if(F.stance''')
if qa:
 one('texture:Hg?.image instanceof HTMLCanvasElement,mode:pe.mode','texture:Hg?.image instanceof HTMLCanvasElement,mode:pe.mode,height:Bi().height,width:VA.scale.x,anchor:VA.userData.rider?.userData.anchor,face:St,riderVisible:!!VA.userData.rider?.visible')
 one('if(op==="finish"&&eA&&!eA.outcome)Ik(arg);','''if(op==="finish"&&eA&&!eA.outcome)Ik(arg);
 if(op==="move"){at.x=arg;at.y=0;}
 if(op==="draw"){ho.render(te,ut);}
''')
out.write_bytes(s.encode())

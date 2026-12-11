from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa='--qa' in sys.argv[3:]
assert sha256(raw).hexdigest()==('36e45bc564483fe63bb535a337eff54c3cfeb27ca441141cdf0f193a86df530f' if qa else 'a508c551f1359cee0d6fbbaf179bde4ad69cd8f32ac27878d8daf3b0a3ade102')
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('const arenaForjaCache=new Map();',Path(__file__).with_name("hd.js").read_text()+'\nconst arenaForjaCache=new Map();')
one('c.width=384;c.height=512;const p=c.getContext("2d");\n p.scale(2,2);', 'c.width=576;c.height=768;const p=c.getContext("2d");\n p.scale(3,3);')
one('const image=c,pivote=kind==="cadena"','forjaHDAcabado(c,p,kind,dye);\n const image=c,pivote=kind==="cadena"')
one('oi.spawn(g?{...e,cleanBow:!0}:e,"travel",l,p,{low:n,face:s})','!e.healing&&forjaFXSuena("release",l,s),oi.spawn(g?{...e,cleanBow:!0}:e,"travel",l,p,{low:n,face:s})')
one('arenaMarca(eA,t,A,before-A.hp),A.hit=.19','arenaMarca(eA,t,A,before-A.hp),t===eA.me&&before>A.hp&&forjaFXSuena("hit",{x:A.sp.position.x,y:A.sp.position.y+.82,z:A.sp.position.z}),A.hit=.19')
if qa:
 one('testArmasArena:async (id,carry=false)=>{','''testForjaHD:(op)=>{if(op==="reset"){forjaFXLast=-5;forjaFXStats={release:0,hit:0,last:null};}if(op==="near"&&eA){
   const a=eA,other=a.units.find(u=>u!==a.me);other.mode="remote";other.velocity.set(0,0,0);other.pending=null;
   const best=[0,.22,.4,-.22,-.40].map(k=>a.z+a.rz*k).find(z=>!arenaCoverBetween(a,{x:a.x-1.12,z},{x:a.x+1.12,z})&&a.cover.every(p=>Math.hypot(p.x-(a.x-1.12),p.z-z)>p.r&&Math.hypot(p.x-(a.x+1.12),p.z-z)>p.r))??a.z;
   W.set(a.x-1.12,yA(a.x-1.12,best),best);other.sp.position.set(a.x+1.12,yA(a.x+1.12,best),best);Mt=null;si=pA-5;Ys.fill(0);
  }return {...forjaFXStats,hp:eA?.units.find(x=>x!==eA.me)?.hp};},testArmasArena:async (id,carry=false)=>{''')
out.write_bytes(s.encode())

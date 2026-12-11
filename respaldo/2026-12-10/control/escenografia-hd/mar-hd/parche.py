from pathlib import Path
from sys import argv
p=Path(argv[1]);out=Path(argv[2]);s=p.read_text()
def ins(a,b):
 global s
 if s.count(a)!=1:raise SystemExit(f"Ancla ambigua o faltante: {a}")
 s=s.replace(a,b,1)
ins(" ruinaMarStart(a,a.biomaMeshes[0]);"," ruinaMarStart(a,a.biomaMeshes[0]);\n marHDStart(a);")
ins(" ruinaMarTick(a);"," ruinaMarTick(a);\n marHDTick(a);")
ins("function arenaRayoRead(a,raw){",Path(__file__).with_name("mar-hd.js").read_text()+"\nfunction arenaRayoRead(a,raw){")
if "--qa" in argv[3:]:
 ins("testRuinasMar:({wide=false}={})=>{","testMarHD:(op)=>{const a=eA,s=a?.marHD;if(!s)return null;const p=a.me.sp.position;if(op==='near'||op==='far'){const x=op==='near'?Math.min(a.x+a.rx*.55,s.cx):a.x;const z=op==='near'?s.z+1.48:a.z;p.set(x,yA(x,z),z);}if(typeof op==='number'){s.qaFrom??=p.clone();const x=s.qaFrom.x+(a.x+a.rx*.55-s.qaFrom.x)*op;const z=s.qaFrom.z+(s.z+1.48-s.qaFrom.z)*op;p.set(x,yA(x,z),z);}if(op==='inspect')ho.render(te,ut);const proj=(m)=>new b().copy(m.position).project(ut).toArray();return {amount:s.amount,crack:s.crack.visible,near:s.near,shark:s.shark.position.toArray(),water:proj(s.water),view:proj(s.shark),floor:a.ruinaMar.compilado,fish:a.fish.length,draws:ho.info.render.calls,cover:a.cover.map(q=>[q.x,q.z,q.r]),hp:a.me.hp,loc:p.toArray(),range:[a.x,a.z,a.rx,a.rz],mesh:a.biomaMeshes.length};},testRuinasMar:({wide=false}={})=>{")
out.write_text(s)

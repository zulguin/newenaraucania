from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
from patch import apply

repo=Path(__file__).resolve().parents[2]
folder=repo/'.newen-colonos-music/mundo'
source={p.name:p.read_bytes() for p in folder.glob('*.js')}
before=source.copy()
apply(source)
assert {k for k in source if source[k]!=before[k]}=={'motion.js','hd-motion-mesh.js','hd-newen-rig.js','world.js'}
with TemporaryDirectory() as tmp:
 for name in ['motion','hd-motion-mesh']:
  Path(tmp,name+'.mjs').write_bytes(source[name+'.js'])
 subprocess.run(['node','--input-type=module','-e',r"""
import A from 'node:assert/strict';
import {projectedFoot,animatedRig} from './hd-motion-mesh.mjs';
import {locomotion,motionState} from './motion.mjs';
for(const run of [0,1]){
 for(let i=0;i<80;i++){
  const [a,b]=[-1,1].map(side=>projectedFoot(i/10,side,run,262));
  A.ok(a[1]===0||b[1]===0,'no grounded foot');
  A.ok(a[1]<=0&&b[1]<=0);
 }
 A.deepEqual(projectedFoot(0,1,run,262),projectedFoot(4,-1,run,262));
 A.deepEqual(projectedFoot(0,1,run,262),projectedFoot(8,1,run,262));
 const end=run?.51:.60;
 A.ok(Math.abs(projectedFoot(end*8-.000001,1,run,262)[0]-projectedFoot(end*8+.000001,1,run,262)[0])<.001);
 A.ok(projectedFoot(1,1,run,262)[0]>projectedFoot(2,1,run,262)[0]);
}
for(const id of ['m_h','c_h','c_f','s_h','s_f','b_h','b_f','m_f']){
 for(const look of ['base','gear','variant']){
  for(const speed of [5,10]){
   const rig=animatedRig(id,'arpon',look,175,262,1,2,2,2,speed);
   for(const x of [0,.25,.50,.75,1]){
    for(const y of [0,.4,.65,.8,1]) A.ok(rig.point(x,y).every(Number.isFinite));
   }
  }
 }
}
const s=motionState();
const cfg={dt:.04,speed:5,dx:5,dz:0,clock:1,attackAge:20,mounted:false};
locomotion(s,{...cfg,distance:.2});const step=s.gait;
A.ok(step>0);A.equal(s.mode,'caminata');
locomotion(s,{...cfg,distance:0});A.equal(s.gait,step);
locomotion(s,{...cfg,speed:10,distance:.4});A.equal(s.mode,'carrera');
locomotion(s,{...cfg,attackAge:.25});A.equal(s.mode,'lanzamiento');
const m=motionState();locomotion(m,{...cfg,mounted:true,distance:.0});
A.equal(m.gait,(cfg.dt*cfg.speed*1.60)%8);
console.log('PASS: eight HD rigs x three looks x two speeds; alternating contacts and cycle continuity; stop/blocked stride; cast phase and mounted cadence preserved');
"""],cwd=tmp,check=True)

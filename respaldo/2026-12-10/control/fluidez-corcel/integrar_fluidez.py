from pathlib import Path
import sys,hashlib
base,out=map(Path,sys.argv[1:])
raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456'
s=raw.decode()
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:120])
    s=s.replace(a,b,1)
where='function CB(t,A,e,i,{locked:a=!1,idleFace:o=1,onFoot:s=!1}={}){'
runtime='''const caballoPulido=mount=>mount.id==="biobio-corcel"||mount.id==="n267RoyalHorse";
function orientarCorcel(t,dx,dz,dt,locked){
 if(locked||dt<=0){t.turn=0;t.horseTurn=null;return t;}
 const side=.945*dx+.322*dz,depth=.945*dz-.322*dx;
 const moving=Math.hypot(side,depth)>Math.max(.011,dt*.39);
 if(moving){
   const ratio=Math.abs(depth)/Math.max(.001,Math.abs(side));
   // Two different thresholds at each boundary keep diagonals stable under joystick jitter.
   const front=t.view==="frente"||t.view==="espalda";
   const diag=t.view?.startsWith("diagonal");
   t.view=ratio>(front?1.48:1.9)?depth<0?"espalda":"frente":
          ratio>(diag?.38:.59)?depth<0?"diagonal posterior":"diagonal frontal":"perfil";
   if(!t.horseTurn&&Math.abs(side)>Math.max(.011,dt*.51,Math.abs(depth)*.19)){
     const target=side<0?-1:1;
     if(target!==t.face)t.horseTurn={time:0,target,switched:false};
   }
 }
 if(!t.horseTurn){t.turn=0;return t;}
 const turn=t.horseTurn;
 turn.time=Math.min(.17,turn.time+dt);
 const p=turn.time/.17;
 if(p>=.5&&!turn.switched){t.face=turn.target;turn.switched=true;t.changes++;}
 t.turn=Math.pow(Math.sin(Math.PI*p),2);
 if(p===1)t.horseTurn=null;
 return t;
}
function modularPasoCorcel(pose,speed,dt,mount){
 if(!caballoPulido(mount)||pose.mode!=="ride"){pose.horseSpeed=0;return speed;}
 const prev=pose.horseSpeed??0;
 pose.horseSpeed=prev+(speed-prev)*(1-Math.exp(-dt*(speed>prev?18:12)));
 return pose.horseSpeed;
}
'''
one(where,runtime+'function CB(t,A,e,i,{locked:a=!1,idleFace:o=1,onFoot:s=!1,softHorse=false}={}){if(softHorse&&!s)return orientarCorcel(t,A,e,i,a);t.horseTurn=null;')
one('CB(vt,j,z,t,{locked:pe.mode==="up"||pe.mode==="down",idleFace:It.side,onFoot:pe.mode==="foot"})',
    'CB(vt,j,z,t,{locked:pe.mode==="up"||pe.mode==="down",idleFace:It.side,onFoot:pe.mode==="foot",softHorse:caballoPulido(Bi())})')
one('distance:w*(3.42/(F.stride||3.42)),speed:m,face:St','distance:w*(3.42/(F.stride||3.42)),speed:modularPasoCorcel(pe,m,t,F),face:St')
one('testTopo:()=>','testPulidoCorcel:()=>({view:vt.view,face:vt.face,turn:vt.turn,changes:vt.changes,softSpeed:pe.horseSpeed??0,registered:caballoPulido(Bi())}),testTopo:()=>')
with out.open('xb') as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

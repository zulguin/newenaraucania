"""Newen's lightweight interpretation of the pose-first workflow.

No SpriteCast dependency or generated images. Keep Newen's authored sprites and the
same animation cache; use separate alternating stance/flight leg tracks.
"""

GROUNDED = """// Pose-first gait: one foot travels rearward against the world while grounded;
 // the other recovers forward in the air. Same atlas and same mesh budget.
export function projectedFoot(phase,side,run,height){
 const p=(((phase/8+(side<0?.5:0))%1)+1)%1, contact=lerp(.60,.51,run);
 const reach=height*lerp(.071,.119,run);
 if(p<contact){
  const k=p/contact;
  return [reach*(1-2*k),0,-height*.011*Math.sin(k*Math.PI)];
 }
 const k=(p-contact)/(1-contact), lift=Math.sin(k*Math.PI);
 return [reach*(2*s(k)-1),-height*lerp(.041,.073,run)*lift**1.35,-height*.035*lift];
}
"""

def apply(source):
 def edit(name,old,new):
  b=source[name]; old=old.encode(); new=new.encode()
  if b.count(old)!=1: raise ValueError(f'{name}: expected exactly one patch anchor {old!r}')
  source[name]=b.replace(old,new,1)
 # Prior combat patch already forwards mounted through rig and its render cache.
 if b"speed,mounted=false)" not in source['hd-motion-mesh.js']:
  edit('hd-motion-mesh.js','activity,phase,speed){','activity,phase,speed,mounted=false){')
  edit('hd-newen-rig.js','gait,speed,im,low){','gait,speed,im,low,mounted){')
  edit('hd-newen-rig.js','gait,speed,low].join','gait,speed,low,mounted].join')
  edit('hd-newen-rig.js','age,gait,speed);','age,gait,speed,mounted);')
  edit('hd-newen-rig.js','*3:0,im,low);','*3:0,im,low,mounted);')
 edit('hd-motion-mesh.js','function mixAt(track,v){',GROUNDED+'function mixAt(track,v){')
 edit('hd-motion-mesh.js','''  const swing=side*wave,step=(15+run*12)*swing,lift=-(9+run*10)*Math.max(0,swing);
  return [step,lift,step*.60-4.6*Math.abs(wave)];''','''  if(!mounted)return projectedFoot(phase,side,run,H);
  const swing=side*wave,step=(15+run*12)*swing,lift=-(9+run*10)*Math.max(0,swing);
  return [step,lift,step*.60-4.6*Math.abs(wave)];''')
 edit('hd-motion-mesh.js','const raw=attack?mixAt(track.grip,a):moving?[wave*(8+run*12),-Math.abs(wave)*3]:[0,0];','''const counter=Math.sin((phase/8-.16)*Math.PI*2);
 const raw=attack?mixAt(track.grip,a):moving?(mounted?[wave*(8+run*12),-Math.abs(wave)*3]:[counter*(8+run*10),-Math.max(0,-counter)*(2+run*3)]):[0,0];''')
 # Mounted execution is controlled separately; no effect to combat cast timing.
 # Use only actual displacement after map and collision processing for footfalls.
 edit('motion.js','clock,attackAge,mounted})','clock,attackAge,mounted,distance})')
 edit('motion.js','s.gait=(s.gait+dt*speed*(mounted?1.60:1.82))%8;', '''const travel=Number.isFinite(distance)?clamp(distance,0,dt*speed):dt*speed;
 if(mounted)s.gait=(s.gait+dt*speed*1.60)%8;
 else if(move)s.gait=(s.gait+travel*(speed>7.45?1.61:1.90))%8;''')
 edit('motion.js','s.bob=move?Math.pow(Math.sin(cycle),2)*.051:Math.sin(clock*3.2)*.011;', '''s.bob=move?Math.pow(Math.sin(cycle),2)*(mounted||att?.051:.019):Math.sin(clock*3.2)*.011;''')
 edit('world.js','locomotion(anim,{dt,speed,dx:vel.x,dz:vel.z,clock:chrono,attackAge,mounted});','''locomotion(anim,{dt,speed,dx:vel.x,dz:vel.z,clock:chrono,attackAge,mounted,
   distance:Math.hypot(pos.x-beforeX,pos.z-beforeZ)});''')

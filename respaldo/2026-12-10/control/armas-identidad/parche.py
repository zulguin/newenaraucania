from pathlib import Path
import hashlib,sys
src,dst=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa="--qa" in sys.argv
if not qa:assert hashlib.sha256(raw).hexdigest()=="80698b0a2d3be9dc516808cdaa317a2b022fa4e201e6449cf9532600be3e8483"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# Profile drawn inside the sprite's current rig. No changes to skill timings, collision or damage.
one("case 'baston':a=clampTone(.93+angle*.41,.60,1.44);scale=.43;sx=108;sy=157;rx=108;ry=207;break;","""case 'baston':
   a=row===2?[.86,.72,.47,.30,.58,.88,1.04,.89][col]:.78+angle*.29;
   scale=.46;sx=108;sy=157;rx=108;ry=213;break;""")
one("case 'arpon':a=clampTone(1.15+angle*.43,.70,1.54);scale=.43;sx=108;sy=154;rx=108;ry=206;break;","""case 'arpon':
   // The Chono opens the other hand for balance; only the primary hand grips the shaft.
   a=row===2?[1.08,.92,.73,1.13,1.55,1.61,1.27,1.08][col]:1.09+angle*.27;
   scale=.47;sx=108;sy=154;break;""")
one("muzzle:weapon==='escopeta'?[108,23]:null","muzzle:weapon==='escopeta'?[108,23]:weapon==='baston'||weapon==='arpon'?[108,16]:null")
one('function $c(){','''function firmaPunta(){
 if(!Ci||!le||!ii.weapon||ei?.row!==2||ji||Pt().bioGear?.weapon)return null;
 const family=de.names[le]?.weapon;
 if(family!=="arpon"&&family!=="baston")return null;
 const {row,col,face}=ei,pose=de.classes[le]?.[row*de.cols+col],p=Ci.weaponPlan(family,pose,row,col);
 if(!p?.muzzle)return null;
 const [x,y]=p.front,dx=p.muzzle[0]-p.sx,dy=p.muzzle[1]-p.sy,c=Math.cos(p.a),s=Math.sin(p.a),scale=320/de.h;
 return {u:(256+(x+(dx*c-dy*s)*p.scale-de.foot[0])*scale*face)/512,
         v:(302+(y+(dx*s+dy*c)*p.scale-de.foot[1])*scale)/320,weapon:family};
}
function firmaArmaFx(v,f,face){
 if(!f||!Rt.state().on||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const water=f.weapon==="arpon";
 Rt.burst(water?"agua":"arcana",v.x,v.y,v.z,water?.55:.66,.83,water?0x78e6ed:0xc784fb,water?"estela":"spiral",face);
}
function $c(){''')
one('let l=e.healing?{x:W.x,y:W.y+.85,z:W.z}:i,g=e.kind==="bow"&&!Qt&&e.mechanic==="line"?$c():null,M=e.healing?null:', 'let l=e.healing?{x:W.x,y:W.y+.85,z:W.z}:i,g=e.kind==="bow"&&!Qt&&e.mechanic==="line"?$c():null,F=!Qt&&!e.healing?firmaPunta():null,M=e.healing?null:')
one('||lE(),h=g||M;if(h){','||lE(),h=g||F||M;if(h){')
one('Be.visualOrigin={...l}}let p=e.healing','Be.visualOrigin={...l};if(F)firmaArmaFx(l,F,s)}let p=e.healing')
one('return i?.bow?{u:(256+(i.front[0]-de.foot[0]+4)*2*e)/512,v:(302+(i.front[1]-de.foot[1])*2)/320}:null}var oB=', """if(!i?.bow)return null;const d=(165-i.sx)*i.scale,k=320/de.h;
 return {u:(256+(i.front[0]+d*Math.cos(i.a)-de.foot[0])*k*e)/512,
         v:(302+(i.front[1]+d*Math.sin(i.a)-de.foot[1])*k)/320};}var oB=""")
if qa:
 one('testPulso:(op)=>','''testFamiliaArma:(op)=>{
 const r=eA,enemy=r?.units.find(x=>x!==r.me),w=de.names[Pt().id]?.weapon;
 if(op==="poses"){return {id:Pt().id,w,poses:Array.from({length:8},(_,i)=>Ci.weaponPlan(w,de.classes[Pt().id][2*de.cols+i],2,i)).map(p=>p&&({giro:p.a,par:!!p.support,punta:p.muzzle}))};}
 return {id:Pt().id,w,hp:enemy?.hp,visual:Be&&{start:Be.visualStart,origin:Be.visualOrigin,pose:Be.visualPose},point:firmaPunta(),t:pA,label:bE()[0]?.label};
 },testPulso:(op)=>''')
dst.write_bytes(s.encode())

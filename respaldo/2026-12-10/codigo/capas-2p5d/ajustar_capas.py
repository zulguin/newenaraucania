#!/usr/bin/env python3
"""Polish the 2.5D back/armor toggles and low-quality lava halo without new textures."""
from pathlib import Path
import argparse,hashlib
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("base",type=Path);p.add_argument("out",type=Path);a=p.parse_args()
 raw=a.base.read_bytes()
 allowed={"474f3e82387c6002bf702f2bc4c966bbae89b467a2d36f8dd6bc7dc948baad16","227a0f6c787249e13c3b0019b794eb5b45af8d8d7f002e1ae399278e727ea9c4"}
 assert hashlib.sha256(raw).hexdigest() in allowed,"Base no verificada"
 game=raw.decode();del raw
 def one(old,new):
  nonlocal game
  assert game.count(old)==1,(old[:90],game.count(old))
  game=game.replace(old,new,1)
 one('function hE(t){t==="skin"?Pi=!Pi:Object.hasOwn(ii,t)&&(ii[t]=!ii[t])}', '''function newenWorn(slot){
  if(slot==="back")return !!(Ye.aura||(Ye.back!=="none"&&(Ye.back==="ancestral"||Ye.back==="cape"||ii.back||!Ye.back&&Pi)));
  if(slot==="armor")return !!(Qa||Ye.armor==="gear"||Ye.armor==="ancestral"||Ye.armor!=="base"&&(ii.armor||!Ye.armor&&Pi));
  return !!ii[slot];
 }
 function hE(t){
  if(t==="skin"){Pi=!Pi;Wn="";return;}
  if(t==="back"){
   const on=!newenWorn(t);ii.back=on;Ba("aura","");Ba("back",on?(Pi?"ancestral":"cape"):"none");
   return;
  }
  if(t==="armor"){
   const on=!newenWorn(t);ii.armor=on;
   if(!on&&Qa){document.getElementById("pirateCostume").value="";eB("",ji);}
   Ba("armor",on?(Pi?"ancestral":"gear"):"base");return;
  }
  if(Object.hasOwn(ii,t)){ii[t]=!ii[t];Wn="";}
 }''')
 one('let i=A==="skin"?t.skin:t.slots[A],a=q("hero-"+A);','let i=A==="skin"?t.skin:newenWorn(A),a=q("hero-"+A);')
 # Keep the aura silhouette readable when FX are set to light. Suppress only optional sparks.
 one('}else if(!i)for(let c=0;c<6;c++){','''}else{
  const width=o==="front"?24:M?14:19,height=s?27:37,k=-(A*2.7)%(Math.PI*2);
  const arc=(start,end,color,line,opacity)=>{t.globalAlpha=opacity;t.strokeStyle=color;t.lineWidth=line;t.beginPath();t.ellipse(0,0,width,height,h,start,end);t.stroke();};
  if(!i)arc(0,Math.PI*2,r,6,s?.12:.20);
  arc(0,Math.PI*2,"#8c321e",3.2,s?.66:.85);
  arc(k,k+4.86,r,1.9,s?.71:.94);
  arc(k+.18,k+1.24,"#ffe3a4",2.6,s?.74:.96);
 }
 if(!E&&!i)for(let c=0;c<6;c++){''')
 one('Ye.aura&&!(s&&Ye.aura==="ember")?Math.floor(n*15):0','Ye.aura?Math.floor(n*(s?9:15)):0')
 # The HD Machi base has no baked weapon; use its existing class staff.
 # The normal class rig supplies the already-animated staff and grip.
 one('let Q=n.weapon&&!s.pirateWeapon?I.weapon:null,k=h?.pose??i,','let Q=n.weapon&&!s.pirateWeapon?(I.weapon||(A==="m_f"?de.names[A]?.weapon:null)):null,k=h?.pose??i,')
 one('...[A.weapon,"alas","capa"].filter(Boolean)','...[A.weapon||(t==="m_f"?de.names[t]?.weapon:null),"alas","capa"].filter(Boolean)')
 # Test API is subject to the existing private test gate.
 one('testBackpackGrant:t=>dA.award(t),','''testWardrobeCosmetics:card=>IK(card),
 testWardrobeFrame:(mounted,side,row,low,clock)=>{
  const tex=Xc({row,col:row===1?3:row===2?5:1,face:side,seat:mounted,mounted,low,t:clock,
  posture:mounted?{progress:1,face:side,knee:18,boot:18,bend:12,short:10,spread:14}:null});
  const cn=tex?.image;if(!cn)return null;
  const bytes=cn.getContext("2d").getImageData(0,0,cn.width,cn.height).data;
  let h=2166136261,opaque=0,left=0,right=0;
  for(let j=0;j<bytes.length;j+=4){let a=bytes[j+3];if(!a)continue;opaque++;h=Math.imul(h^j,16777619);h=Math.imul(h^bytes[j]^bytes[j+1]<<8^bytes[j+2]<<16^a<<24,16777619);let x=(j>>2)%cn.width;if(x<4)left++;if(x>=cn.width-4)right++}
  return {hash:(h>>>0).toString(16),opaque,left,right,pose:Pt().pose,effective:{back:newenWorn("back"),armor:newenWorn("armor")}};
 },testBackpackGrant:t=>dA.award(t),''')
 with a.out.open('xb') as f:f.write(game.encode())
 print(hashlib.sha256(a.out.read_bytes()).hexdigest())
if __name__=="__main__":main()

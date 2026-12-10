import hashlib,sys
from pathlib import Path
base,out=map(Path,sys.argv[1:]); raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="f45f2ab2f187992402dfe8319f6d3f6a3b4503cba7015d9b6b5fe17ee0bcf9f3"
s=raw.decode();del raw
key="testWardrobeCosmetics:card=>IK(card),"
assert s.count(key)==1
s=s.replace(key,"""testMountFitRows:()=>Fi.map(m=>({id:m.id,name:m.name,hero:m.id==="c"?"c_h":Object.entries(Mi).map(([role,entry])=>[role,entry.id]).find(x=>x[1]===m.id)?.[0]+"_h",reward:nh.has(m.id)})),
testMountFitSelect:async id=>{
 if(pe.mode!=="foot"||!bS(id))return false;
 const m=Fi.findIndex(a=>a.id===id); if(m<0)return false;
 const tex=await fS(Fi[m]);if(pe.mode!=="foot")return false;
 _I=m;Hg=tex;cp();return true;
},
testMountFitRelease:()=>({grip:tB,phase:jt.phase,stage:jt.stage,heroScale:VA.userData.rider?.scale.toArray()??null,rider:!!VA.userData.rider?.visible}),
testMountFitCapture:()=>{ho.render(te,ut);return ho.domElement.toDataURL("image/jpeg",.82)},
"""+key)
with out.open("xb") as f:f.write(s.encode())

#!/usr/bin/env python3
"""Integra el arte HD del Biobío sin reemplazar otros corceles ni alterar poderes."""
from pathlib import Path
import sys,hashlib,base64,json
base,out=map(Path,sys.argv[1:]); raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="ffb93e1d829b026ca36e2b910e44bf9433b3d39705f5df725a11868a64da3233"
s=raw.decode();del raw
here=Path(__file__).parent/"art"
atlas=json.loads((here/"atlas.json").read_text())
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
mounts={}
for kind,row in atlas.items():
 b=(here/row["asset"]).read_bytes()
 assert hashlib.sha256(b).hexdigest()==row["sha256"]
 mounts["newen_umbral_"+kind]="data:image/webp;base64,"+base64.b64encode(b).decode()
one('<script type="module">','<script>Object.assign(window.__newenTourArt,'+json.dumps(mounts,separators=(',',':'))+')</script><script type="module">')
c,p=atlas["corcel"],atlas["puma"]
one('"biobio-corcel":[.478,.389,"saddle"],"biobio-puma":[.515,.399,"low"],',
    '"biobio-corcel":'+json.dumps([*c["saddle"],"saddle"],separators=(',',':'))+',"biobio-puma":'+json.dumps([*p["saddle"],"low"],separators=(',',':'))+',')
one('{...cB.find(m=>m.id==="n267RoyalHorse"),id:"biobio-corcel",name:"Corcel del Biobío · arte provisional",category:"Umbral del Biobío"}',
    '{...cB.find(m=>m.id==="n267RoyalHorse"),id:"biobio-corcel",name:"Corcel del Biobío",category:"Umbral del Biobío",skin:"newen_umbral_corcel",cols:1,rows:1,foot:'+str(c["foot"])+',idle:0,walk:0,mountUp:0,mountDown:0,height:4.25,riderHeight:2.04,stride:3.75,artworkFace:1,procedural:"ground",locomotion:"ground"}')
one('id:"biobio-puma",name:"Puma del Vado · arte provisional",skin:"best_puma",cols:6,rows:7,foot:140,idle:0,walk:1,mountUp:0,mountDown:0,height:4.7,riderHeight:1.9',
    'id:"biobio-puma",name:"Puma del Vado",skin:"newen_umbral_puma",cols:1,rows:1,foot:'+str(p["foot"])+',idle:0,walk:0,mountUp:0,mountDown:0,procedural:"ground",locomotion:"ground",height:3.24,riderHeight:1.65')
one('?"Puma del Vado · prueba":"Corcel del Biobío · prueba"','?"Puma del Vado":"Corcel del Biobío"')
# Observers in the existing private QA gate, not part of rewards/unlocks.
one('testBioVictory:()=>','testBioArt:()=>({skin:Bi().skin,name:Bi().name,anchor:VA.userData.rider?.userData.anchor??null,flip:YE,render:()=>null}),testBioFrame:()=>{ho.render(te,ut);return ho.domElement.toDataURL("image/jpeg",.88)},testBioVictory:()=>')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

#!/usr/bin/env python3
from pathlib import Path
from zipfile import ZipFile
import sys,hashlib,json,base64
src,apk,out=map(Path,sys.argv[1:]);b=src.read_bytes()
assert hashlib.sha256(b).hexdigest()=="8dbfb235c31decd1f05fc01a4cbe3408ae6a874b52f7a00cbb8f503706574baf"
with apk.open("rb") as f: assert hashlib.file_digest(f,"sha256").hexdigest()=="3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6"
s=b.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:125],s.count(a))
 s=s.replace(a,b,1)
def dump(x):return json.dumps(x,separators=(",",":"))
art={};gear={}
with ZipFile(apk) as z:
 def src(k):return "data:image/webp;base64,"+base64.b64encode(z.read("assets/public/assets/subsoil1875/"+k+".webp")).decode()
 for k in "raider fungus abyss_mole explorer guardian shaman stone lava crystal titan lord king".split():
  art["topo_"+k]=src(k)
 for k in ("titan","lord","king"):
  for slot,suffix in (("weapon","w"),("back","a")):
   gear["topo-"+k+"-"+slot]={"src":src(k+"_"+suffix),"geom":"baston" if k=="king" else "macana","pivote":[.51,.72 if slot=="weapon" else .5]}
one('<script type="module">','<script>Object.assign(window.__newenTourArt,'+dump(art)+')</script><script type="module">')
one('const bioGearSave=', 'Object.assign(BIO_MEDIA,'+dump(gear)+');\nconst bioGearSave=')
point='gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);roseExtend(Gi);castleExtend(Gi);cerbExtend(Gi);'
spec=Path(__file__).with_name('topo-runtime.js').read_text()
spec+='''
for(let i=0;i<topoZones.length;i++){
 const spec=topoSpec("subsoil-"+i,"jefe"), prefix=spec.key;
 BIOBIO_GEAR[prefix+"-traje"]={id:prefix+"-traje",name:"Traje de "+spec.label,topo:true,slot:"armor",tone:spec.species==="king"?"#665287":spec.species==="lord"?"#854935":"#806746"};
 BIOBIO_GEAR[prefix+"-espalda"]={id:prefix+"-espalda",name:"Espalda de "+spec.label,topo:true,slot:"back",model:"topo-"+(spec.species==="vitral"?"king":spec.species==="forjador"?"lord":spec.species)+"-back"};
 BIOBIO_GEAR[prefix+"-arma"]={id:prefix+"-arma",name:"Arma de "+spec.label,topo:true,slot:"weapon",model:"topo-"+(spec.species==="vitral"?"king":spec.species==="forjador"?"lord":spec.species)+"-weapon"};
}
'''
one(point,spec+"\n"+point+"topoConfigure();topoExtend(Gi);")
one('function eligibleBioItem(item,{id,kit,native=false}={}){if(item?.cerbero)',
 'function eligibleBioItem(item,{id,kit,native=false}={}){if(item?.topo)return !!id&&(item.slot!=="weapon"||!["arco","pistola","escopeta","ballesta"].includes(kit));if(item?.cerbero)')
one('["cerberoGearWardrobe","cerbero"]]){','["cerberoGearWardrobe","cerbero"],["topoGearWardrobe","topo"]]){')
one('(r.castle?"castle":r.cerbero?"cerbero":"bio")','(r.castle?"castle":r.cerbero?"cerbero":r.topo?"topo":"bio")')
one('<details id="cerberoGearWardrobe" hidden>','<details id="topoGearWardrobe" hidden><summary>Equipo · Submundos</summary><div id="topoGearWardrobeList"></div></details><details id="cerberoGearWardrobe" hidden>')
one('I=new Set(["cerb_pet_art",','I=new Set(["cerb_pet_art",...topoAssets(topoIndex(t)),')
# Add actual patrol and temple actors, keeping anchors and paths.
one('if(s.marineKind==="triton"){','''const tr=topoSpec(JA,s.id);if(tr){
 const model=topoModel(tr.species),asset=model.asset,hp=tr.life+(tr.boss?Math.floor(topoIndex(JA)*1.2):0);
 const unit=Ar(s,t[asset],[asset,model.cols,model.rows,model.foot,tr.color]);
 Object.assign(unit,{topo:tr,type:tr.patterns[0],beast:{...model,name:tr.label},maxHp:hp,hp,eligible:Lo().level>=tr.gate,spawnX:unit.sp.position.x,spawnZ:unit.sp.position.z,turn:0,stride:0,heading:1});
 continue;
}if(s.marineKind==="triton"){''')
one('function PR(t,A){if(t.cerbRoad)','function PR(t,A){if(t.topo){t.eligible=Lo().level>=t.topo.gate;return}if(t.cerbRoad)')
one('?"marea":i.profile;t.lastPlan=hm(B,o,W,t.pirate?Q===1:c),','?"marea":t.topo?t.topo.patterns[Q%t.topo.patterns.length]:i.profile;t.lastPlan=hm(B,o,W,t.topo?false:t.pirate?Q===1:c),')
one('if(t.cerbRoad){ee(t);t.down=pA;','if(t.topo){ee(t);t.down=pA;_e.add(t.n.id);return topoGift(t.topo)}if(t.cerbRoad){ee(t);t.down=pA;')
one('castleActors=null;cerbWorld(m);','castleActors=null;cerbWorld(m);topoBuildNPC(m);')
one('it&&hK(),roseTick(),castleTick(),cerbTick();','it&&hK(),roseTick(),castleTick(),cerbTick(),topoTick();')
one('if(t){const cx=castleInteract();','if(t){const tr=topoInteract();if(tr!==null)return tr;const cx=castleInteract();')
one('return{castleBless:()=>','''return{topoOre:(zone,change=0)=>{
 if(!Number.isInteger(zone)||zone<0||zone>5)return 0;
 if(!i.topoOre||typeof i.topoOre!=="object")i.topoOre={};
 let val=Math.max(0,Math.floor((Number(i.topoOre[zone])||0)+(Math.trunc(change)||0)));
 if(change){i.topoOre[zone]=val;a();}return val;
 },castleBless:()=>''')
one('testCerbero:()=>','''testTopo:()=>({actors:Jt.filter(x=>x.topo).map(x=>({id:x.n.id,life:x.hp,eligible:x.eligible,type:x.type,asset:x.drawInfo?.asset,cue:x.lastPlan?.kind,warning:!!x.warning,patterns:[...x.topo.patterns]})),
 npcs:topoNPC.map(x=>x.id),people:topoNPC.map(x=>x.name),ore:dA.topoOre(topoIndex(JA))}),
 testTopoImpact:id=>{const t=Jt.find(x=>x.topo&&x.n.id===id);return !!t&&ZE(t,{quiet:true})},
 testTopoVitals:(hp,gold)=>{fA=hp;Ne=gold;dA.wallet(Ne,Xe);nr();},
 testCerbero:()=>''')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

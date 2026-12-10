#!/usr/bin/env python3
"""Reinstate the classic hidden rider and companion in a private, fixed 2.5D candidate."""
import sys,hashlib,base64,json
from pathlib import Path
from zipfile import ZipFile

src,apk,out=map(Path,sys.argv[1:]);raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="a5a682795972f6ae6493bc7529ec3dca258c879ca4a58731c1a5218ea33a62b8"
with apk.open("rb") as f: assert hashlib.file_digest(f,"sha256").hexdigest()=="3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6"
s=raw.decode();del raw
def one(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a))
 s=s.replace(a,b,1)
def dump(d):return json.dumps(d,separators=(',',':'))
assets={};media={}
with ZipFile(apk) as z:
 def img(f):return "data:image/webp;base64,"+base64.b64encode(z.read("assets/public/assets/cerberus1877/"+f+".webp")).decode()
 assets.update(cerb_rider=img("rider"),cerb_pet_art=img("pet"))
 for i in range(1,5):media[f"cerb-whip-{i}"]={"geom":"espada","pivote":[.65,.84],"src":img("whip"+str(i))}
 for f in ["wings","halo"]:media["cerb-"+f]={"pivote":[.50,.61],"src":img(f)}
one('<script type="module">','<script>Object.assign(window.__newenTourArt,'+dump(assets)+')</script><script type="module">')
one('const bioGearSave=', 'Object.assign(BIO_MEDIA,'+dump(media)+');\nconst bioGearSave=')
point='gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);roseExtend(Gi);castleExtend(Gi);'
one(point,Path(__file__).with_name("cerbero-runtime.js").read_text()+"\n"+point+"cerbExtend(Gi);")
one('function eligibleBioItem(item,{id,kit,native=false}={}){','function eligibleBioItem(item,{id,kit,native=false}={}){if(item?.cerbero)return !!id&&cerbGearAllowed(item,id);')
one('for(const [id,castle] of [["bioWardrobe",false],["castleWardrobe",true]]){\n const items=inventory.filter(r=>!!r.castle===castle);',
    'for(const [id,group] of [["bioWardrobe","bio"],["castleWardrobe","castle"],["cerberoGearWardrobe","cerbero"]]){\n const items=inventory.filter(r=>(r.castle?"castle":r.cerbero?"cerbero":"bio")===group);')
one('<details id="castleWardrobe" hidden>','<details id="cerberoPetWardrobe" hidden><summary>Mascota · Cérbero</summary><p>Mordida triple · Aliento de fuego · Aura protectora</p><button type="button" id="cerberoPetToggle">Invocar a Cérbero ★★★</button></details><details id="cerberoGearWardrobe" hidden><summary>Equipo · Jinete de Cérbero</summary><div id="cerberoGearWardrobeList"></div></details><details id="castleWardrobe" hidden>')
one('t&&(Fs(),bioSync()),t&&Te&&zs()', 't&&(Fs(),bioSync(),cerbPetButton()),t&&Te&&zs()')
one('VE={...Object.fromEntries(castleRoster.map','VE={...Object.fromEntries(cerbStages.map(f=>[f.map+"/"+f.id,["cerb_rider",4,5,151,0xff793e]])),...Object.fromEntries(castleRoster.map')
one('Q=ER.get(s.id);if(JA===castleMap)','''Q=ER.get(s.id);const rider=cerbId(s.id);if(rider){
 Object.assign(c,{cerbRoad:rider,beast:{asset:"cerb_rider",cols:4,rows:5,foot:151,pose:[0,1,2,3,4,4],source:"newen1877",name:"Jinete de Cérbero"},
 spawnX:c.sp.position.x,spawnZ:c.sp.position.z,maxHp:rider.hp,hp:rider.hp,eligible:false,turn:0,stride:0,heading:1});
}if(JA===castleMap)''')
one('function PR(t,A){if(t.castleIndex','function PR(t,A){if(t.cerbRoad){t.eligible=cerbEligible(t.cerbRoad);return}if(t.castleIndex')
one('if(t.castleIndex!=null){ee(t);','if(t.cerbRoad){ee(t);t.down=pA;_e.add(t.n.id);return cerbWin(t)}if(t.castleIndex!=null){ee(t);')
one('if(t.roseIndex!=null)r=[','if(t.cerbRoad)r=[a%4,Math.min(4,n)];if(t.roseIndex!=null)r=[')
one('I=new Set([...t===castleMap?','I=new Set(["cerb_pet_art",...t===castleMap?')
one('if(JA===castleMap)castleDecor(m);else castleActors=null;','if(JA===castleMap)castleDecor(m);else castleActors=null;cerbWorld(m);')
one('it&&hK(),roseTick(),castleTick();','it&&hK(),roseTick(),castleTick(),cerbTick();')
# Support can finish a target through the same win handler, never through a separate reward path.
one('t.hp--,t.hit=.23,t.chaloActor&&zR(t))return!0;if(e?.chain===','t.hp--,t.hit=.23,t.chaloActor&&zR(t))return!0;if(t.hp&&!A){cerbSupport(t);if(!t.hp)return!0}if(e?.chain===')
one('for(let g of l)ZE(g,{quiet:!0})&&(Be.hits++,','for(let g of l)ZE(g,{quiet:!0})&&(Be.hits++,cerbSupport(g),')
one('fA-E),fA===0)','fA-(cerbGuard>pA&&cerbIsPetOn()&&!it&&!eA?E*.72:E)),fA===0)')
# Pet and already available mount are unlocks independent of backpack capacity.
one('w?.id!=="n267RoyalHorse",r=w=>','!["n267RoyalHorse","cerberus","cerbero"].includes(w?.id),r=w=>')
one('testCastle:()=>','''testCerbero:()=>({actors:Jt.filter(x=>x.cerbRoad).map(x=>({id:x.n.id,hp:x.hp,eligible:!!x.eligible,look:x.drawInfo?.asset})),
 pet:cerbFollower?.visible??false,guard:cerbGuard>pA,casts:cerbNext>pA}),
 testCerberoImpact:id=>{const foe=Jt.find(x=>x.cerbRoad&&x.n.id===id);return !!foe&&ZE(foe,{quiet:true})},testCastle:()=>''')
one('  function copy(s,record){',Path(__file__).with_name("cerbero-migracion.js").read_text()+"  function copy(s,record){")
one('const events=economy({seed:5729,level:record.level,xp:record.level===100?0:Math.min(maxXp-1,record.oldXP)},record.raw);',
    'const events=migrateCerbero(economy({seed:5729,level:record.level,xp:record.level===100?0:Math.min(maxXp-1,record.oldXP)},record.raw),record.raw);')
one('JSON.stringify(economy(cached,first.raw))','JSON.stringify(migrateCerbero(economy(cached,first.raw),first.raw))')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

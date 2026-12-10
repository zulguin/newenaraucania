import base64,hashlib,json,os,sys
from pathlib import Path
base,out=map(Path,sys.argv[1:])
raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="037d13609ed809a8368d65fbb679228b2e2bc4662187993075ce04a583453f8e"
s=raw.decode();del raw
here=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a[:170],s.count(a))
 s=s.replace(a,b,1)
# Reuse the previously tested atlas changes and existing sprite assets, not new game data.
src=here.parent/'equipo-biobio' if (here.parent/'equipo-biobio'/'patch.py').exists() else here
old=(src/'patch.py').read_text()
defs=old[:old.index('def apply(source):')]
defs=defs.replace("(HERE.parent/'sable-ribera'", "(HERE/'sable-ribera'")
make=old[old.index(' # Art schema'):old.index(' shared=(HERE')]
atlas=old[old.index(" edit('hd-layers.js',"):old.index(" edit('world.js',")]
if src==here:make=make.replace('HERE.parent','HERE')
scope={"__file__":str(src/"patch.py"),"edit":lambda m,edits:[one(a,b) for a,b in edits]}
exec(defs+"def prep():\n"+make+" return media\ndef atlas_patch():\n"+atlas,scope)
scope["atlas_patch"]()
media=scope["prep"]()
native=(src/'runtime-rig.js').read_text()
native='const bioDyes=new WeakMap();\n'+native[native.index('function nativeBioDye'):]
contract=(src/'catalog.mjs').read_text().replace("export ","")
one('const BIOBIO_GEAR=(()=>{'+contract+'\nreturn BIOBIO_GEAR})();','const {BIOBIO_GEAR,eligibleBioItem,checkedBioSet}=(()=>{'+contract+'\nreturn {BIOBIO_GEAR,eligibleBioItem,checkedBioSet}})();')
runtime=(here/'umbral-equipo.js').read_text()
one('let newenAuraLast=null;', 'const BIO_MEDIA='+json.dumps(media,separators=(',',':'))+';\n'+native+'\n'+runtime+'\nlet newenAuraLast=null;')
one('id="pirateWardrobe" hidden>','id="pirateWardrobe" hidden>')
one('<details id="pirateWardrobe" hidden>', '<details id="bioWardrobe" hidden><summary>Equipo mítico · Biobío</summary><div id="bioWardrobeList"></div></details><details id="pirateWardrobe" hidden>')
one('t&&Fs(),t&&Te&&zs()', 't&&(Fs(),bioSync()),t&&Te&&zs()')
one('Oo(),EK(A),Cp?.refresh(),!0):!1}', 'Oo(),EK(A),await bioSyncHero(),Cp?.refresh(),!0):!1}')
one('function hE(t){','function hE(t){if(t!=="skin")bioClear(t);')
one('function IK(t){let A=Pt();','function IK(t){bioClear(t.k==="aura"?"back":t.k);let A=Pt();')
one('return{id:le,rank:ao,skin:Pi,slots:', 'return{id:le,rank:ao,skin:Pi,bioGear:{...bioEquipped},slots:')
one('M.backAtlas=de.names[le].skinBack,','M.bioArmor=BIOBIO_GEAR[bioEquipped.armor]||null,M.bioWeapon=bioArt(BIOBIO_GEAR[bioEquipped.weapon]),M.bioBack=bioArt(BIOBIO_GEAR[bioEquipped.back]),M.backAtlas=de.names[le].skinBack,')
one('layer:r,weaponOverride:E,wingPainter:', 'layer:r,weaponOverride:E,bioLook:M,wingPainter:')
one('n.armor||r.armor?"gear":"base",c=al(I[m]);','n.armor||r.armor?"gear":"base",baseImg=al(I[m]),c=s.bioArmor&&n.armor?nativeBioDye(baseImg,al(I.base),s.bioArmor.tone.slice(1)):baseImg;')
one('let Q=n.weapon&&!s.pirateWeapon?(I.weapon||(A==="m_f"?de.names[A]?.weapon:null)):null,k=h?.pose??i,','let bw=n.weapon&&!s.pirateWeapon?s.bioWeapon:null,Q=n.weapon&&!s.pirateWeapon?(I.weapon||(A==="m_f"?de.names[A]?.weapon:null)):null,k=h?.pose??i,')
one('h?.speed??0,C=V=>Math.round(V*2)/2,S=vk(A,m,Q,','h?.speed??0,C=V=>Math.round(V*2)/2,S=vk(A,m+(c===baseImg?"":s.bioArmor.id),Q,')
# Rig keeps the original class movement, and back and weapon reuse the animated shoulder/hand.
one('m=Wp(t,e,A,I,vo,i,a,o,s,n,l);','m=Wp(t,e,A.split("umbral-mitico-")[0],I,vo,i,a,o,s,n,l);')
one('if(t.save(),t.globalAlpha=o?.52:.94,V==="alas"){','if(t.save(),t.globalAlpha=o?.52:.94,s.bioBack?.image&&n.back){hh(t,s.bioBack.image,s.bioBack,L*.14,Ja+x-4,vo*.6)}else if(V==="alas"){')
one('let V=ta.items[Q];if(V){let w=al(V.src),K=Pk(Q),F=u.angle;', 'let V=bw||ta.items[Q];if(V){let w=bw?.image||al(V.src),K=bw?vo*(bw.model==="espadon"?.72:bw.model==="maza"?.60:.54):Pk(Q),F=u.angle;')
one('t.restore(),Q==="corvo"){','t.restore(),Q==="corvo"&&!bw){')
one('Qa,ji,...Object.values(Ye),Ye.aura?', 'Qa,ji,...Object.values(Ye),...Object.values(bioEquipped),Ye.aura?')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:3]);raw=src.read_bytes();qa="--qa" in sys.argv[3:]
if not qa:assert sha256(raw).hexdigest()=="d043c8d8147bde079365f93fecbd534d9d5a80e721a123177c60cd30b21522d8"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('function arenaPrizeWeapon(row,art){',Path(__file__).with_name("forja.js").read_text()+'\nfunction arenaPrizeWeapon(row,art){')
one('if(!art||row?.slot!=="weapon"||eA)return art;','if(!art||row?.slot!=="weapon")return art;')
one('return {...art,id:art.id+"-"+dye.id,image:arenaPrizeTint(art.image,dye.id+":"+row.model,dye.tone)};', '''const forged=arenaForjaDibuja(row,dye,art);
 return forged?{...art,...forged,id:art.id+"-"+dye.id+"-forja"}:{...art,id:art.id+"-"+dye.id,image:arenaPrizeTint(art.image,dye.id+":"+row.model,dye.tone)};''')
one('try{xn(n,g),ei={row:g.row', 'try{xn(n,{...g,options:{...g.options,arenaOther:true}}),ei={row:g.row')
one('...s||{}},h={...M.slots};M.aura&&', '...s||{}},h={...M.slots},worn=M.arenaOther?{}:bioEquipped;M.aura&&')
one('M.bioArmor=BIOBIO_GEAR[bioEquipped.armor]||null,M.bioOffhand=bioArt(BIOBIO_GEAR[bioEquipped.offhand]),M.bioWeapon=bioArt(BIOBIO_GEAR[bioEquipped.weapon]),M.bioBack=bioArt(BIOBIO_GEAR[bioEquipped.back])', 'M.bioArmor=BIOBIO_GEAR[worn.armor]||null,M.bioOffhand=bioArt(BIOBIO_GEAR[worn.offhand]),M.bioWeapon=h.weapon?bioArt(BIOBIO_GEAR[worn.weapon]):null,M.bioBack=bioArt(BIOBIO_GEAR[worn.back])')
one('<small>ARENAS · RECOMPENSAS</small>','<small>ARENAS · FORJA DE DUELO</small>')
if qa:
 one('testArmasArena:async id=>{','testArmasArena:async (id,carry=false)=>{')
 one('const canvas=document.createElement("canvas"),old=document.createElement("canvas");','''const canvas=document.createElement("canvas"),old=document.createElement("canvas");
 let arenaSkin=null;
 if(carry){
  if(await jg({size:1,layout:1,player:Pt().id,rival:"english_h",weapon:true})){
    const a=bioArt(row);arenaSkin={same:a?.id===colored?.id,kind:a?.geom};
    LE(1/60,true);
  }
 }''')
 one('balance:arenaPremios.load($i).balance,original:','arenaSkin,balance:arenaPremios.load($i).balance,original:')
out.write_bytes(s.encode())

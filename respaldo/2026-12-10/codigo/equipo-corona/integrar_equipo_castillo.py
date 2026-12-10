#!/usr/bin/env python3
"""Restore equipable Castle rewards on the same layered 2.5D wardrobe."""
import base64, hashlib, json, sys
from pathlib import Path
from zipfile import ZipFile

src, apk, out = map(Path, sys.argv[1:])
data = src.read_bytes()
assert hashlib.sha256(data).hexdigest() == 'd9d8c39c03594c890bad3a8876cd7f5c7ec7d077e7166a192e8d19334cecd4f0'
with apk.open('rb') as f:
    assert hashlib.file_digest(f,'sha256').hexdigest() == '3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6'
s = data.decode()
del data
def one(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
# Same original weapon art; the active hero keeps the existing fitted armor atlas and ability kit.
specs = [
 ('alarico','alabarda','baston','#787e98',(.49,.64)),
 ('azrak','espada','espada','#4a6e79',(.48,.69)),
 ('wulfar','hacha','macana','#9a5845',(.49,.70)),
 ('gwydion','espada','espada','#537760',(.51,.72)),
 ('urien','espada','espada','#5b6aab',(.50,.73)),
 ('jacques','escudo','escudo','#984f61',(.50,.51)),
 ('heinrich','alabarda','baston','#756d56',(.50,.66)),
 ('naotora','martillo','macana','#535262',(.50,.68)),
 ('solcorona','espada','espada','#96743f',(.51,.71))
]
media={}
with ZipFile(apk) as z:
    for grade in [2,3,4]:
        for boss,weapon,geom,tone,p in specs:
            d=z.read(f'assets/public/assets/royal18268/{boss}_{weapon}_{grade}.webp')
            media[f'corona-{boss}-{grade}']={'geom':geom,'pivote':p,'src':'data:image/webp;base64,'+base64.b64encode(d).decode()}
def compact(o):return json.dumps(o,separators=(',',':'))
one('const bioGearSave=', 'Object.assign(BIO_MEDIA,'+compact(media)+');\nconst bioGearSave=')
one('let castlePass=false,castleRun=null,castleDialog=null,castleActors=null;', '''
const castleProps='''+compact(specs)+''';
function castleWearable(r,ctx){
 if(!/^castillo-(normal|dificil|infierno)-[0-8]-(equipo|arma)$/.test(r.id)||!/^(spanish|english|french|dutch|italian)_/.test(ctx.id))return false;
 return r.slot==="armor"||(['espada','sable','macana','baston','hacha','lanza','maza','daga','corvo'].includes(ctx.kit)||/^(spanish|english|italian)_h$/.test(ctx.id));
}
for(const [difficulty, tier] of Object.entries(castleTiers)){
 for(const f of castleRoster){
  const [boss, prop, geom, tone]=castleProps[f.step], p="castillo-"+difficulty+"-"+f.step;
  const a={id:p+"-equipo",faction:"colonos",slot:"armor",name:"Vestimenta de "+f.label,tone,difficulty,castle:true};
  const w={id:p+"-arma",faction:"colonos",slot:geom==="escudo"?"offhand":"weapon",name:f.loot,model:"corona-"+boss+"-"+tier.grade,difficulty,castle:true};
  BIOBIO_GEAR[a.id]=a; BIOBIO_GEAR[w.id]=w;
 }
}
let castlePass=false,castleRun=null,castleDialog=null,castleActors=null;'''.replace('||!/^ $/.test("")','').replace('||!/^ *$/.test("")',''))
one("const WEAR_SLOTS=['weapon','armor','back'];","const WEAR_SLOTS=['weapon','armor','back','offhand'];")
one("if(!item||typeof id!=='string'||!id||!belongs(item,id))return false;","if(!item||typeof id!=='string'||!id||!belongs(item,id))return false;if(item.castle)return castleWearable(item,{id,kit});")
one("const good={weapon:'',armor:'',back:''};","const good={weapon:'',armor:'',back:'',offhand:''};")
one('let bioEquipped={weapon:"",armor:"",back:""};', 'let bioEquipped={weapon:"",armor:"",back:"",offhand:""};')
one('bioEquipped={weapon:"",armor:"",back:""};', 'bioEquipped={weapon:"",armor:"",back:"",offhand:""};')
one('<details id="bioWardrobe" hidden>', '<details id="castleWardrobe" hidden><summary>Equipo · Castillo de la Corona</summary><div id="castleWardrobeList"></div></details><details id="bioWardrobe" hidden>')
one(' const items=Object.values(BIOBIO_GEAR).filter(r=>bioOwns(r.id));\n panel.hidden=!items.length;\n const list=q("bioWardrobeList");list.replaceChildren();\n for(const r of items){',''' const inventory=Object.values(BIOBIO_GEAR).filter(r=>bioOwns(r.id));
 for(const [id,castle] of [["bioWardrobe",false],["castleWardrobe",true]]){
 const items=inventory.filter(r=>!!r.castle===castle);
 q(id).hidden=!items.length;
 const list=q(id+"List");list.replaceChildren();
 for(const r of items){''')
one('b.textContent=(on?"Quitar · ":"Equipar · ")+r.name;', 'b.textContent=(on?"Quitar · ":"Equipar · ")+r.name+(r.castle?" · "+(r.difficulty==="dificil"?"Difícil":r.difficulty==="infierno"?"Infierno":"Normal"):"");')
one('b.onclick=()=>bioToggle(r.id);list.append(b);\n }\n}', 'b.onclick=()=>bioToggle(r.id);list.append(b);\n }}\n}')
one('M.bioArmor=BIOBIO_GEAR[bioEquipped.armor]||null,','M.bioArmor=BIOBIO_GEAR[bioEquipped.armor]||null,M.bioOffhand=bioArt(BIOBIO_GEAR[bioEquipped.offhand]),')
one('const dAppearanceArmor=!!d.armor;', '''const shield=bioLook?.bioOffhand;
   if(shield?.image&&layer!=="back"&&layer!=="body"&&pose.other){
    const p=pose.other, k=row>=2?.31:.26;
    c.save();c.translate(p[0],p[1]);c.rotate(row>=2?-.24:-.10);
    c.drawImage(shield.image,-216*shield.pivote[0]*k,-288*shield.pivote[1]*k,216*k,288*k);c.restore();
   }
   const dAppearanceArmor=!!d.armor;''')
# A worn shield is naturally hidden from the wardrobe preview if the hero switches to a native class.
# Existing skins, attack timings, stat weights and unlock state are unchanged.
with out.open('xb') as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

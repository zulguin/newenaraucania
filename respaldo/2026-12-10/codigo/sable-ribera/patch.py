from pathlib import Path
import base64
P=Path(__file__).parent
def apply(source):
 art='data:image/svg+xml;base64,'+base64.b64encode((P/'ribera.svg').read_bytes()).decode()
 def patch(name,edits):
  s=source[name].decode()
  for a,b in edits:
   assert s.count(a)==1,(name,a,s.count(a))
   s=s.replace(a,b)
  source[name]=s.encode()
 patch('hd-newen-rig.js',[
  ("let prev=null;",f"""let prev=null;
const riberaSprite={{{"src:"+repr(art)},pivote:[.445,.831]}};
export const riberaFits=id=>id==='m_h'||id==='m_f';"""),
  (" await Promise.all(keys.filter(Boolean).map(load));"," if(riberaFits(id))keys.push(riberaSprite.src);await Promise.all(keys.filter(Boolean).map(load));"),
  (" const item=equipped.weapon&&!options.pirateWeapon?a.weapon:null;"," const ribera=equipped.weapon&&!options.pirateWeapon&&options.riberaEquipped&&riberaFits(id);\n const item=equipped.weapon&&!options.pirateWeapon?(a.weapon||(ribera?'macana':null)):null;"),
  ("  const spec=data.items[item];","  const spec=ribera?riberaSprite:data.items[item];"),
  ("  if(spec){","  if(spec&&image(spec.src)?.naturalWidth){"),
  ("weapon:item,angle});","weapon:ribera?'sable-ribera':item,angle});")
 ])
 patch('hero-hd.js',[
  ("let current='',lastPose=null,pirateOutfit='',pirateWeapon='';","let current='',lastPose=null,pirateOutfit='',pirateWeapon='',riberaEquipped=false;\nexport function setRiberaHD(value){riberaEquipped=!!value;frameKey='';}"),
  ("{id:current,rank,skin,slots:","{id:current,rank,skin,riberaEquipped,slots:"),
  ("aura:cosmetics.aura,pirateOutfit,pirateWeapon,...","aura:cosmetics.aura,pirateOutfit,pirateWeapon,riberaEquipped,..."),
  ("...,pirateWeapon", "...,pirateWeapon") if False else ("pirateOutfit,pirateWeapon,...Object.values(cosmetics)", "pirateOutfit,pirateWeapon,riberaEquipped,...Object.values(cosmetics)")
 ])
 name='world.js'
 w=source[name].decode()
 def swap(a,b):
  nonlocal w
  assert w.count(a)==1,(a,w.count(a))
  w=w.replace(a,b)
 w="import {setRiberaHD} from './hero-hd.js';\nimport {riberaFits,lastNewGrip} from './hd-newen-rig.js';\n"+w
 swap('const visualSaveKey=',"""const riberaKey='newen-ribera-sable-v1',riberaLoot='umbral-mitico-originarios-0';
function riberaAvailable(){
 const look=appearanceHD();
 return history.unlocked(riberaLoot)&&riberaFits(look.id)&&look.artMode==='silueta-hd';
}
function riberaRestore(){
 const id=appearanceHD().id;let want=false;
 try{want=storage?.getItem(riberaKey+':'+id)==='1';}catch{}
 setRiberaHD(want&&riberaAvailable());
}
function toggleRibera(){
 const look=appearanceHD();if(!riberaAvailable())return false;
 const next=!look.riberaEquipped;
 if(next){
  $('pirateWeaponGear').value='';syncPirateWardrobe();
  if(!look.slots.weapon)mutateHD('weapon');
 }
 setRiberaHD(next);
 try{storage?.setItem(riberaKey+':'+look.id,next?'1':'0');}catch{}
 syncWardrobe();return true;
}
const visualSaveKey=""")
 swap("syncWardrobe();updateHudPortrait(id);skinInventory?.refresh();","riberaRestore();syncWardrobe();updateHudPortrait(id);skinInventory?.refresh();")
 swap("if(card.k==='armor'){","if(card.k==='armor'){")
 swap(" }else if(card.k==='weapon'){\n  if(!look.slots.weapon)", """ }else if(card.k==='weapon'){
  if(look.riberaEquipped){setRiberaHD(false);try{storage?.setItem(riberaKey+':'+look.id,'0');}catch{}}
  if(!look.slots.weapon)""")
 swap("preview:drawWardrobePreview,equip:equipSkinItem,selectMount,","preview:drawWardrobePreview,equip:equipSkinItem,selectMount,toggleRibera,riberaAvailable,")
 swap("$('pirateWeaponGear').onchange=syncPirateWardrobe;", """$('pirateWeaponGear').onchange=()=>{if($('pirateWeaponGear').value&&appearanceHD().riberaEquipped)toggleRibera();syncPirateWardrobe();};""")
 swap(' testSaddle:()=>',' testRiberaGrip:()=>lastNewGrip(),\n testSaddle:()=>')
 source[name]=w.encode()
 patch('skin-inventory.js',[
  ("export function makeSkinInventory({","export function makeSkinInventory({toggleRibera,riberaAvailable,"),
  ("  if(currentTab==='skins')fillCards();", """  if(currentTab==='loot'&&s.loot['umbral-mitico-originarios-0']){
    const box=el('aside','skinRow');box.append(el('strong',null,'Sable de la Ribera'));
    if(riberaAvailable?.()){
     const b=selectBtn(s.look.riberaEquipped?'Desequipar sable':'Equipar sable','blade',()=>{if(toggleRibera?.())page();});
     b.id='equipRiberaSable';box.append(b);
    }else box.append(el('small',null,'Disponible para los dos guerreros mapuche en el modelo 2.5D nuevo.'));
    m.prepend(box);
  }
  if(currentTab==='skins')fillCards();""")
 ])

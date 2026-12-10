from pathlib import Path
import json,base64,os
HERE=Path(__file__).parent
ART=Path(os.environ.get('NEWEN_GEAR_ART',str(HERE/'art')))
def data(svg): return 'data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()
def drape(model,tone,trim):
 sig={
  'farol':'M57 56h16v24H57z M60 52h10v4 M62 81h8',
  'llave':'M60 53a6 6 0 1 1 0 12a6 6 0 1 1 0-12 M61 65l12 20m-8-11 7-4',
  'estandarte':'M69 54v35m-16-28 17-6 16 6-5 15-11-7-12 7z',
  'rio':'M53 59q12-10 21 0m-18 11q12-10 21 0m-17 11q12-10 21 0',
  'niebla':'M53 61q4-7 13-4t16-2m-27 21q7-10 22-4m-14 11 10-3',
  'lanza':'M64 85V52m-5 13 5-13 5 13m-14 14h18',
 }[model]
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="132" height="170" viewBox="0 0 132 170"><defs><linearGradient id="c"><stop stop-color="#161c27"/><stop offset=".37" stop-color="{tone}"/><stop offset=".57" stop-color="{tone}"/><stop offset=".80" stop-color="#1f2736"/><stop offset="1" stop-color="{tone}"/></linearGradient></defs><path d="M43 18 Q62 2 92 19 L117 126 Q84 151 65 159 Q46 150 20 139 Q34 100 43 18Z" fill="url(#c)" stroke="#18282c" stroke-width="4"/><path d="M44 24Q62 15 92 24M23 133Q41 141 65 151Q90 142 114 122" fill="none" stroke="{trim}" stroke-width="3"/><path d="{sig}" fill="none" stroke="{trim}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 26L36 121M80 32l14 98" fill="none" stroke="#e1d9ba" opacity=".19" stroke-width="2"/></svg>'
def apply(source):
 def edit(module,edits,pre='',post=''):
  s=source[module].decode()
  for a,b in edits:
   assert s.count(a)==1,(module,a,s.count(a))
   s=s.replace(a,b)
  source[module]=(pre+s+post).encode()
 # Art schema keyed by the model name rather than a character, one copy per weapon.
 manifest=json.loads((ART/'manifest.json').read_text())
 models={'maza':('maza-atalaya','macana'), 'espadon':('espadon-paso','espada'),'macana':('macana-vado','macana'),'arco':('arco-bosque-humedo','arco'),'garrote':('garrote-piedra-paso','macana')}
 media={'sable':{'pivote':[.445,.831],'geom':'sable','src':data((HERE.parent/'sable-ribera'/'ribera.svg').read_text())}}
 for model,(lookup,geom) in models.items():
  row=manifest[lookup]
  media[model]={'pivote':row['pivot'],'geom':geom,'src':data((ART/row['svg']).read_text())}
 for model,tone,trim in [('farol','#334775','#deb775'),('llave','#395658','#abc69d'),('estandarte','#48324e','#d1ac6c'),('rio','#345e67','#94cabc'),('niebla','#46495d','#c2bad3'),('lanza','#4b5b47','#d4bc83')]:
  media[model]={'pivote':[.55,.11],'src':data(drape(model,tone,trim))}
 shared=(HERE/'catalog.mjs').read_text()+'\nconst BIO_MEDIA='+json.dumps(media,separators=(',',':'))+';\n'+(HERE/'runtime-rig.js').read_text()
 edit('hd-newen-rig.js',[
  (" const keys=[a.base,a.gear,a.variant,"," const keys=[a.base,a.gear,a.variant,"),
  (" const look=appearance.armor&&a.variant?'variant':equipped.armor||appearance.armor?'gear':'base',im=image(a[look]);",""" const look=options.bioArmor&&equipped.armor?'gear':appearance.armor&&a.variant?'variant':equipped.armor||appearance.armor?'gear':'base';
 const original=image(a[look]);"""),
  (" if(!im?.naturalWidth)return false;\n const item=equipped.weapon&&!options.pirateWeapon?a.weapon:null;", """ if(!original?.naturalWidth)return false;
 const newWeapon=equipped.weapon&&!options.pirateWeapon?options.bioWeapon:null;
 const item=equipped.weapon&&!options.pirateWeapon?(newWeapon?(a.weapon||'macana'):a.weapon):null;
 const im=options.bioArmor&&equipped.armor?nativeBioDye(original,image(a.base),options.bioArmor.tone.replace('#','')):original;
 const meshLook=look+(im===original?'':':'+options.bioArmor.id);"""),
  (" const v=mesh(id,look,item,"," const v=mesh(id,meshLook,item,"),
  (" const W=H*im.width/im.height,rig=animatedRig(id,item,look,"," const W=H*im.width/im.height,rig=animatedRig(id,item,look.split(':')[0],"),
  ("   if(k==='alas'){const move=", """   if(options.bioBack&&equipped.back){gear(c,options.bioBack.image,options.bioBack,shoulderX*.20-17,head+shoulderY+2,H*.66);}
   else if(k==='alas'){const move="""),
  ("  const spec=data.items[item];\n  if(spec){\n   const wi=image(spec.src),h=weaponHeight(item),angle=rig.angle;", """  const spec=newWeapon||data.items[item];
  if(spec){
   const wi=newWeapon?.image||image(spec.src),h=newWeapon?.model==='espadon'?H*.76:newWeapon?.model==='maza'?H*.60:weaponHeight(item),angle=rig.angle;"""),
  ("weapon:item,angle});","weapon:newWeapon?.id||item,angle});"),
 ],post='\n'+shared)
 edit('hero-hd.js',[
  ("let current='',lastPose=null,pirateOutfit='',pirateWeapon='';","""let current='',lastPose=null,pirateOutfit='',pirateWeapon='';
let bioGear={weapon:'',armor:'',back:''};
export function setBioHD(next){bioGear={weapon:'',armor:'',back:'',...next};frameKey='';}"""),
  ("{id:current,rank,skin,slots:","{id:current,rank,skin,bioGear:{...bioGear},bioWeaponKit:rig.names[current]?.weapon,slots:"),
  ("await Promise.all([next.ready,preloadNew(id),loadSharedWings()]);","await Promise.all([next.ready,preloadNew(id),loadSharedWings(),bioReady()]);"),
  (" const equipped={...o.slots};",""" const equipped={...o.slots};
 o.bioArmor=BIOBIO_GEAR[bioGear.armor]||null;
 o.bioWeapon=bioArt(BIOBIO_GEAR[bioGear.weapon]);
 o.bioBack=bioArt(BIOBIO_GEAR[bioGear.back]);"""),
  ("backAlpha:mounted?.48:1,layer,weaponOverride,wingPainter:", "backAlpha:mounted?.48:1,layer,weaponOverride,bioLook:o,wingPainter:"),
  ("pirateOutfit,pirateWeapon,...Object.values(cosmetics)","pirateOutfit,pirateWeapon,...Object.values(bioGear),...Object.values(cosmetics)"),
  (" const weapon=lastPose.weaponOverride||rig.names[current]?.weapon;"," const weapon=bioArt(BIOBIO_GEAR[bioGear.weapon])?.geom||lastPose.weaponOverride||rig.names[current]?.weapon;")
 ],pre="import {BIOBIO_GEAR,bioArt,bioReady} from './hd-newen-rig.js';\n")
 edit('hd-layers.js',[
  ("function paintRecurve(c,row,col,hold=null){","function paintRecurve(c,row,col,hold=null,biobio=false){"),
  ("[[0,'#315365'],[.34,'#83bac0'],[.58,'#c3ddcd'],[.72,'#53828f'],[1,'#203746']]","(biobio?[[0,'#263329'],[.34,'#59724e'],[.58,'#c7b781'],[.72,'#727a51'],[1,'#2b3527']]:[[0,'#315365'],[.34,'#83bac0'],[.58,'#c3ddcd'],[.72,'#53828f'],[1,'#203746']])"),
  (" function draw(c,id,{x,y,",""" const bioColorCache=new WeakMap();
 function colorArmor(img,look){
  if(!img||!look?.tone)return img;
  let dyes=bioColorCache.get(img);if(!dyes){dyes=new Map();bioColorCache.set(img,dyes);}
  if(dyes.has(look.tone))return dyes.get(look.tone);
  const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const ctx=cv.getContext('2d');
  ctx.drawImage(img,0,0);ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.45;ctx.fillStyle=look.tone;ctx.fillRect(0,0,cv.width,cv.height);
  dyes.set(look.tone,cv);return cv;
 }
 function draw(c,id,{x,y,"""),
  ("weaponOverride='',wingPainter=null","weaponOverride='',bioLook=null,wingPainter=null"),
  ("const tx=polished==='new'?fittedArmor(d.body,d.armor,bt,sourceArmor,col,row):sourceArmor;","const fit=polished==='new'?fittedArmor(d.body,d.armor,bt,sourceArmor,col,row):sourceArmor;\n   const tx=colorArmor(fit,bioLook?.bioArmor);"),
  ("const weapon=d.weapon&&atlas[weaponOverride]?weaponOverride:d.weapon;\n   const im=layer==='body'||layer==='back'?null:atlas[weapon];","""const variant=slots?.weapon?bioLook?.bioWeapon:null;
   const weapon=variant?.geom||(d.weapon&&atlas[weaponOverride]?weaponOverride:d.weapon);
   const im=layer==='body'||layer==='back'?null:variant?.image||atlas[weapon];"""),
  ("   const plan=weaponPlan(weapon,pose,row,col);", """   let plan=weaponPlan(weapon,pose,row,col);
   if(variant&&plan&&!plan.bow){
    const limit=bioLook?.previewWidth ? .23 : .34,ratio=Math.min(1,limit/plan.scale),[x,y]=plan.front;
    plan={...plan,scale:plan.scale*ratio,support:plan.support?[x+(plan.support[0]-x)*ratio,y+(plan.support[1]-y)*ratio]:null};
   }"""),
  ("const pair=plan?.support&&pose.left&&", "const pair=(!variant||row>=2)&&plan?.support&&pose.left&&"),
  ("    if(d.back&&layer!=='body'){","    if((d.back||slots?.back&&bioLook?.bioBack)&&layer!=='body'){"),
  ("     if(!wingPainter?.(c,pose,{scale:f,height:rig.h,foot:rig.foot})){","""     const cape=slots?.back?bioLook?.bioBack:null;
     if(cape?.image&&(pose?.shoulder||pose?.left)){
      const [x,y]=pose.shoulder||pose.left, h=rig.h*.61,w=h*cape.image.width/cape.image.height;
      c.drawImage(cape.image,x-w*.55-4,y-3,w,h);
     }else if(!wingPainter?.(c,pose,{scale:f,height:rig.h,foot:rig.foot})){"""),
  ("if(weapon==='arco'&&(recurveLab||bowV2))","if(weapon==='arco'&&(recurveLab||bowV2||variant))"),
  ("paintRecurve(c,row,col,bow),bow);","paintRecurve(c,row,col,bow,!!variant),bow);"),
  ("else {c.drawImage(weaponTexture(im,weapon),0,0,216,288);if(weapon==='arco')bowDress(c,row,col);}","""else if(variant?.image){
        c.drawImage(variant.image,sourceX-216*variant.pivote[0],sourceY-288*variant.pivote[1],216,288);
       }else {c.drawImage(weaponTexture(im,weapon),0,0,216,288);if(weapon==='arco')bowDress(c,row,col);}"""),
  ("}else c.drawImage(im,-sourceX*scale,-sourceY*scale,216*scale,288*scale);","}else c.drawImage(im,-(variant?216*variant.pivote[0]:sourceX)*scale,-(variant?288*variant.pivote[1]:sourceY)*scale,216*scale,288*scale);")
 ])
 edit('world.js',[
  ('const visualSaveKey=',(HERE/'runtime-world.js').read_text()+'\nconst visualSaveKey='),
  ('syncWardrobe();updateHudPortrait(id);skinInventory?.refresh();','bioRestore();syncWardrobe();updateHudPortrait(id);skinInventory?.refresh();'),
  ("function equipSkinItem(card){\n const look", "function equipSkinItem(card){\n if(['weapon','armor','back'].includes(card.k))bioClear(card.k);else if(card.k==='aura')bioClear('back');\n const look"),
  ("preview:drawWardrobePreview,equip:equipSkinItem,selectMount,","preview:drawWardrobePreview,equip:equipSkinItem,selectMount,toggleBio:bioToggle,bioItems:BIOBIO_GEAR,bioCompatible:(r,look)=>eligibleBioItem(r,bioContext(look)),"),
  ("$('pirateCostume').onchange=syncPirateWardrobe;$('pirateWeaponGear').onchange=syncPirateWardrobe;", "$('pirateCostume').onchange=()=>{bioClear('armor');syncPirateWardrobe();};$('pirateWeaponGear').onchange=()=>{bioClear('weapon');syncPirateWardrobe();};"),
  (" testSaddle:()=>",""" testBioPreview:()=>{const c=document.createElement('canvas');c.width=256;c.height=320;return drawWardrobePreview(c,{},0)?c.toDataURL('image/png'):null;},
 testBioGrip:()=>lastNewGrip(),
 testSaddle:()=>"""),
 ],pre="import {BIOBIO_GEAR,checkedBioSet,eligibleBioItem,lastNewGrip} from './hd-newen-rig.js';\nimport {setBioHD} from './hero-hd.js';\n")
 edit('skin-inventory.js',[
  ("export function makeSkinInventory({","export function makeSkinInventory({toggleBio,bioItems,bioCompatible,"),
  ("  if(currentTab==='skins')fillCards();",(HERE/'runtime-inventory.js').read_text()+"  if(currentTab==='skins')fillCards();")
 ])


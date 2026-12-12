// Experimental visual resolver. Does not modify stats, inventory, or saves. Asset IDs must be resolved to approved meshes by the client.
export function resolveEquipment(equipment={},skins={},enabled={}){
 const slots=["body","head","legs","hands","feet","mainHand","offHand","wings","aura","back","mount"];
 const anchors={body:"spine",head:"head",legs:"hips",hands:"hands",feet:"feet",mainHand:"hand.R",offHand:"hand.L",wings:"back.wings",aura:"back.aura",back:"back.pack",mount:"mount.root"};
 return slots.flatMap(slot=>{
  const item=equipment[slot]??null, skin=enabled[slot]===false?null:skins[slot]??null;
  const asset=skin?.assetId?skin:item?.assetId?item:null;
  if(!asset)return [];
  return [{slot,anchor:anchors[slot],assetId:asset.assetId,source:asset===skin?"skin":"equipment",itemId:item?.id??null,twoHanded:slot==="mainHand"&&Boolean(item?.twoHanded)}];
 }).filter((layer,_,all)=>layer.slot!=="offHand"||!all.some(x=>x.slot==="mainHand"&&x.twoHanded));
}
export function testEquipment(){const equipment={mainHand:{id:"bow",assetId:"bow.glb",twoHanded:true},offHand:{id:"shield",assetId:"shield.glb"},wings:{id:"w",assetId:"w.glb"},aura:{id:"a",assetId:"a.glb"}},skins={mainHand:{assetId:"gold.glb"},wings:{assetId:"stellar.glb"}};const a=resolveEquipment(equipment,skins,{wings:false});if(a.length!==3||a.find(x=>x.slot==="mainHand").assetId!=="gold.glb"||a.find(x=>x.slot==="wings").assetId!=="w.glb"||a.some(x=>x.slot==="offHand")||!a.find(x=>x.slot==="aura"))throw Error("layers");if(resolveEquipment({mainHand:{id:"s",assetId:"s.glb"},offHand:equipment.offHand}).length!==2)throw Error("one hand");if(resolveEquipment({mainHand:{id:"missing"}}).length)throw Error("unresolved asset");return "PASS: independent skins, two-hand conflict, normal equipment, missing assets";}

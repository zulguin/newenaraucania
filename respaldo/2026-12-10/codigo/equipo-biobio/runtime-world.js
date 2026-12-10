const bioStorage='newen-biobio-gear-v1';
function bioContext(look=appearanceHD()){
 return {id:look.id,kit:look.bioWeaponKit,native:look.artMode==='silueta-hd'};
}
function bioOwns(id){return Boolean(history.unlocked(id));}
function bioRead(){
 const {id}=appearanceHD();let s=null;
 try{s=JSON.parse(storage?.getItem(bioStorage+':'+id)||'null');}catch{}
 return checkedBioSet(s,bioContext(),bioOwns);
}
function bioStore(s){
 const valid=checkedBioSet(s,bioContext(),bioOwns);
 try{storage?.setItem(bioStorage+':'+appearanceHD().id,JSON.stringify(valid));}catch{}
 setBioHD(valid);return valid;
}
function bioRestore(){
 const s=bioRead(), look=appearanceHD();
 if(s.weapon){$('pirateWeaponGear').value='';syncPirateWardrobe();}
 if(s.armor){$('pirateCostume').value='';syncPirateWardrobe();setCosmeticHD('armor','gear');}
 if(s.back){setCosmeticHD('aura','');setCosmeticHD('back','cape');}
 for(const slot of ['weapon','armor','back'])if(s[slot]&&!look.slots[slot])mutateHD(slot);
 setBioHD(s);
}
function bioToggle(id){
 const row=BIOBIO_GEAR[id],look=appearanceHD();
 if(!row||!bioOwns(id)||!eligibleBioItem(row,bioContext(look)))return false;
 const next=bioRead();
 next[row.slot]=next[row.slot]===id?'':id;
 if(next[row.slot]){
  if(row.slot==='weapon'){
   $('pirateWeaponGear').value='';syncPirateWardrobe();
  }
  if(row.slot==='armor'){
   $('pirateCostume').value='';syncPirateWardrobe();setCosmeticHD('armor','gear');
  }
  if(row.slot==='back'){
   setCosmeticHD('aura','');setCosmeticHD('back','cape');
  }
  if(!look.slots[row.slot])mutateHD(row.slot);
 }else if(row.slot==='armor'||row.slot==='back'){
  if(look.slots[row.slot])mutateHD(row.slot);
  setCosmeticHD(row.slot,row.slot==='armor'?'base':'none');
 }
 bioStore(next);syncWardrobe();return true;
}
function bioClear(slot){
 const gear=bioRead();
 // The standard wardrobe button can take off the selected piece in the same slot.
 if(!gear[slot])return;
 gear[slot]='';bioStore(gear);
}

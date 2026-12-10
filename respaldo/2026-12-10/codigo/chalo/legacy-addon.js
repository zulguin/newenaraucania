 // 2.5D backpack records are additive; do not delete/move existing loot on load.
 const bagTypes={
  morral:['Morral de cuero',6],viajera:['Bolsa de viajero',10],explorador:['Mochila de explorador',14],
  guardian:['Mochila del guardián',18],ancestral:['Mochila ancestral',24],camping:['Mochila Camping',30],
 };
 const slotId=(tier)=>bagTypes[tier]?'backpack:'+tier:null;
 const physical=(x)=>x?.kind!=='título';
 const validBag=(x)=>x?.kind==='mochila'&&Object.hasOwn(bagTypes,x.bagTier);
 if(!d.loot||typeof d.loot!=='object'||Array.isArray(d.loot))d.loot={};
 if(!d.pendingBackpackLoot||typeof d.pendingBackpackLoot!=='object'||Array.isArray(d.pendingBackpackLoot))d.pendingBackpackLoot={};
 const bagSlots=Array.isArray(d.bagSlots)?d.bagSlots.slice(0,6):[];
 while(bagSlots.length<6)bagSlots.push(null);
 d.bagSlots=bagSlots;
 const owned=(id)=>Object.hasOwn(d.loot,id)||Object.hasOwn(d.pendingBackpackLoot,id)||bagSlots.some(b=>b?.id===id);
 const slotsFor=(b)=>validBag(b)?bagTypes[b.bagTier][1]:0;
 const capacity=()=>24+bagSlots.reduce((n,b)=>n+slotsFor(b),0);
 const countLoot=()=>Object.values(d.loot).filter(physical).length;
 if(!d.chalo||typeof d.chalo!=='object')d.chalo={encounters:0,wins:0};
 function winChalo(){
  d.chalo.wins=(Number(d.chalo.wins)||0)+1;
  const first=!owned(slotId('camping'));
  const loot=[{id:'camping_bag',name:'MOCHILERO',kind:'título'}];
  if(first){
   const [name,slots]=bagTypes.camping;
   loot.push({id:slotId('camping'),name,kind:'mochila',bagTier:'camping',slots});
  }
  const bonus=first?0:Math.round(220+d.level*18);
  const fresh=award(loot);
  gainXP(36+d.level*2);
  save();return {first,bonus,fresh};
 }
 function discoverChalo(){d.chalo.encounters=(Number(d.chalo.encounters)||0)+1;save();}
 function rollBag(grade,roll=Math.random){
  const value=roll();
  const kind=grade>=2&&value<.85?(roll()<.25?'ancestral':'guardian'):
   grade===1&&value<.52?(roll()<.36?'explorador':'viajera'):
   grade===0&&value<.085?'morral':null;
  if(!kind)return [];
  const [name,slots]=bagTypes[kind];
  // Normal bags may be collected again; unique Camping is always identified by its fixed ID.
  d.bagSerial=(Number(d.bagSerial)||0)+1;
  return award([{id:slotId(kind)+':'+d.bagSerial,name,kind:'mochila',bagTier:kind,slots}]);
 }
 const bagSnapshot=()=>structuredClone({used:countLoot(),capacity:capacity(),slots:bagSlots,pending:d.pendingBackpackLoot,owned:Object.values(d.loot).filter(validBag)});
 function equipBag(id,slot){
  const item=d.loot[id],old=bagSlots[slot];
  if(!Number.isInteger(slot)||slot<0||slot>=6||!validBag(item))return false;
  if(countLoot()-1+(old?1:0)>capacity()-slotsFor(old)+slotsFor(item))return false;
  delete d.loot[id];if(old)d.loot[old.id]=old;bagSlots[slot]=item;save();return true;
 }
 function unequipBag(slot){
  if(!Number.isInteger(slot)||slot<0||slot>=6)return false;
  const item=bagSlots[slot];if(!validBag(item)||countLoot()+1>capacity()-slotsFor(item))return false;
  bagSlots[slot]=null;d.loot[item.id]=item;save();return true;
 }
 function collectBagLoot(id){
  if(!Object.hasOwn(d.pendingBackpackLoot,id))return false;
  const item=d.pendingBackpackLoot[id];
  if(countLoot()<capacity())d.loot[id]=item;
  else if(validBag(item)&&bagSlots.includes(null))bagSlots[bagSlots.indexOf(null)]=item;
  else return false;
  delete d.pendingBackpackLoot[id];save();return true;
 }
 function wallet(gold,tonics){
  if(Number.isFinite(gold)&&Number.isInteger(tonics)){d.backpackWallet={gold,tonics};save();}
  return {gold:Number.isFinite(d.backpackWallet?.gold)?d.backpackWallet.gold:30,tonics:Number.isInteger(d.backpackWallet?.tonics)?d.backpackWallet.tonics:0};
 }

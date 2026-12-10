from pathlib import Path
from base64 import b64encode
P=Path(__file__).resolve().parent
def inject(name):
 return (P/name).read_text()
def uri(name):
 return 'data:image/webp;base64,'+b64encode((P/name).read_bytes()).decode()
def apply(source):
 def edit(name,pairs):
  src=source[name].decode()
  for old,new in pairs:
   assert src.count(old)==1,(name,old,src.count(old))
   src=src.replace(old,new,1)
  source[name]=src.encode()
 edit('legacy-events.js',[
  (' const goal=()=>',inject('legacy-addon.js')+' const goal=()=>'),
  (' function award(rows=[]){const fresh=[];for(const row of rows)if(row?.id&&!d.loot[row.id]){d.loot[row.id]=row;fresh.push(row);}save();return fresh;}',
   ''' function award(rows=[]){
  const fresh=[];
  for(const row of rows)if(row?.id&&!owned(row.id)){
   if(physical(row)&&countLoot()>=capacity())d.pendingBackpackLoot[row.id]=row;
   else d.loot[row.id]=row;
   fresh.push(row);
  }
  save();return fresh;
 }'''),
  ('return {reason,activate,win,award,gainXP,progress:','return {reason,activate,win,award,gainXP,bagSnapshot,equipBag,unequipBag,collectBagLoot,rollBag,winChalo,discoverChalo,wallet,progress:'),
 ])
 edit('world.js',[
  ('function setupBoss(n,t,d){',inject('world-addon.js').replace('__CHALO_ATLAS__',uri('chalo.webp'))+'\nfunction setupBoss(n,t,d){'),
  ('let villages=[],merchants=[],activeShop=null,gold=30,tonics=0,nearMerchant=null;', 'let villages=[],merchants=[],activeShop=null,{gold,tonics}=history.wallet(),nearMerchant=null;'),
  (" else return false;\n refreshShop();return true;\n}", " else return false;\n history.wallet(gold,tonics);refreshShop();return true;\n}"),
  ("$('message').textContent='Usaste un tónico vital.';refreshShop();", "$('message').textContent='Usaste un tónico vital.';history.wallet(gold,tonics);refreshShop();"),
  (" siege=null;siegeArt=null;disposeWorld();", " rememberChalo(old);siege=null;siegeArt=null;disposeWorld();"),
  (" $('curtain').hidden=true;$('regionCover').hidden=true;pirateLoading(null);\n for(const f of foes)", " if(!gallery&&!showcase)await loadChalo(k,old,serial);if(serial!==loadToken)return false;\n $('curtain').hidden=true;$('regionCover').hidden=true;pirateLoading(null);\n for(const f of foes)"),
  (" target.hp--;target.hit=.23;", " target.hp--;target.hit=.23;\n if(target.chaloActor&&advanceChaloAfterHit(target))return true;"),
  ("gold+=target.n.boss?18:6;refreshShop();", "gold+=target.n.boss?18:6;history.wallet(gold,tonics);refreshShop();"),
  ("  if(!target.n.marineKind&&!target.n.skipHint", """  if(!showcase&&!target.chaloActor&&!target.siege&&!target.n.starter&&target.n.bestiary!=='llama'){
   const rare=target.n.boss?2:target.beast&&target.maxHp>=6?1:0;
   const found=history.rollBag(rare);
   if(found.length){announceRewards(found);if(!history.unlocked(found[0].id))$('message').textContent='Inventario lleno: '+found[0].name+' quedó en recompensas pendientes.';}
  }
  if(!target.n.marineKind&&!target.n.skipHint"""),
  ('   const variant=f.pirate&&piratePhase===2?', '''   const campingBurst=f.chaloActor&&chrono>=(f.chaloNext??0);
   if(campingBurst)f.chaloNext=chrono+(f.chaloChild?5.65:4.5);
   const variant=campingBurst?'tierra':f.chaloActor?'tajo':f.pirate&&piratePhase===2?'''),
  ("    const plan=f.lastPlan;\n    paintWarning(f,f.pirate", """    if(f.chaloActor&&campingBurst)f.lastPlan={...f.lastPlan,caption:'Golpe de la Mochila Camping'};
    const plan=f.lastPlan;
    paintWarning(f,f.pirate"""),
  ("   }else if(n.bestiary||f.siege){", "    }else if(n.bestiary||f.siege||f.chaloActor){"),
  ("  if(f.hp>0){\n  const v=f.warning", "  if(f.hp>0){\n  const v=f.warning") if False else
  (" testSaddle:()=>", """ testChaloRoll:(n)=>{chaloFixtureRoll=n;},
 testChaloState:()=>chaloRun&&{map:chaloRun.map,on:chaloRun.on,split:chaloRun.split,victory:chaloRun.victory,actors:chaloRun.actors.map(f=>({id:f.n.id,hp:f.hp,max:f.maxHp,x:f.sp.position.x,z:f.sp.position.z}))},
 testChaloApproach:(id)=>{const f=chaloRun?.actors.find(a=>a.n.id===id&&a.hp);if(!f)return false;const v=f.sp.position,x=v.x,z=v.z+.25;pos.set(x,groundHeight(x,z),z);vel.set(0,0,0);hp=100;lastAttack=-10;pending=null;clearPowers();return true;},
 testBackpackGrant:(rows)=>history.award(rows),
 testSaddle:()=>"""),
  (' saved:readCosmeticSelection,restore:', ' backpack:history.bagSnapshot,equipBag:history.equipBag,unequipBag:history.unequipBag,collectBagLoot:history.collectBagLoot,\n saved:readCosmeticSelection,restore:'),
 ])
 edit('skin-inventory.js',[
  ('get,preview,equip,restore,save,saved,selectMount','get,preview,equip,restore,save,saved,selectMount,backpack,equipBag,unequipBag,collectBagLoot'),
  (' function page(){',inject('inventory-addon.js').replace('__CAMPING_ICON__',uri('camping.webp'))+'\n function page(){'),
  ('  else if(currentTab===\'loot\')list(m,\'Inventario de la prueba\',Object.values(s.loot).map(x=>({name:x.name,detail:x.kind||\'Botín\'})),\'Todavía no has recogido botín de eventos.\');',
   """  else if(currentTab==='loot'){
   showBackpacks(m,{...s,backpack:backpack()});
   list(m,'Objetos',Object.values(s.loot).filter(x=>!['mochila','título'].includes(x.kind)).map(x=>({name:x.name,detail:x.kind||'Botín'})),'Todavía no has recogido botín de eventos.');
  }"""),
  ("else if(currentTab==='achievements')list(m,'Logros de la prueba',s.rewards.map(name=>({name,detail:'Sello reclamado'})),", "else if(currentTab==='achievements')list(m,'Logros de la prueba',[...s.rewards.map(name=>({name,detail:'Sello reclamado'})),...(s.loot.camping_bag?[{name:'Mochila Camping',detail:'Chalo derrotado · título MOCHILERO'}]:[])],"),
 ])

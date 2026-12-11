/* Probador de conjuntos en combate. No se lee ni escribe el inventario real. */
const NewenSetsJuego=(()=>{
 const active=new URLSearchParams(location.search).has("probador-sets");
 const slots=["weapon","armor","back"];
 const world=new Map, hits=new Map, outfits=new Map;
 let revision=0,lastToken=null, text="",noticeUntil=0,notice=null,arenaLocal=false;
 const statCache=new Map();
 const definitions=Object.freeze({
  bosque:{every:4,heal:[2,2,3,3,4,5],cd:0,slot:null},
  marea:{every:3,heal:0,cd:[.10,.12,.14,.16,.18,.20],slot:0},
  forja:{every:4,heal:0,cd:[.12,.15,.18,.21,.24,.27],slot:"long"},
  cielo:{every:5,heal:[1,1,2,2,3,3],cd:[.07,.08,.09,.10,.11,.12],slot:"long"},
  corona:{every:6,heal:[3,4,4,5,6,7],cd:0,slot:null}
 });
 const copy=v=>JSON.parse(JSON.stringify(v));const valid=grade=>Number.isInteger(grade)&&grade>=0&&grade<6;
 const locate=(hero,model)=>NewenWardrobe.catalogue(hero).find(x=>x.model===model);
 function select(hero,slot,model,grade){
  if(!active||!slots.includes(slot)||!valid(grade))return false;
  const piece=locate(hero,model)?.pieces.find(x=>x.slot===slot);
  if(!piece)return false;
  const next=world.get(hero)||{};next[slot]={id:piece.id,grade};world.set(hero,next);outfits.delete(hero);statCache.delete(hero);revision++;lastToken=null;hits.clear();return true;
 }
 function all(hero,model,grade){
  if(!active||!valid(grade)||!locate(hero,model))return false;
  slots.forEach(slot=>select(hero,slot,model,grade));return true;
 }
 function clear(hero){world.delete(hero);outfits.delete(hero);statCache.delete(hero);revision++;lastToken=null;hits.clear();}
 function outfit(id){
  if(!active)return null;
  const pieces=world.get(id);if(!pieces)return null;
  if(outfits.has(id))return outfits.get(id);
  const parts={};
  for(const slot of slots){
   const m=pieces[slot];if(!m)continue;
   const model=NewenWardrobe.catalogue(id).find(x=>x.pieces.some(p=>p.id===m.id&&p.slot===slot));
   if(model)parts[slot]=NewenWardrobe.recipe(id,model.model,m.grade);
  }
  const base=parts.armor||parts.weapon||parts.back;const result=base?{...base,parts,token:base.token+"/"+revision}:null;outfits.set(id,result);return result;
 }
 function gear(opts,id,h,p){
  if(opts.wardrobe)return;
  const wardrobe=outfit(id);if(!wardrobe)return;
  opts.wardrobe=wardrobe;
  if(wardrobe.parts.armor){h.armor=true;p.armor=false;opts.armor="gear";opts.pirateOutfit="";}
  if(wardrobe.parts.weapon){h.weapon=true;opts.pirateWeapon="";}
  if(wardrobe.parts.back){h.back=true;p.back=false;opts.back="cape";opts.aura="";}
 }
 function cache(id,t){
  const pick=active&&world.has(id);
  return pick?revision+"/"+Math.floor((t||0)*8):0;
 }
 function bonus(id){
  const pieces=world.get(id);
  if(!active||!pieces)return null;
  return NewenSetBonus.resolve(id,pieces,NewenWardrobe.catalogue(id));
 }
 function show(msg){
  text=msg;noticeUntil=pA+1.3;
  if(!notice){notice=document.createElement("div");notice.style.cssText="position:fixed;left:50%;bottom:116px;transform:translateX(-50%);font:700 16px system-ui;color:#e5ffd3;background:#172d2af2;border:1px solid #9dbd88;border-radius:7px;padding:6px 14px;z-index:88;pointer-events:none";document.body.appendChild(notice);}
  notice.hidden=false;notice.textContent=msg;
 }
 function tick(){if(!notice)return;if(eA||pA>noticeUntil)notice.hidden=true;}
 function onHit(hp,foe){
  // Only a successful hit via the original PvE path can count. No arena modifiers.
  if(!active||eA||!foe||foe.hp>=hp||fA<=0)return;
  const id=Pt().id,m=bonus(id);if(!m)return;
  const family=m.setId.split("/").at(-1).split("-")[0],row=definitions[family];
  if(!row)return;
  const key=id+"/"+m.setId+"/"+m.grade; if(lastToken!==key){hits.clear();lastToken=key;}
  const count=(hits.get(key)||0)+1;
  if(count<row.every){hits.set(key,count);return;}
  hits.set(key,0);
  let delta,part=[];
  if(row.heal){const previous=fA;fA=Math.min(100,fA+row.heal[m.grade]);delta=fA-previous;if(delta)part.push("+"+delta+" vida");}
  if(row.cd){
    let slot=row.slot;
    if(slot==="long")slot=Ys[2]>Ys[1]?2:1;
    const rem=Math.max(0,Ys[slot]-pA),off=Math.min(rem,row.cd[m.grade]);
    if(off){Ys[slot]-=off;part.push("−"+off.toFixed(2).replace(".",",")+" s de recarga");}
  }
  if(part.length)show("Bono de set · "+part.join(" + "));
 }
 function stats(id){
  if(!active||!world.has(id))return {damage:1,defense:0,cooldown:0,pieces:{}};
  if(!statCache.has(id))statCache.set(id,NewenOrigenEquipo.mix(world.get(id),NewenWardrobe.catalogue(id)));
  return statCache.get(id);
 }
 function enableArenaForTest(){arenaLocal=active&&da===true;return arenaLocal;}
 function arenaDamage(att,def,amount){
  if(!arenaLocal||!eA||eA.guest)return amount;
  return Math.round(amount*stats(att.hero).damage*(1-stats(def.hero).defense)*100)/100;
 }
 function arenaCooldown(hero,raw){
  return arenaLocal&&eA&&!eA.guest?raw*(1-stats(hero).cooldown):raw;
 }
 function status(id){return {bonus:bonus(id),pieces:copy(world.get(id)||{}),last:text,active,arena:!!eA,stats:stats(id)};}
 return Object.freeze({enabled:active,all,select,clear,gear,cache,onHit,tick,status,stats,enableArenaForTest,arenaDamage,arenaCooldown,definitions});
})();
window.NewenSetsJuego=NewenSetsJuego;

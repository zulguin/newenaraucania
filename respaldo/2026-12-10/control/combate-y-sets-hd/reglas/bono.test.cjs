"use strict";
const a=require("node:assert/strict"),t=require("node:test"),B=require("./bono.js");
const hero="m_h",other="m_f",setId="marea";
const mk=(id,slot,grade,who=hero,set=setId)=>({id,slot,grade,hero:who,setId:set});
const main={id:setId,bonus:{key:"impulso",label:"Impulso de Marea",need:3}};
const rows=[
 mk("v","arma",5),mk("p","armadura",2),mk("b","espalda",4),mk("other","espalda",2,other),
 mk("ash","espalda",3,hero,"ceniza"),mk("shade","espalda",1),mk("base","espalda",0),mk("wrong","espalda",8)
];
const worn={arma:"v",armadura:"p",espalda:"b"};
t("matching slots across different grades, cap at weakest",()=>{
 const r=B.create({sets:[main],pieces:rows});
 a.deepEqual(r.resolve(hero,worn),{active:true,setId,key:"impulso",label:"Impulso de Marea",need:3,grade:2,strength:2,pieceIds:worn});
 a.equal(r.resolve(hero,{...worn,espalda:"shade"}).strength,1);
 const base=r.resolve(hero,{...worn,espalda:"base"});a.equal(base.active,true);a.equal(base.strength,0);
});
t("invalid, incomplete, duplicate, unknown, swapped, and mismatched return no effect",()=>{
 const r=B.create({sets:[main],pieces:rows});
 for(const [target,pieces,why] of [
  [null,worn,"invalid-hero"],[hero,{arma:"v",armadura:"p"},"incomplete"],
  [hero,{...worn,espalda:"v"},"duplicate-piece"],[hero,{...worn,espalda:"fake"},"unknown-piece"],
  [hero,{...worn,espalda:"wrong"},"unknown-piece"],[hero,{arma:"p",armadura:"v",espalda:"b"},"slot-mismatch"],
  [hero,{...worn,espalda:"other"},"hero-mismatch"],[hero,{...worn,espalda:"ash"},"set-mismatch"],
  [hero,Object.create(worn),"incomplete"],[hero,{...worn,espalda:{id:"b",grade:5,setId}},"incomplete"],
 ])a.deepEqual(r.resolve(target,pieces),{active:false,reason:why});
});
t("registered snapshot resists mutation of piece or effect; unknown set does not activate",()=>{
 const sets=structuredClone([main]),pieces=structuredClone(rows),r=B.create({sets,pieces});
 pieces[1].grade=5;sets[0].bonus.key="fake";a.equal(r.resolve(hero,worn).strength,2);
 a.equal(r.resolve(hero,worn).key,"impulso");
 a.equal(B.create({pieces:rows,sets:[{...main,bonus:{...main.bonus,need:2}}]}).resolve(hero,worn).reason,"unknown-set");
});
t("ambiguous registration fails closed and object/Map catalogs supported",()=>{
 const obj=Object.fromEntries(rows.map(x=>[x.id,x]));
 const sets=new Map([[main.id,main]]);
 a.equal(B.create({pieces:obj,sets}).resolve(hero,worn).grade,2);
 a.equal(B.create({pieces:[...rows,mk("p","armadura",5)],sets}).resolve(hero,worn).reason,"unknown-piece");
 a.equal(B.create({pieces:rows,sets:[main,main]}).resolve(hero,worn).reason,"unknown-set");
});
const wardrobe=(hero,model)=>{
 const id=hero+"/"+model;
 return {id,hero,model,bonus:{key:"set/"+id,label:"Guardián del bosque",need:3},
  pieces:["weapon","armor","back"].map(slot=>({id:id+"/"+slot,setId:id,hero,slot,label:slot}))};
};
const sample=wardrobe(hero,"bosque-2"),more=wardrobe(hero,"marea-1"),foreign=wardrobe(other,"bosque-2"),catalogue=[sample,more,foreign];
const gear=Object.fromEntries(sample.pieces.map((p,i)=>[p.slot,{id:p.id,grade:[5,0,4][i]}]));
t("canonical wardrobe call uses actual slot IDs and accepts grade zero",()=>{
 const b=B.resolve(hero,gear,catalogue);
 a.equal(b.setId,sample.id);a.equal(b.grade,0);a.equal(b.key,sample.bonus.key);
 a.equal(B.resolve(hero,{...gear,armor:{...gear.armor,grade:3}},catalogue).grade,3);
});
t("canonical wardrobe call fails closed on spoofed piece metadata, mixed families, invalid grades",()=>{
 const g=p=>({...gear,...p});
 for(const value of [
  {...gear,back:{id:more.id+"/back",grade:4,setId:sample.id}},
  {...gear,back:{id:foreign.id+"/back",grade:4,hero}},
  g({back:{id:gear.weapon.id,grade:2}}),
  g({armor:gear.back,back:gear.armor}),
  g({armor:{...gear.armor,grade:"0"}}),
  g({armor:{...gear.armor,grade:5.1}}),
  g({armor:{...gear.armor,grade:-1}}),
  g({armor:{...gear.armor,grade:6}}),
  g({armor:null}),
  Object.create(gear)
 ])a.equal(B.resolve(hero,value,catalogue),null);
 a.equal(B.resolve(hero,gear,[...catalogue,sample]),null);
});

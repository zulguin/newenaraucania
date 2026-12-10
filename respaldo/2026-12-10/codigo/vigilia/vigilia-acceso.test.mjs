import test from "node:test";
import assert from "node:assert/strict";
import {HOUR,access,recordDefeat,canRide,mountFor} from "./vigilia-acceso.mjs";
import {BIOBIO_GEAR} from "../equipo-biobio/catalog.mjs";
const begin=1_000_000, expires=begin+HOUR;
const opponent=s=>s==="originarios"?"colonos":"originarios";
for(const side of ["colonos","originarios"]) {
 const winner={id:"pj",account:"cuenta",side},other={id:"otro",account:"otra",side:opponent(side)};
 const round={id:"ronda-1",side,wonAt:begin};
 const bosses=Array.from({length:9},(_,i)=>`jefe-${side}-${i}`);
 const items=bosses.map((_,i)=>BIOBIO_GEAR[`umbral-mitico-${side}-${i}`]); const challenge={bosses,items};
 const enter=(at=begin)=>access(round,winner,at);
 function clear(end) {
  let run=enter(), loot=[];
  for(let i=0;i<9;i++){
   const result=recordDefeat(run,winner,bosses[i],i===8?end:begin+i+1,challenge);
   assert.ok(result,i);run=result.run;loot.push(...result.loot);
  }
  assert.equal(recordDefeat(run,winner,bosses[8],end,challenge),null);
  return loot;
 }
 test(side+": un bando, sesenta minutos, nueve jefes ordenados",()=>{
  assert.equal(access(round,other,begin),null);
  assert.ok(access(round,{...winner,id:"aliado",account:"otro-aliado"},begin));
  assert.equal(enter(begin-1),null); assert.ok(enter(expires-1)); assert.equal(enter(expires),null);
  assert.equal(recordDefeat(enter(),winner,bosses[1],begin+1,challenge),null);
  assert.equal(recordDefeat(enter(),{...winner,account:"falsa"},bosses[0],begin+1,challenge),null);
  assert.equal(recordDefeat(enter(),winner,bosses[0],begin+1,{bosses,items:[BIOBIO_GEAR[`umbral-mitico-${other.side}-0`],...items.slice(1)]}),null);
  const first=recordDefeat(enter(),winner,bosses[0],begin+1,challenge);
  assert.equal(recordDefeat(first.run,winner,bosses[0],begin+2,challenge),null);
  const loot=clear(expires-1);assert.equal(loot.length,10);
  assert.deepEqual(loot.slice(0,9).map(x=>x.item),items.map(x=>x.id));
  const mount=loot.at(-1);assert.equal(mount.item,mountFor(side));assert.equal(mount.bound,true);
  assert.ok(canRide(mount,winner));assert.ok(!canRide(mount,other));assert.ok(!canRide(mount,{...winner,id:"otro-pj"}));
  const late=clear(expires);assert.equal(late.length,9);assert.ok(late.every(x=>!x.permanent));
 });
}

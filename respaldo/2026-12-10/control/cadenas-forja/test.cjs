"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("./core.js");
function store(){
 const contents=new Map([["original-save","keep me"]]);
 return {contents,fail:false,writes:0,getItem(k){return contents.get(k)??null;},
  setItem(k,v){if(this.fail)throw Error("Quota");this.writes++;contents.set(k,v);}};
}
for(const chain of ["odran","aljibe"])test(chain+" first/repeats/upgrade/reload",()=>{
 const s=store();let a=M.create(s);
 assert.equal(a.status("hero-1",chain).state.nextObjective,null);
 const first=a.victory("hero-1",chain,"victory:a");
 assert.equal(first.kind,"first");assert.equal(first.state.materials,0);
 assert.equal(a.victory("hero-1",chain,"victory:a").kind,"duplicate");
 assert.equal(a.craft("hero-1",chain,{hasOriginal:true}).kind,"materials-required");
 const second=a.victory("hero-1",chain,"victory:b");
 assert.equal(second.kind,"material");assert.equal(second.state.materials,1);
 assert.equal(a.victory("hero-1",chain,"victory:b").state.materials,1);
 a=M.create(s);
 assert.equal(a.victory("hero-1",chain,"victory:b").kind,"duplicate");
 assert.equal(a.victory("hero-1",chain,"victory:c").state.materials,2);
 assert.equal(a.craft("hero-1",chain,{hasOriginal:false}).kind,"original-required");
 assert.equal(a.status("hero-1",chain).state.materials,2);
 const count=s.writes;
 const craft=a.craft("hero-1",chain,{hasOriginal:true});
 assert.equal(s.writes,count+1);
 assert.equal(craft.kind,"crafted");
 assert.equal(craft.state.materials,0);
 assert.equal(craft.state.original,M.chains[chain].original);
 assert.deepEqual(craft.state.nextObjective,M.chains[chain].nextObjective);
 a=M.create(s);
 assert.equal(a.craft("hero-1",chain,{hasOriginal:true}).kind,"already-crafted");
 assert.equal(a.status("hero-1",chain).state.upgraded,true);
 assert.equal(a.status("hero-2",chain).state.upgraded,false);
 assert.equal(a.status("hero-1",chain==="odran"?"aljibe":"odran").state.upgraded,false);
 assert.equal(s.contents.get("original-save"),"keep me");
 assert.equal(s.contents.size,2);
});
test("legacy first victory is honored, but a new event still must be recorded",()=>{
 const a=M.create(store());
 assert.equal(a.status("x","odran").state.materials,0);
 assert.equal(a.victory("x","odran","retry-001",{previousVictory:true}).state.materials,1);
 assert.equal(a.victory("x","odran","retry-001",{previousVictory:true}).state.materials,1);
 assert.equal(a.victory("x","odran","retry-002",{previousVictory:false}).state.materials,2);
});
test("failed writes don't partially award or spend",()=>{
 const s=store(),a=M.create(s);
 s.fail=true;assert.equal(a.victory("hero","aljibe","win:0").kind,"storage-write");
 s.fail=false;assert.equal(a.victory("hero","aljibe","win:0").kind,"first");
 a.victory("hero","aljibe","win:1");a.victory("hero","aljibe","win:2");
 s.fail=true;assert.equal(a.craft("hero","aljibe",{hasOriginal:true}).kind,"storage-write");
 assert.equal(a.status("hero","aljibe").state.materials,2);
 assert.equal(a.status("hero","aljibe").state.upgraded,false);
 s.fail=false;assert.equal(a.craft("hero","aljibe",{hasOriginal:true}).kind,"crafted");
});
test("invalid targets, corrupt and future saves are not overwritten",()=>{
 const s=store(),a=M.create(s);
 assert.equal(a.victory("__proto__","odran","abc").kind,"invalid-target");
 assert.equal(a.victory("x","odran",null).kind,"invalid-battle");
 assert.equal(a.status("x","__proto__").kind,"invalid-target");
 for(const raw of ["?",JSON.stringify({version:2,heroes:{}}),JSON.stringify({version:1,heroes:{x:{odran:{wins:[],materials:-1}}}})]){
  s.contents.set(M.key,raw);
  assert.equal(a.victory("x","odran","battle").kind,"invalid-data");
  assert.equal(s.contents.get(M.key),raw);
 }
});

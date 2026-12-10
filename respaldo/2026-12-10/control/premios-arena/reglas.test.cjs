const assert=require('node:assert/strict'),test=require('node:test');
const A=require('./premios.js');
const db=()=>{const m=new Map;return{getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
const award=(s,id,outcome,source,verified)=>A.settle(s,{id,outcome,source,verified});
test("bots fijos, derrotas, empates y duplicado",()=>{
 const s=db();
 assert.equal(award(s,"a","win","cpu").amount,3);
 assert.equal(award(s,"a","win","cpu"),null);
 assert.equal(award(s,"b","draw","cpu").amount,0);
 assert.equal(award(s,"c","loss","cpu").amount,0);
 assert.equal(A.load(s).balance,3);
 assert.equal(award(s,"d","win","pvp"),null);
});
test("escalones exactos de racha real y tope",()=>{
 const s=db(), expected=[10,10,10,20,20,30,30,30,30,30,80,80];
 for(let i=0;i<expected.length;i++){
  assert.equal(award(s,"p"+i,"win","pvp",true).amount,expected[i]);
  if(i===4){assert.equal(award(s,"b","win","cpu").amount,3);assert.equal(A.load(s).streak,5);}
 }
 assert.equal(award(s,"e","draw","pvp",true).next.streak,0);
 assert.equal(award(s,"f","win","pvp",true).amount,10);
 assert.equal(award(s,"g","loss","pvp",true).next.streak,0);
});
test("tres monturas 3000 cada una, canje único, y recuperar saldo",()=>{
 const s=db();let k=-1;
 for(let i=0;i<2997/3;i++)award(s,"c"+(++k),"win","cpu");
 assert.equal(A.redeem(s,"arena-puma"),false);
 award(s,"c"+(++k),"win","cpu");
 assert.equal(A.redeem(s,"arena-puma"),true);
 assert.equal(A.load(s).balance,0);
 const m=A.items.filter(x=>x.kind==="mount");
 assert.equal(m.length,3);assert.ok(m.every(x=>x.price===3000));
 assert.equal(A.redeem(s,"arena-puma"),false);
 assert.deepEqual(A.load(s).owned,["arena-puma"]);
 assert.equal(A.equipDye(s,"arena-puma"),false);
});

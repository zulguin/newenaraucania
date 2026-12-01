'use strict';
const assert=require('node:assert/strict');
const {WebSocket}=require('ws');
const {createServer}=require('./server.cjs');
(async()=>{
 const {server,close}=createServer(),sockets=[];
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='ws://127.0.0.1:'+server.address().port+'/play';
  async function client(name,x,y,map='world0'){
   const ws=new WebSocket(url),messages=[];sockets.push(ws);
   ws.on('message',raw=>messages.push(JSON.parse(raw.toString())));
   await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});
   ws.send(JSON.stringify({type:'join',map,name,x,y,level:1}));
   async function take(type,predicate=()=>true){
    const until=Date.now()+3000;
    while(Date.now()<until){
     const index=messages.findIndex(m=>m.type===type&&predicate(m));
     if(index>=0)return messages.splice(index,1)[0];
     await new Promise(r=>setTimeout(r,15));
    }
    throw Error(name+': tiempo agotado esperando '+type);
   }
   await take('joined');
   const clock=await take('settlement_clock');
   assert.equal(clock.map,map);assert(Number.isFinite(clock.serverTime));
   return {ws,take,send:m=>ws.send(JSON.stringify(m))};
  }
  const a=await client('A',7600*.28,4200*.36);
  const b=await client('B',7600*.28+12,4200*.36);
  assert.deepEqual((await a.take('light_state')).beacons,[]);
  assert.deepEqual((await b.take('light_state')).beacons,[]);
  a.send({type:'light_beacon',id:0});
  const litA=await a.take('beacon_lit',m=>m.id===0);
  const litB=await b.take('beacon_lit',m=>m.id===0);
  assert.equal(litA.map,'world0');assert.equal(litB.until,litA.until);
  const late=await client('C',7600*.28+20,4200*.36);
  const state=await late.take('light_state');
  assert.equal(state.beacons.length,1);assert.equal(state.beacons[0].id,0);
  late.send({type:'light_beacon',id:1});
  const blocked=await late.take('error',m=>m.code==='beacon_too_far');
  assert.equal(blocked.code,'beacon_too_far');
  late.send({type:'light_beacon',id:0});
  const repeat=await late.take('light_state');
  assert.equal(repeat.beacons.length,1);
  const unrelated=await client('D',100,100,'world1');
  assert.deepEqual((await unrelated.take('light_state')).beacons,[]);
  const health=await (await fetch('http://127.0.0.1:'+server.address().port+'/health')).json();
  assert.equal(health.protocol,2);assert.equal(health.sharedLight,'temporary');
  assert.equal(health.pvpAuthoritative,false);
  console.log('PASS: reloj de poblados, luz compartida temporal, validación de proximidad y mundos aislados');
 }finally{for(const ws of sockets)ws.terminate();close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

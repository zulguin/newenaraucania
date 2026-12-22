'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {WebSocket}=require('ws');
const {createServer}=require('./server.cjs');
const room=(loc,scope='')=>(scope?'n3c_':'n3a_')+createHash('sha256').update(scope?scope+'|'+loc:loc).digest('hex').slice(0,32);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const {server,close}=createServer(),sockets=[];
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='ws://127.0.0.1:'+server.address().port+'/play';
  async function client(name,loc){
   const ws=new WebSocket(url),events=[];sockets.push(ws);ws.on('message',m=>events.push(JSON.parse(m.toString())));
   await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
   const take=async(type,predicate=()=>true)=>{const until=Date.now()+5000;while(Date.now()<until){let i=events.findIndex(m=>m.type===type&&predicate(m));if(i>=0)return events.splice(i,1)[0];await sleep(20)}throw Error(name+' missing '+type)};
   const send=m=>ws.send(JSON.stringify(m));
   assert((await take('hello')).extensions.includes('rally_v1'));
   send({type:'join',map:room(loc),name,x:0,y:0,level:10,appearance:'n3a:8:1:0'});
   return {ws,events,take,send};
  }
  const a=await client('LiderQA','america/mapuche'),b=await client('AliadoQA','america/chono'),c=await client('TerceroQA','america/chono'),d=await client('liderqa','america/chono');
  const A=await a.take('joined'),B=await b.take('joined'),C=await c.take('joined');
  assert.equal((await d.take('error')).code,'name_taken');
  a.send({type:'party_create'}); const party=await a.take('party');assert.equal(party.leader,A.id);
  a.send({type:'party_invite',to:B.id});const offer=await b.take('invite');b.send({type:'party_reply',id:offer.id,accept:true});
  await a.take('party',m=>m.members.length===2);await b.take('party',m=>m.members.length===2);
  b.send({type:'rally_request',scope:'',world:'america',sector:'mapuche'});assert.equal((await b.take('error')).code,'leader_only');
  c.send({type:'rally_request',scope:'',world:'america',sector:'mapuche'});assert.equal((await c.take('error')).code,'leader_only');
  a.send({type:'rally_request',scope:'',world:'america',sector:'alerces'});assert.equal((await a.take('error')).code,'rally_bad_destination');
  a.send({type:'rally_request',scope:'',world:'america',sector:'mapuche'});assert.equal((await a.take('rally_sent')).count,1);
  const r=await b.take('rally_invite');assert.equal(r.leader,A.id);assert.equal(r.sector,'mapuche');
  c.send({type:'rally_reply',id:r.id,accept:true});assert.equal((await c.take('error')).code,'rally_invalid');
  await sleep(250);assert(!b.events.some(x=>x.type==='rally_go'));assert(!c.events.some(x=>x.type==='rally_invite'));
  b.send({type:'rally_reply',id:r.id,accept:true});const go=await b.take('rally_go');assert.equal(go.sector,'mapuche');assert.equal(go.leader,A.id);
  b.send({type:'rally_reply',id:r.id,accept:true});assert.equal((await b.take('error')).code,'rally_invalid');
  assert(!c.events.some(x=>x.type==='rally_go'));
  console.log('RALLY_SERVER_OK leader verified, safe town, explicit member acceptance, outsider denied, nonce replay denied, session name uniqueness');
 }finally{for(const s of sockets)s.terminate();close()}
})().catch(e=>{console.error(e);process.exitCode=1});


'use strict';
const assert=require('node:assert/strict');
const {WebSocket}=require('ws');
const {createServer}=require('./server.cjs');
const {createHash}=require('node:crypto');
const hash=id=>'n3a_'+createHash('sha256').update(id).digest('hex').slice(0,32);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const {server,close}=createServer();const sockets=[];
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='ws://127.0.0.1:'+server.address().port+'/play';
  async function socket(){
   const ws=new WebSocket(url),events=[];sockets.push(ws);
   ws.on('message',raw=>events.push(JSON.parse(raw)));
   await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
   const send=o=>ws.send(JSON.stringify(o));
   async function take(type,p=()=>true){const stop=Date.now()+3500;while(Date.now()<stop){const i=events.findIndex(m=>m.type===type&&p(m));if(i>=0)return events.splice(i,1)[0];await wait(15)}throw Error('missing '+type)}
   return {ws,events,send,take};
  }
  const legacy=await socket(),modern=await socket(),sameLegacy=await socket();
  assert.equal((await legacy.take('hello')).protocol,2);assert.equal((await modern.take('hello')).protocol,2);
  legacy.send({type:'join',map:'world0',name:'Antú',x:100,y:100});const l=await legacy.take('joined');
  sameLegacy.send({type:'join',map:'world0',name:'Antú',x:110,y:100});await sameLegacy.take('joined');
  modern.send({type:'join',map:hash('america/chono'),name:'Antú',x:100,y:100});const m=await modern.take('joined');
  const state=await legacy.take('state',s=>s.players.length===2);assert(!state.players.some(p=>p.id===m.id));
  const modernState=await modern.take('state');assert(!modernState.players.some(p=>p.id===l.id));
  modern.send({type:'rally_request',scope:'',world:'america',sector:'chono'});assert.equal((await modern.take('error')).code,'leader_only');
  const spam=await socket();const spamclosed=new Promise(r=>spam.ws.once('close',r));
  for(let i=0;i<31;i++)spam.send({type:'ping'});
  assert.equal(await spamclosed,1008);
  const oversize=await socket();const oversizedclosed=new Promise(r=>oversize.ws.once('close',r));
  oversize.ws.on('error',()=>{});oversize.send({type:'join',map:'world0',name:'X'.repeat(3000),x:0,y:0});
  assert.equal(await oversizedclosed,1009);
  console.log('RALLY_LIMITS_OK legacy duplicate alias supported, modern namespace separated, rate limit and maxPayload enforced');
 }finally{for(const s of sockets)s.terminate();close()}
})().catch(e=>{console.error(e);process.exitCode=1});

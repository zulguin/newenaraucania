'use strict';
const assert=require('node:assert/strict');
const {WebSocket}=require('ws');
const {createServer}=require('./server.cjs');
(async()=>{
 const {server,close}=createServer(),sockets=[];
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='ws://127.0.0.1:'+server.address().port+'/play';
  const users=await Promise.all(Array.from({length:100},async(_,i)=>{
   const ws=new WebSocket(url),events=[];sockets.push(ws);
   ws.on('message',raw=>events.push(JSON.parse(raw.toString())));
   await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j);});
   ws.send(JSON.stringify({type:'join',map:'world0',x:500+i%10*22,y:500+Math.floor(i/10)*22,name:'P'+i,level:1}));
   return {ws,events};
  }));
  const until=Date.now()+9000;
  while(Date.now()<until && users.some(c=>!c.events.some(e=>e.type==='joined')))await new Promise(r=>setTimeout(r,20));
  assert.equal(users.filter(c=>c.events.some(e=>e.type==='joined')).length,100,'100 clients must join');
  await new Promise(r=>setTimeout(r,350));
  const health=await (await fetch('http://127.0.0.1:'+server.address().port+'/health')).json();
  assert.equal(health.serverLimit,100);assert.equal(health.players,100);
  for(const c of users){const state=c.events.find(e=>e.type==='state');assert(state,'missing state');assert(state.players.length<=6,'too many visible');}
  // La conexión número 101 puede abrir socket, pero no debe entrar al mundo.
  const overflowEvents=[];
  const overflow=new WebSocket(url);sockets.push(overflow);
  overflow.on('message',raw=>overflowEvents.push(JSON.parse(raw.toString())));
  await new Promise((r,j)=>{overflow.once('open',r);overflow.once('error',j);});
  overflow.send(JSON.stringify({type:'join',map:'world0',x:520,y:520,name:'P101',level:1}));
  const overflowUntil=Date.now()+5000;
  while(Date.now()<overflowUntil&&!overflowEvents.some(e=>e.type==='error'&&e.code==='server_full'))await new Promise(r=>setTimeout(r,20));
  assert(overflowEvents.some(e=>e.type==='error'&&e.code==='server_full'),'El jugador 101 debe recibir server_full');
  const afterOverflow=await (await fetch('http://127.0.0.1:'+server.address().port+'/health')).json();
  assert.equal(afterOverflow.players,100,'El mundo no debe superar 100 jugadores');
  console.log('PASS 100 connected, 101 rejected, health=100, max 6 visible');
 }finally{for(const s of sockets)s.terminate();close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

'use strict';
const assert=require('node:assert/strict');
const {WebSocket}=require('ws');
const {createServer}=require('./server.cjs');
(async()=>{
 const {server,close}=createServer(),sockets=[];
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='ws://127.0.0.1:'+server.address().port+'/play';
  async function join(name){
   const ws=new WebSocket(url),messages=[];sockets.push(ws);
   ws.on('message',raw=>messages.push(JSON.parse(raw.toString())));
   await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j);});
   ws.send(JSON.stringify({type:'join',map:'pvp-lobby',x:0,y:0,name,level:1}));
   async function get(type){const deadline=Date.now()+4000;while(Date.now()<deadline){const index=messages.findIndex(x=>x.type===type);if(index>=0)return messages.splice(index,1)[0];await new Promise(r=>setTimeout(r,20));}throw Error(name+' missing '+type);}
   const info=await get('joined');return {ws,messages,get,id:info.id,send:m=>ws.send(JSON.stringify(m))};
  }
  for(const [mode,count] of [['duelo',2],['facciones',6],['conquista',10]]){
   const users=await Promise.all(Array.from({length:count},(_,i)=>join(mode+'_'+i)));
   users.forEach(u=>u.send({type:'pvp_queue',mode,hero:{faction:'mapuche',sex:'h'}}));
   const started=await Promise.all(users.map(u=>u.get('pvp_start')));
   assert.equal(new Set(started.map(x=>x.match.id)).size,1);
   const match=started[0].match;
   assert.equal(match.players.length,count);assert.equal(match.mode,mode);
   const player=match.players.find(p=>p.id===users[0].id);assert(player);
   users[0].send({type:'pvp_action',action:'move',x:10000,y:10000});
   await users[0].get('pvp_state');
   users[0].send({type:'pvp_action',action:'move',x:1,y:0});
   const next=await users[0].get('pvp_state');const updated=next.match.players.find(p=>p.id===users[0].id);
   assert(updated.x>=player.x&&updated.x<player.x+10,'movement clamped to server speed');
   for(const u of users){u.send({type:'pvp_cancel'});u.ws.close();}
  }
  const res=await (await fetch('http://127.0.0.1:'+server.address().port+'/health')).json();
  assert.equal(res.pvpAuthoritative,true);assert.equal(res.pvpRanked,false);assert.equal(res.serverLimit,100);
  console.log('PASS: servidor autoritativo PvP 1v1, 3v3, 5v5, antiteletransporte y estado');
 }finally{for(const s of sockets)s.terminate();close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

'use strict';
const assert=require('node:assert/strict');
const {WebSocket}=require('ws');
const {createServer}=require('./server.cjs');
(async()=>{
 const {server,close}=createServer(),sockets=[];
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='ws://127.0.0.1:'+server.address().port+'/play';
  async function client(n,x=100,map='world1'){
   const ws=new WebSocket(url),msgs=[];sockets.push(ws);
   ws.on('message',raw=>msgs.push(JSON.parse(raw)));
   await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j);});
   const send=m=>ws.send(JSON.stringify(m));
   async function get(type,p=()=>true){const until=Date.now()+3000;while(Date.now()<until){const k=msgs.findIndex(m=>m.type===type&&p(m));if(k>=0)return msgs.splice(k,1)[0];await new Promise(r=>setTimeout(r,15));}throw Error('timeout '+n+' '+type);}
   send({type:'join',map,name:'P'+n,x,y:100,level:1});const m=await get('joined');return {ws,msgs,send,get,id:m.id};
  }
  const a=[];for(let i=0;i<8;i++)a.push(await client(i,100+i*4));
  const far=await client(9,4000),other=await client(10,100,'world2');
  const [leader,...rest]=a;
  const state=await leader.get('state',m=>m.online===10);
  assert.equal(state.players.length,6);assert(!state.players.some(p=>p.id===far.id||p.id===other.id));
  leader.send({type:'party_create'});await leader.get('party',m=>m.members.length===1);
  for(let i=0;i<3;i++){leader.send({type:'party_invite',to:rest[i].id});const invitation=await rest[i].get('invite');rest[i].send({type:'party_reply',id:invitation.id,accept:true});await leader.get('party',m=>m.members.length===i+2);}
  leader.send({type:'party_invite',to:rest[3].id});await leader.get('error',m=>m.code==='party_full');
  rest[0].send({type:'follow',enabled:true});await rest[0].get('state',m=>m.follow?.id===leader.id);
  leader.send({type:'move',x:150,y:100});await rest[0].get('state',m=>m.follow?.x===150);
  leader.send({type:'chat',channel:'party',text:'hola grupo'});await rest[0].get('chat',m=>m.text==='hola grupo');
  await new Promise(r=>setTimeout(r,1600));assert(!rest[3].msgs.some(m=>m.type==='chat'&&m.channel==='party'));
  leader.send({type:'chat',channel:'global',text:'hola mundo'});await other.get('chat',m=>m.text==='hola mundo');
  leader.ws.close();await rest[0].get('party',m=>m.leader===rest[0].id&&m.members.length===3);
  const health=await (await fetch('http://127.0.0.1:'+server.address().port+'/health')).json();
  assert.equal(health.partyMax,4);assert.equal(health.protocol,2);
  console.log('PASS: mundo compartido, 6 visibles, party 4, invitaciones, seguimiento, chat aislado/global, sucesión de líder, health');
 }finally{for(const s of sockets)s.terminate();close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

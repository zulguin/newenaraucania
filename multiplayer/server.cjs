'use strict';
const http = require('node:http');
const {randomUUID} = require('node:crypto');
const {WebSocketServer, WebSocket} = require('ws');
const ROOM_LIMIT=6, SERVER_LIMIT=24, CONNECTION_LIMIT=32;
const rooms=new Map();
const clients=new Map();
const json=(ws,data)=>{if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<65536)ws.send(JSON.stringify(data));};
const snapshot=r=>({type:'state',room:r.id,players:[...r.members].map(ws=>clients.get(ws).player)});
const broadcast=r=>{const data=snapshot(r);for(const ws of r.members)json(ws,data);};
function leave(ws){
  const c=clients.get(ws);if(!c?.room)return;
  const r=c.room;r.members.delete(ws);c.room=null;
  if(r.members.size===0)rooms.delete(r.id);else broadcast(r);
}
function cleanText(s,max){return typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,max):'';}
function coordinate(x){return typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1000000;}
function join(ws,m){
  const c=clients.get(ws);
  if(typeof m.map!=='string'||! /^[a-zA-Z0-9_-]{1,48}$/.test(m.map)||!coordinate(m.x)||!coordinate(m.y)){json(ws,{type:'error',code:'bad_join'});return;}
  const map=m.map;
  if(c.room?.map===map){json(ws,{type:'joined',id:c.player.id,room:c.room.id,max:ROOM_LIMIT});return;}
  const active=[...clients.values()].filter(v=>v.room).length;
  if(!c.room&&active>=SERVER_LIMIT){json(ws,{type:'error',code:'server_full'});return;}
  leave(ws);
  let r=[...rooms.values()].find(v=>v.map===map&&v.members.size<ROOM_LIMIT);
  if(!r){r={id:randomUUID(),map,members:new Set()};rooms.set(r.id,r);}
  c.player={id:c.id,name:cleanText(m.name,24)||'Viajero',x:m.x,y:m.y,appearance:cleanText(m.appearance,80),level:Number.isInteger(m.level)?Math.max(1,Math.min(100,m.level)):1};
  c.room=r;r.members.add(ws);
  json(ws,{type:'joined',id:c.id,room:r.id,max:ROOM_LIMIT});broadcast(r);
}
const server=http.createServer((req,res)=>{
  if(req.method==='GET'&&(req.url==='/'||req.url==='/health')){
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
    res.end(JSON.stringify({ok:true,service:'newen-presence-beta',roomLimit:ROOM_LIMIT,serverLimit:SERVER_LIMIT,rooms:rooms.size,players:[...clients.values()].filter(c=>c.room).length}));
  }else{res.writeHead(404);res.end();}
});
const wss=new WebSocketServer({server,path:'/play',maxPayload:2048,perMessageDeflate:false});
wss.on('connection',ws=>{
  if(clients.size>=CONNECTION_LIMIT){ws.close(1013,'Servidor lleno');return;}
  const c={id:randomUUID(),room:null,lastMove:0,lastJoin:0,window:Date.now(),messages:0,alive:true};clients.set(ws,c);
  const deadline=setTimeout(()=>{if(!c.room)ws.close(1008,'Sin ingreso');},15000);deadline.unref();
  ws.on('pong',()=>{c.alive=true;});
  ws.on('error',()=>{ws.terminate();});
  ws.on('close',()=>{clearTimeout(deadline);leave(ws);clients.delete(ws);});
  ws.on('message',(raw,binary)=>{
    const now=Date.now();if(now-c.window>=1000){c.window=now;c.messages=0;}
    if(++c.messages>30){ws.close(1008,'Exceso de mensajes');return;}
    if(binary)return;let m;try{m=JSON.parse(raw.toString());}catch{return;}
    if(!m||typeof m!=='object')return;
    if(m.type==='join'&&now-c.lastJoin>=1000){c.lastJoin=now;join(ws,m);}
    if(m.type==='move'&&c.room&&now-c.lastMove>=125&&coordinate(m.x)&&coordinate(m.y)){
      c.lastMove=now;c.player.x=m.x;c.player.y=m.y;c.room.dirty=true;
    }
  });
  json(ws,{type:'hello',protocol:1,max:ROOM_LIMIT});
});
const tick=setInterval(()=>{for(const r of rooms.values())if(r.dirty){r.dirty=false;broadcast(r);}},125);tick.unref();
const heartbeat=setInterval(()=>{for(const [ws,c] of clients){if(!c.alive){ws.terminate();continue;}c.alive=false;ws.ping();}},30000);heartbeat.unref();
server.listen(Number(process.env.PORT)||8080,'0.0.0.0',()=>console.log('Newen presence beta listening'));

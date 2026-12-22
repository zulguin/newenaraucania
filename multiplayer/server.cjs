'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID,createHash}=require('node:crypto');
const GEO=require('./rally-geography.json');
const THREE=/^n3[ac]_[0-9a-f]{32}$/;
const NICK=/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ一-龯ぁ-ヿ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ一-龯ぁ-ヿ0-9]{2,13}$/;
const nameKey=n=>String(n).trim().toLowerCase().normalize('NFD').replace(/[\u0301\u0308]/g,'');
const hashedRoom=(code,loc)=> (code?'n3c_':'n3a_')+createHash('sha256').update(code?code+'|'+loc:loc).digest('hex').slice(0,32);
const scopeOK=code=>typeof code==='string'&&(code===''||/^[A-Z0-9]{8}$/.test(code));
const townSet=new Set(GEO.towns);
const matchingWorld=(map,code,world)=>GEO.surface.some(x=>x.startsWith(world+'/')&&hashedRoom(code,x)===map);
const {WebSocketServer,WebSocket}=require('ws');
const PvP=require('./pvp-core.cjs');
const Lovers=require('./lovers-core.cjs');
const LIMIT=100, SOCKET_LIMIT=112, PARTY_LIMIT=4, VISIBLE=6, RADIUS=900, TICK=200;
const clean=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,n):'';
const coord=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e6;
const validMap=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(s);
const dist=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
// Protocolo cosmético 18.85. Los faros NO son progreso persistente.
const WORLD_SIZE=[[7600,4200],[5600,3200],[5600,3200],[5600,3200]];
const STATIONS=[[.28,.36],[.74,.27],[.24,.73],[.72,.72]];
const BEACON_TTL=15*60*1000;
const worldIndex=map=>/^world[0-3]$/.test(map)?Number(map.slice(5)):-1;
function createServer(){
 const clients=new Map(),parties=new Map(),invites=new Map(),beacons=new Map();
 const queues=new Map(Object.keys(PvP.MODES).map(mode=>[mode,[]])),matches=new Map(),rallyOffers=new Map();
 const send=(c,m)=>{if(c.ws.readyState===WebSocket.OPEN&&c.ws.bufferedAmount<65536)c.ws.send(JSON.stringify(m));};
 const error=(c,code)=>send(c,{type:'error',code});
 const joined=()=>[...clients.values()].filter(c=>c.player);
 const lovers=Lovers.create({send,players:joined});
 function beaconState(map,now=Date.now()){
  const slots=beacons.get(map);
  if(slots){for(const [id,b] of slots)if(b.until<=now)slots.delete(id);if(!slots.size)beacons.delete(map);}
  return {type:'light_state',map,beacons:[...(beacons.get(map)?.values()||[])].map(({id,until})=>({id,until}))};
 }
 function lightBeacon(c,m,now){
  const w=worldIndex(c.player.map),id=m.id;
  if(w<0||!Number.isInteger(id)||id<0||id>=STATIONS.length)return error(c,'bad_beacon');
  const anchor={x:WORLD_SIZE[w][0]*STATIONS[id][0],y:WORLD_SIZE[w][1]*STATIONS[id][1]};
  if(dist(c.player,anchor)>165**2)return error(c,'beacon_too_far');
  const map=c.player.map,slots=beacons.get(map)||new Map();
  const previous=slots.get(id);
  if(previous&&previous.until>now){send(c,beaconState(map,now));return;}
  const until=now+BEACON_TTL;
  slots.set(id,{id,until});beacons.set(map,slots);
  for(const other of joined())if(other.player.map===map)send(other,{type:'beacon_lit',map,id,until,name:c.player.name});
 }
 const party=c=>parties.get(c.party);
 const partyState=p=>({type:'party',id:p.id,leader:p.leader,max:PARTY_LIMIT,members:[...p.members].map(id=>{const c=clients.get(id);return {id,name:c.player.name,map:c.player.map,level:c.player.level,follow:c.follow};})});
 function notify(p){for(const id of p.members)send(clients.get(id),partyState(p));}
 function leave(c){
  const p=party(c);c.party=null;c.follow=false;
  for(const [k,o] of rallyOffers)if(o.leader===c.id||o.to===c.id)rallyOffers.delete(k);
  for(const [k,i] of invites)if(i.from===c.id||i.to===c.id)invites.delete(k);
  if(!p)return;
  p.members.delete(c.id);send(c,{type:'party',id:null,members:[],max:PARTY_LIMIT});
  if(!p.members.size){parties.delete(p.id);return;}
  if(p.leader===c.id){p.leader=p.members.values().next().value;clients.get(p.leader).follow=false;}
  notify(p);
 }
 function createParty(c){
  if(party(c))return error(c,'already_in_party');
  const p={id:randomUUID(),leader:c.id,members:new Set([c.id])};parties.set(p.id,p);c.party=p.id;notify(p);
 }
 function invite(c,to){
  const p=party(c),t=clients.get(to);
  if(!p||p.leader!==c.id)return error(c,'leader_only');
  if(p.members.size>=PARTY_LIMIT)return error(c,'party_full');
  if(!t?.player||t===c||party(t))return error(c,'target_unavailable');
  if([...invites.values()].some(i=>i.from===c.id&&i.to===to&&i.until>Date.now()))return error(c,'invite_pending');
  const id=randomUUID();invites.set(id,{from:c.id,to,party:p.id,until:Date.now()+30000});
  send(t,{type:'invite',id,from:c.id,name:c.player.name,expiresIn:30});send(c,{type:'invite_sent',to});
 }
 function accept(c,m){
  const i=invites.get(m.id);if(!i||i.to!==c.id)return error(c,'invite_invalid');
  invites.delete(m.id);if(m.accept!==true)return;
  const p=parties.get(i.party);
  if(i.until<Date.now()||!p||p.leader!==i.from||party(c))return error(c,'invite_invalid');
  if(p.members.size>=PARTY_LIMIT)return error(c,'party_full');
  p.members.add(c.id);c.party=p.id;c.follow=false;
  for(const [k,v] of invites)if(v.to===c.id)invites.delete(k);
  notify(p);
 }
 function requestRally(c,m,now){
  const p=party(c);
  if(!p||p.leader!==c.id)return error(c,'leader_only');
  if(now-(c.rallyAt||0)<15000)return error(c,'rally_cooldown');
  const code=m.scope,world=m.world,sector=m.sector;
  if(!scopeOK(code)||typeof world!=='string'||typeof sector!=='string'||world.length>40||sector.length>60)return error(c,'rally_bad_destination');
  const loc=world+'/'+sector;
  if(!townSet.has(loc)||c.player?.map!==hashedRoom(code,loc))return error(c,'rally_bad_destination');
  c.rallyAt=now;
  let sent=0;
  for(const id of p.members){
   const t=clients.get(id);
   if(!t||t===c||!t.player||!matchingWorld(t.player.map,code,world))continue;
   for(const [k,o] of rallyOffers)if(o.to===id&&o.party===p.id)rallyOffers.delete(k);
   const nonce=randomUUID();
   rallyOffers.set(nonce,{leader:c.id,to:id,party:p.id,scope:code,world,sector,expires:now+25000});
   send(t,{type:'rally_invite',id:nonce,leader:c.id,name:c.player.name,scope:code,world,sector,expiresIn:25});sent++;
  }
  send(c,{type:'rally_sent',count:sent});
 }
 function replyRally(c,m,now){
  const o=rallyOffers.get(m.id);
  if(!o||o.to!==c.id)return error(c,'rally_invalid');
  rallyOffers.delete(m.id);
  if(m.accept!==true)return;
  const p=party(c),leader=clients.get(o.leader),loc=o.world+'/'+o.sector;
  if(now>o.expires||!p||p.id!==o.party||p.leader!==o.leader||!p.members.has(c.id)||!leader?.player||leader.player.map!==hashedRoom(o.scope,loc)||!c.player||!matchingWorld(c.player.map,o.scope,o.world)||!townSet.has(loc))return error(c,'rally_invalid');
  // The grant is addressed exclusively to the accepting socket. The local client
  // still enforces visited safe town, level/restriction and combat state.
  send(c,{type:'rally_go',id:m.id,leader:o.leader,scope:o.scope,world:o.world,sector:o.sector});
 }
 function chat(c,m,now){
  if(now-c.lastChat<1500)return error(c,'chat_cooldown');
  const msg=clean(m.text,180);if(!msg)return;
  if(!['global','party'].includes(m.channel))return error(c,'bad_channel');
  const p=party(c);if(m.channel==='party'&&!p)return error(c,'no_party');
  c.lastChat=now;
  const data={type:'chat',channel:m.channel,id:c.id,name:c.player.name,text:msg,time:now};
  for(const other of joined())if(m.channel==='global'||p.members.has(other.id))send(other,data);
 }
 // PvP rooms run only in the server process; clients send intentions, never damage.
 function pvpExit(c){if(c.inQueue){const list=queues.get(c.inQueue);if(list)queues.set(c.inQueue,list.filter(x=>x.id!==c.id));c.inQueue=null;}
  if(c.match){const room=matches.get(c.match);if(room&&!room.state.ended){const actor=room.state.players.find(p=>p.id===c.id);if(actor){actor.bot=true;actor.name='Bot (desconexión)';actor.dx=actor.dy=0;}}c.match=null;}
 }
 function pvpBegin(mode){
  const list=queues.get(mode);if(!list?.length)return;
  const total=PvP.MODES[mode].size*2,picks=[];
  while(list.length&&picks.length<total){const x=list.shift(),c=clients.get(x.id);if(c?.player&&c.ws.readyState===WebSocket.OPEN&&c.inQueue===mode)picks.push({...x,c});}
  if(!picks.length)return;
  const roomId=randomUUID(),state=PvP.create(mode,picks.map(x=>({id:x.id,...x.hero})),roomId);
  const room={state,participants:new Set(picks.map(x=>x.id)),endedAt:0};matches.set(roomId,room);
  for(const x of picks){x.c.inQueue=null;x.c.match=roomId;send(x.c,{type:'pvp_start',match:state,unranked:true,serverAuthoritative:true});}
 }
 function pvpQueue(c,m,now){
  if(c.player?.map!=='pvp-lobby'||!PvP.MODES[m.mode]||c.match)return error(c,'pvp_unavailable');
  if(c.inQueue)pvpExit(c);
  const hero=m.hero&&typeof m.hero==='object'?m.hero:{};
  const record={id:c.id,hero:{name:c.player.name,faction:clean(hero.faction,15),sex:hero.sex==='f'?'f':'h'},since:now};
  const list=queues.get(m.mode);list.push(record);c.inQueue=m.mode;
  send(c,{type:'pvp_queue_status',mode:m.mode,queued:list.length,needed:PvP.MODES[m.mode].size*2,waitMax:20});
  if(list.length>=PvP.MODES[m.mode].size*2)pvpBegin(m.mode);
 }
 function pvpAction(c,m){
  const room=matches.get(c.match);if(!room||room.state.ended||!room.participants.has(c.id))return;
  if(m.action==='move')PvP.move(room.state,c.id,m.x,m.y);
  else if(m.action==='attack')PvP.attack(room.state,c.id,m.k);
  else if(m.action==='interact')PvP.interact(room.state,c.id);
 }
 function update(c,m,now){
  if(m.type==='join'){
   if(now-c.lastJoin<1000)return;
   if(c.inQueue||c.match)pvpExit(c);
   if(!validMap(m.map)||!coord(m.x)||!coord(m.y))return error(c,'bad_join');
   if(!c.player&&joined().length>=LIMIT)return error(c,'server_full');
   if(THREE.test(m.map)){const alias=clean(m.name,24),key=nameKey(alias);if(!NICK.test(alias)||['admin','moderador','soporte','newen','sistema','gamemaster'].includes(key)||joined().some(t=>t!==c&&THREE.test(t.player.map)&&nameKey(t.player.name)===key))return error(c,'name_taken');}
   c.lastJoin=now;
   c.player={id:c.id,name:clean(m.name,24)||'Viajero',map:m.map,x:m.x,y:m.y,appearance:clean(m.appearance,48),level:Number.isInteger(m.level)?Math.min(999,Math.max(1,m.level)):1};
   c.lastState='';c.follow=false;send(c,{type:'joined',id:c.id,map:m.map,visibleMax:VISIBLE,partyMax:PARTY_LIMIT});
   send(c,{type:'settlement_clock',map:m.map,serverTime:Date.now(),mode:'ambient-deterministic-18.85'});
   send(c,beaconState(m.map,now));
   if(party(c))notify(party(c));return;
  }
  if(!c.player)return error(c,'join_first');
  if(typeof m.type==='string'&&m.type.startsWith('lovers_')){lovers.handler(c,m,now);return;}
  switch(m.type){
   case 'move':{
    if(now-c.lastMove<TICK||!coord(m.x)||!coord(m.y))return;
    const dt=Math.max(TICK,Math.min(1000,now-(c.lastMove||now-TICK)));
    // Presence only: cap obvious position jumps. Client still owns its own movement.
    if(dist(c.player,m)>(dt*1.5+48)**2)return error(c,'move_too_far');
    c.lastMove=now;c.player.x=m.x;c.player.y=m.y;break;
   }
   case 'party_create':createParty(c);break;
   case 'rally_request':requestRally(c,m,now);break;
   case 'rally_reply':replyRally(c,m,now);break;
   case 'party_invite':invite(c,m.to);break;
   case 'party_reply':accept(c,m);break;
   case 'party_leave':leave(c);break;
   case 'party_kick':{const p=party(c),t=clients.get(m.to);if(!p||p.leader!==c.id||!t||t===c||!p.members.has(t.id))return error(c,'leader_only');leave(t);break;}
   case 'party_transfer':{const p=party(c);if(!p||p.leader!==c.id||!p.members.has(m.to))return error(c,'leader_only');p.leader=m.to;clients.get(m.to).follow=false;notify(p);break;}
   case 'follow':{const p=party(c);if(!p||p.leader===c.id)return error(c,'no_leader');c.follow=m.enabled===true;notify(p);break;}
   case 'chat':chat(c,m,now);break;
   case 'light_beacon':lightBeacon(c,m,now);break;
   case 'pvp_queue':pvpQueue(c,m,now);break;
   case 'pvp_cancel':pvpExit(c);break;
   case 'pvp_action':pvpAction(c,m);break;
   default:error(c,'unknown_command');
  }
 }
 const server=http.createServer((req,res)=>{
  if(req.method==='GET'&&(req.url==='/'||req.url==='/health')){
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
   res.end(JSON.stringify({ok:true,service:'newen-world-beta',version:'18.96-beta-lovers',loversShared:true,loversRespawnSeconds:600,protocol:2,serverLimit:LIMIT,visibleMax:VISIBLE,partyMax:PARTY_LIMIT,players:joined().length,parties:parties.size,sharedLight:'temporary',persistence:false,pvpAuthoritative:true,pvpRanked:false,pvpMatches:matches.size}));return;
  }
  if(req.method==='GET'&&req.url==='/test'){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   res.end(fs.readFileSync(path.join(__dirname,'test.html')));return;
  }
  res.writeHead(404);res.end();
 });
 const wss=new WebSocketServer({server,path:'/play',maxPayload:2048,perMessageDeflate:false});
 wss.on('connection',ws=>{
  if(clients.size>=SOCKET_LIMIT){ws.close(1013,'Servidor lleno');return;}
  const c={ws,id:randomUUID(),player:null,party:null,follow:false,lastMove:0,lastJoin:0,lastChat:0,lastState:'',window:Date.now(),messages:0,alive:true};
  clients.set(c.id,c);
  const deadline=setTimeout(()=>{if(!c.player)ws.close(1008,'Sin ingreso');},15000);deadline.unref();
  ws.on('pong',()=>{c.alive=true;});ws.on('error',()=>ws.terminate());
  ws.on('close',()=>{clearTimeout(deadline);pvpExit(c);leave(c);clients.delete(c.id);});
  ws.on('message',(raw,binary)=>{
   const now=Date.now();if(now-c.window>=1000){c.window=now;c.messages=0;}
   if(++c.messages>30){ws.close(1008,'Exceso de mensajes');return;}
   if(binary)return;let m;try{m=JSON.parse(raw.toString());}catch{return;}
   if(!m||typeof m!=='object'||Array.isArray(m))return;
   update(c,m,now);
  });
  send(c,{type:'hello',protocol:2,max:VISIBLE,partyMax:PARTY_LIMIT,extensions:['light_beacon','settlement_clock','lovers_v1','rally_v1','unique_3d_session_names']});
 });
 const tick=setInterval(()=>{
  const now=Date.now(),all=joined();
  lovers.advance(now);
  for(const [id,i] of invites)if(i.until<now)invites.delete(id);
  for(const [id,o] of rallyOffers)if(o.expires<now)rallyOffers.delete(id);
  for(const c of all){
   if(c.player.map==='pvp-lobby')continue;
   const p=party(c);
   const nearby=all.filter(t=>t!==c&&t.player.map===c.player.map&&dist(c.player,t.player)<=RADIUS**2);
   nearby.sort((a,b)=>Number(p?.members.has(b.id)||false)-Number(p?.members.has(a.id)||false)||dist(c.player,a.player)-dist(c.player,b.player)||a.id.localeCompare(b.id));
   const leader=c.follow&&p?clients.get(p.leader):null;
   const target=leader?.player?.map===c.player.map?{x:leader.player.x,y:leader.player.y,id:leader.id}:null;
   const state={type:'state',map:c.player.map,players:[c.player,...nearby.slice(0,VISIBLE-1).map(t=>t.player)],follow:target,online:all.length};
   const encoded=JSON.stringify(state);
   if(encoded!==c.lastState||now-(c.lastSent||0)>=2000){
    if(c.ws.readyState===WebSocket.OPEN&&c.ws.bufferedAmount<65536){c.ws.send(encoded);c.lastState=encoded;c.lastSent=now;}
   }
  }
 },TICK);tick.unref();
 const beaconSweep=setInterval(()=>{
  const now=Date.now();
  for(const map of [...beacons.keys()]){
   const before=beacons.get(map)?.size||0,state=beaconState(map,now);
   if(state.beacons.length!==before)for(const c of joined())if(c.player.map===map)send(c,state);
  }
 },10000);beaconSweep.unref();
 let combatTicks=0;
 const combat=setInterval(()=>{
  const now=Date.now();
  for(const [mode,list] of queues){
   while(list.length){
    const valid=list.filter(x=>clients.has(x.id)&&clients.get(x.id).inQueue===mode);
    if(valid.length!==list.length)list.splice(0,list.length,...valid);
    if(!list.length||list.length<PvP.MODES[mode].size*2&&now-list[0].since<20000)break;
    pvpBegin(mode);
   }
  }
  combatTicks++;
  for(const [id,room] of matches){
   if(!room.state.ended)PvP.tick(room.state,.1);
   if(combatTicks%2===0||room.state.ended&&!room.endedAt){
    for(const pid of room.participants){const c=clients.get(pid);if(c&&c.match===id)send(c,{type:'pvp_state',match:room.state});}
   }
   if(room.state.ended&&!room.endedAt){room.endedAt=now;for(const pid of room.participants){const c=clients.get(pid);if(c&&c.match===id)send(c,{type:'pvp_end',match:room.state,unranked:true});}}
   if(room.endedAt&&now-room.endedAt>10000){for(const pid of room.participants){const c=clients.get(pid);if(c?.match===id)c.match=null;}matches.delete(id);}
  }
 },100);combat.unref();
 const heartbeat=setInterval(()=>{for(const c of clients.values()){if(!c.alive){c.ws.terminate();continue;}c.alive=false;c.ws.ping();}},30000);heartbeat.unref();
 function close(){clearInterval(tick);clearInterval(heartbeat);clearInterval(beaconSweep);clearInterval(combat);for(const c of clients.values())c.ws.terminate();wss.close();server.close();}
 return {server,close};
}
if(require.main===module){const {server}=createServer();server.listen(Number(process.env.PORT)||8080,'0.0.0.0',()=>console.log('Newen world protocol 2 listening'));}
module.exports={createServer};

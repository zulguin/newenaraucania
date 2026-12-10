import {readFileSync} from 'node:fs';
import A from 'node:assert/strict';
import {EventEmitter} from 'node:events';
const {createRoom}=await import('data:text/javascript;base64,'+Buffer.from(readFileSync(new URL('./room.js',import.meta.url))).toString('base64'));
const sleep=(n)=>new Promise(r=>setTimeout(r,n));
const until=async pred=>{for(let i=0;i<100;i++){if(pred())return;await sleep(16);}throw Error('timeout');};
const peers=new Map();
let seatCommands=[],released=[],guestStart,hostStart,offlineStart,guestFrames=0;
class Link extends EventEmitter{
 constructor(peer){super();this.peer=peer;this.open=true;this.bufferSize=0;}
 send(packet){if(this.open)queueMicrotask(()=>this.other.open&&this.other.emit('data',packet));}
 close(){if(!this.open)return;this.open=false;this.emit('close');this.other.close();}
}
class Peer extends EventEmitter{
 constructor(id){super();this.id=id||'guest';this.out=[];peers.set(this.id,this);setTimeout(()=>this.emit('open',this.id),10);}
 connect(id){const q=peers.get(id),a=new Link(id),b=new Link(this.id);a.other=b;b.other=a;this.out.push(a);q.out.push(b);setTimeout(()=>{q.emit('connection',b);a.emit('open');},10);return a;}
 destroy(){peers.delete(this.id);for(const a of this.out)a.close();}
}
function demo(onStart,{isGuest=false,willGoOffline=false}={}){
 let game=null;
 return {
  start(o){onStart(o);game=o;return true;},stop(){game=null;},active(){return !!game;},
  snapshot(){return game&&!isGuest?{roundId:game.roundId,size:game.size,at:1,outcome:null,actors:[]}:null;},
  command(...args){seatCommands.push(args);},applySnapshot(x){if(isGuest)guestFrames++;return !!x;},release(id){released.push(id);}
 };
}
const opts={peerFactory:async id=>new Peer(id),heroes:['m_h','c_h'],rng:()=>[0,1,2,3,4,5],timeoutMs:1200};
const host=createRoom({...opts,autoMs:1200,arena:demo(o=>hostStart=o)});
const guest=createRoom({...opts,arena:demo(o=>guestStart=o,{isGuest:true})});
await host.host({size:3,layout:2});await until(()=>host.state?.state==='lobby');
A.equal(host.state.code,'ABCDEF');
await guest.join(host.state.code,'c_h');await until(()=>guest.state?.state==='lobby');
A.equal(await host.start(),true);await until(()=>guest.state?.state==='playing'&&guestFrames>2);
A.deepEqual(hostStart.remoteSeats,{b0:'c_h'});A.equal(guestStart.guestSeat,'b0');A.equal(guestStart.snapshot.roundId,hostStart.roundId);
guestStart.onGuestCommand({dx:2,dz:-2,slot:2});await until(()=>seatCommands.length>0);
A.equal(seatCommands[0][0],'b0');A.deepEqual(seatCommands[0][1],{dx:1,dz:-1,slot:2,seq:1});
await sleep(650);A.equal(guest.state.state,'playing');
guest.leave();await until(()=>released.includes('b0'));host.leave();
const fallback=createRoom({...opts,peerFactory:async()=>{throw Error('unreachable');},arena:demo(o=>offlineStart=o)});
A.equal(await fallback.host({size:5,layout:1}),false);await until(()=>offlineStart);
A.equal(offlineStart.size,5);A.equal(offlineStart.layout,1);A.equal(offlineStart.remoteSeats,undefined);
const timer=createRoom({...opts,arena:demo(o=>offlineStart=o),autoMs:45});await timer.host({size:1,layout:0});await until(()=>timer.state?.state==='playing');A.deepEqual(offlineStart.remoteSeats,{});timer.leave();
console.log('OK: invite + start + authoritative frames, bounded input, guest survives >500ms, disconnect->bot, network fallback, lobby timeout->bots');

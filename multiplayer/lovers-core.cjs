'use strict';
const {randomUUID}=require('node:crypto');
const WAIT=600000, LEASE=60000, DAY=86400000, TAU=Math.PI*2;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), day=t=>new Date(t).toISOString().slice(0,10);
const ids=['weapon','back','armor'], colors=['#ad75ff','#f45d99'];
function create({send,players,now=Date.now,rng=Math.random,id=randomUUID}={}){
 let pair=null,respawnAt=0,lastMap=null,ledger=new Map(),lastTick=0;
 function spawn(t){const map=rng()<.5?'world1':'world2';const x=450+rng()*4700,y=450+rng()*2300;lastMap=map;pair={id:id(),map,site:{x,y},owner:null,ownerName:'',lease:0,phase:0,phaseAt:0,started:t,comboAt:t+6000,hazards:[],bosses:[11500,10500].map((hp,i)=>({i,x:x+(i?45:-45),y,hp,mhp:hp,face:1,pose:'idle',attackAt:0,next:t+1500+i*400}))};}
 function auth(c,m){if(!c.player||!/^world[12]$/.test(c.player.map)||typeof m.character!=='string'||!/^[a-z0-9-]{16,64}$/i.test(m.character))return false; c.loverKey=m.character;return true;}
 function record(key){let r=ledger.get(key);if(!r){if(ledger.size>=20000)return null;r={day:'',pieces:[],pending:null};ledger.set(key,r);}return r;}
 function sync(c,t){if(!c.player||!/^world[12]$/.test(c.player.map))return; const p=pair;send(c,{type:'lovers_state',time:t,respawnAt,map:p?.map||lastMap,pair:p&&p.map===c.player.map?{id:p.id,owner:p.ownerName,owned:p.owner===c.loverKey,phase:p.phase,age:Math.floor((t-p.started)/16.667),bosses:p.bosses.map(b=>({...b,attackAt:Math.floor((b.attackAt-p.started)/16.667)})),hazards:p.hazards.map(h=>({...h,age:Math.floor((t-h.start)/16.667),delay:Math.floor(h.delay/16.667),max:Math.floor((h.delay+400)/16.667)}))}:null});}
 function reward(c,t){const r=record(c.loverKey);if(!r||r.pending||r.day===day(t)||r.pieces.length===3)return;const sex=String(c.player.appearance).split(':')[1]==='f'?'reskina':'chanatos';const slots=ids.filter(s=>!r.pieces.includes(s)&&!c.loverOwned?.includes(s));if(!slots.length)return;const s=slots[Math.floor(rng()*slots.length)];r.day=day(t);r.pieces.push(s);r.pending={id:sex+'_'+s,day:r.day,nonce:id(),map:c.player.map,x:pair.bosses[1].x,y:pair.bosses[1].y};send(c,{type:'lovers_reward',...r.pending});}
 function handler(c,m,t=now()){
  if(m.type==='lovers_register'){if(!auth(c,m))return;c.loverOwned=Array.isArray(m.owned)?m.owned.filter(s=>ids.includes(s)):[];const r=record(c.loverKey);if(r?.pending)send(c,{type:'lovers_reward',...r.pending});sync(c,t);return;}
  if(!c.loverKey||!c.player)return;
  if(m.type==='lovers_ack'){const r=ledger.get(c.loverKey);if(r?.pending?.nonce===m.nonce)r.pending=null;return;}
  if(m.type!=='lovers_hit'||!pair||m.id!==pair.id||c.player.map!==pair.map||c.player.level<1)return;
  const p=pair,b=p.bosses[m.index];if(!Number.isInteger(m.index)||!b||b.hp<=0||p.phase===1||d(c.player,b)>340)return;
  if(p.owner&&p.owner!==c.loverKey){if(t-(c.loverDenied||0)>2000){c.loverDenied=t;send(c,{type:'lovers_reserved',owner:p.ownerName});}return;}
  if(t-(c.loverHit?.[m.index]||0)<190)return;
  // PvE beta: validate range, cadence and cap; client damage is not an authoritative inventory calculation.
  if(!Number.isFinite(m.damage)||m.damage<=0)return;
  const damage=Math.min(Math.max(1,Math.floor(m.damage)),Math.min(1200,80+c.player.level*12));
  if(p.phase===0&&b.hp<=Math.ceil(b.mhp*.1))return;
  c.loverHit??=[];c.loverHit[m.index]=t;
  if(!p.owner){p.owner=c.loverKey;p.ownerName=c.player.name; p.comboAt=t+4000;}
  p.lease=t+LEASE;b.hp=Math.max(p.phase===0?Math.ceil(b.mhp*.1):0,b.hp-damage);b.hitAt=t;
  c.player.loverAttackUntil=t+450;
  if(p.phase===0&&p.bosses.every(b=>b.hp<=Math.ceil(b.mhp*.1))) {p.phase=1;p.phaseAt=t;duo(p,c.player,t,true);}
  if(p.phase===2&&p.bosses.every(b=>b.hp<=0)){reward(c,t);send(c,{type:'lovers_win'});pair=null;respawnAt=t+WAIT;}
 }
 function mark(p,x,y,r,delay,damage,color,kind,t){p.hazards.push({id:id(),x,y,r,delay,damage,color,kind,start:t,done:false});}
 function duo(p,target,t,final){for(const b of p.bosses){b.pose='skill';b.attackAt=t;b.next=t+(final?2700:1900);}mark(p,target.x,target.y,final?175:125,final?1667:933,final?120:76,'#d6a0ff','eclipse',t);for(let j=0;j<(final?6:3);j++){const a=j*TAU/(final?6:3),r=final?210:140;mark(p,target.x+Math.cos(a)*r,target.y+Math.sin(a)*r,62,final?1867:1133,final?78:48,colors[j%2],'star',t);}}
 function advance(t=now()){
  const dt=lastTick?Math.min(.4,Math.max(0,(t-lastTick)/1000)):.2;lastTick=t;
  if(!pair&&t>=respawnAt)spawn(t);
  if(pair){const p=pair,all=players(),c=all.find(c=>c.loverKey===p.owner&&c.player.map===p.map),target=c?.player;
   if(p.owner&&t>p.lease){p.owner=null;p.ownerName='';p.phase=0;p.hazards=[];for(const b of p.bosses){b.hp=b.mhp;b.pose='idle';b.next=t+1500;}}
   if(p.phase===1&&t-p.phaseAt>=2300){p.phase=2;for(const b of p.bosses){b.pose='idle';b.next=t+500;}}
   if(p.owner&&target&&p.phase!==1&&t>=p.comboAt&&p.bosses.every(b=>b.hp>0)&&p.bosses.some(b=>d(b,target)<300)){duo(p,target,t,false);p.comboAt=t+5500;}
   for(const b of p.bosses){if(b.hp<=0||p.phase===1)continue;if(t-b.attackAt<(b.pose==='skill'?1250:b.pose==='attack'?650:0))continue;
    b.pose='idle';let goal=target&&p.owner?{x:Math.max(200,Math.min(5400,target.x)),y:Math.max(200,Math.min(3000,target.y))}:{x:p.site.x+Math.cos((t-p.started)/9000)*145+(b.i?45:-45),y:p.site.y+Math.sin((t-p.started)/9000)*100};const distance=d(b,goal);
    if(distance>(p.owner?68:5)){const speed=Math.min(distance,dt*(p.owner?56:34));b.face=goal.x<b.x?-1:1;b.x+=(goal.x-b.x)/distance*speed;b.y+=(goal.y-b.y)/distance*speed;b.pose='walk';}
    if(p.owner&&target&&t>=b.next&&distance<245&&!(p.phase===0&&b.hp<=Math.ceil(b.mhp*.1))){const hit=distance<85&&rng()<.7;b.pose=hit?'attack':'skill';b.attackAt=t;b.next=t+(hit?1250:2600);if(hit)mark(p,target.x,target.y,58,367,b.i?42:46,colors[b.i],'slash',t);else if(!b.i)mark(p,target.x,target.y,110,833,56,colors[0],'star',t);else for(let j=0;j<3;j++){const a=j*TAU/3;mark(p,target.x+Math.cos(a)*90,target.y+Math.sin(a)*90,65,700+j*133,38,colors[1],'star',t);}}
   }
   for(const h of p.hazards){if(!h.done&&t>=h.start+h.delay){h.done=true;if(c&&target&&d(target,h)<=h.r)send(c,{type:'lovers_hurt',id:h.id,damage:h.damage});}}p.hazards=p.hazards.filter(h=>t<h.start+h.delay+400);
  }
  for(const c of players())if(c.loverKey)sync(c,t);
 }
 return {handler,advance,status:()=>({pair,respawnAt,ledger}),WAIT};
}
module.exports={create,WAIT};

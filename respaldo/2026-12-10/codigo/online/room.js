// Private invite rooms: the host simulates, guests send only controls.
// Existing campaign, inventory, and ranking are never writable through this channel.
const WIRE='newen-arena-1';
const sizes=[1,3,5];
const invite=/^[A-HJ-NP-Z2-9]{6}$/;
const slotPattern=/^[ab][0-4]$/;
const codeChars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const normal=(c)=>String(c||'').toUpperCase().trim();
const isObject=(x)=>x&&typeof x==='object'&&!Array.isArray(x);
const sizeOf=(x)=>sizes.includes(+x)?+x:1;
const unit=(v)=>Number.isFinite(v)?Math.min(1,Math.max(-1,v)):0;
const maxWire=52000;
function encode(body){
 try{const text=JSON.stringify({...body,wire:WIRE});return text.length<=maxWire?text:null;}catch{return null;}
}
function unpack(text){
 if(typeof text!=='string'||text.length>maxWire)return null;
 try{const d=JSON.parse(text);return isObject(d)&&d.wire===WIRE&&typeof d.t==='string'?d:null;}catch{return null;}
}
function allocate(size,used){
 for(let i=0;i<2*size-1;i++){
  const seat=i%2===0?'b'+(i>>1):'a'+((i>>1)+1);
  if(!used.has(seat))return seat;
 }
 return null;
}
export function createRoom({peerFactory,arena,heroes,update=()=>{},autoMs=18000,timeoutMs=12000,now=()=>Date.now(),rng=()=>globalThis.crypto.getRandomValues(new Uint32Array(6))}={}){
 let ctx=null,serial=0;
 const validHero=x=>typeof x==='string'&&heroes.includes(x);
 const packet=(c,body)=>{const t=encode(body);if(!t||!c?.open||c.bufferSize>12)return false;try{c.send(t);return true;}catch{return false;}};
 const own=(room)=>ctx===room;
 const render=(r,text)=>{if(!own(r))return;if(text)r.note=text;update({mode:r.mode,state:r.state,code:r.code,size:r.config?.size,count:r.mode==='host'?1+[...r.guests.values()].filter(g=>g.seat).length:null,note:r.note,waitMs:Math.max(0,(r.until||0)-now())});};
 function dispose(r){
  clearInterval(r.interval);clearTimeout(r.timer);
  try{r.peer?.destroy();}catch{}
 }
 function leave(text='Sala cerrada.',stopArena=true){
  const r=ctx;if(r){ctx=null;dispose(r);if(stopArena&&(r.state==='playing'||r.state==='starting'))void arena.stop();}
  update({mode:null,state:'idle',code:'',size:null,count:null,note:text,waitMs:0});
 }
 function hostDrop(r,g){
  if(!own(r)||r.guests.get(g.conn.peer)!==g)return;
  r.guests.delete(g.conn.peer);
  if(g.seat&&r.state==='playing')arena.release(g.seat);
  render(r);
 }
 function registerHostGuest(r,conn){
  if(!own(r)||!['opening','lobby'].includes(r.state)||r.guests.size>=r.config.size*2-1||r.guests.has(conn.peer)){conn.close();return;}
  const g={conn,seat:null,hero:null,expires:now()+6000,last:now(),inputSeq:-1,lastInput:-Infinity};r.guests.set(conn.peer,g);
  conn.on('data',raw=>{
   if(!own(r))return;
   const p=unpack(raw);if(!p)return;
   if(!g.seat){
    if(p.t!=='hello'||r.state!=='lobby'||!validHero(p.hero))return;
    const s=allocate(r.config.size,new Set([...r.guests.values()].map(z=>z.seat)));
    if(!s){packet(conn,{t:'reject'});conn.close();return;}
    g.seat=s;g.hero=p.hero;g.last=now();
    packet(conn,{t:'joined',seat:s,size:r.config.size,code:r.code});render(r,'Comparte el código o empieza con bots.');
    if([...r.guests.values()].filter(g=>g.seat).length===r.config.size*2-1)void start();
    return;
   }
   if(p.t==='pong'){g.last=now();return;}
   if(p.t!=='input'||r.state!=='playing'||p.round!==r.round||!Number.isSafeInteger(p.seq)||p.seq<=g.inputSeq||now()-g.lastInput<25)return;
   if(p.slot!==undefined&&![0,1,2].includes(p.slot))return;
   g.inputSeq=p.seq;g.lastInput=now();g.last=now();
   arena.command(g.seat,{dx:unit(p.dx),dz:unit(p.dz), ...(p.slot===undefined?{}:{slot:p.slot}),seq:p.seq});
  });
  conn.on('close',()=>hostDrop(r,g));conn.on('error',()=>hostDrop(r,g));
 }
 function hostLoop(r){
  if(!own(r))return;
  const t=now();
  for(const g of r.guests.values()){
   if((!g.seat&&t>=g.expires)||(g.seat&&t-g.last>15000)){hostDrop(r,g);try{g.conn.close();}catch{}}
  }
  if(t-(r.lastPing||0)>=3000){r.lastPing=t;for(const g of r.guests.values())if(g.seat)packet(g.conn,{t:'ping'});}
  if(r.state==='playing'){
   const frame=arena.snapshot();
   if(!frame||frame.roundId!==r.round){leave('Saliste de la arena.',false);return;}
   r.tick=(r.tick||0)+1;
   for(const g of r.guests.values())if(g.seat)packet(g.conn,{t:'frame',round:r.round,n:r.tick,frame});
   if(frame.outcome){r.resultAt??=t;if(t-r.resultAt>3500)leave('Combate terminado.',false);}
  }else if(r.state==='lobby'&&r.until&&t>=r.until){void start();}
  else if(r.state==='lobby'&&Math.floor(t/1000)!==r.second){r.second=Math.floor(t/1000);render(r);}
 }
 async function host(config={}){
  leave('Preparando sala…');
  const r={mode:'host',state:'opening',config:{...config,size:sizeOf(config.size),layout:Math.max(0,Math.min(2,Math.trunc(+config.layout)||0))},code:[...rng()].slice(0,6).map(x=>codeChars[x%codeChars.length]).join(''),guests:new Map(),serial:++serial};ctx=r;
  if(!invite.test(r.code)){leave('No se pudo crear el código.');return false;}
  render(r,'Conectando con el servicio de salas…');
  const fallback=async (why)=>{
   if(!own(r)||r.state!=='opening')return;
   const cfg=r.config;leave(why,false);
   await arena.start({...cfg,roundId:'cpu-'+r.serial});
  };
  r.timer=setTimeout(()=>void fallback('Sin conexión: iniciando contra bots.'),timeoutMs);
  try{
   const p=await peerFactory('newen25d-arena-'+r.code);
   if(!own(r)){p.destroy();return false;}r.peer=p;
   p.on('open',()=>{if(!own(r)||r.state!=='opening')return;r.state='lobby';r.until=now()+autoMs;clearTimeout(r.timer);render(r,'Sala lista. Si faltan jugadores, entran bots.');});
   p.on('connection',c=>registerHostGuest(r,c));
   p.on('error',()=>{if(r.state==='opening')void fallback('No se pudo abrir la sala: iniciando contra bots.');else if(own(r)&&r.state==='lobby')render(r,'Se cortó la señal de invitaciones. Puedes empezar con bots.');});
   p.on('disconnected',()=>{if(r.state==='opening')void fallback('Sin señal: iniciando contra bots.');});
   r.interval=setInterval(()=>hostLoop(r),100);
   return true;
  }catch{void fallback('Sin servicio de salas: iniciando contra bots.');return false;}
 }
 async function start(){
  const r=ctx;if(!r||r.mode!=='host'||r.state!=='lobby')return false;
  r.state='starting';render(r,'Preparando arena y rivales…');r.round=r.code+'-'+r.serial;
  const seats=Object.fromEntries([...r.guests.values()].filter(g=>g.seat&&g.conn.open).map(g=>[g.seat,g.hero]));
  const ok=await arena.start({...r.config,remoteSeats:seats,roundId:r.round});
  if(!own(r))return false;
  const initial=arena.snapshot();
  if(!ok||!initial){leave('No se pudo iniciar la arena.',false);return false;}
  r.state='playing';render(r,'Partida en curso.');
  for(const g of r.guests.values())if(g.seat)packet(g.conn,{t:'begin',seat:g.seat,round:r.round,frame:initial});
  return true;
 }
 async function join(code,hero){
  code=normal(code);
  if(!invite.test(code)||!validHero(hero)){update({mode:null,state:'idle',code:'',note:'Revisa el código de seis caracteres y elige personaje.'});return false;}
  leave('Conectando…');
  const r={mode:'guest',state:'opening',code,serial:++serial,seq:0,lastFrame:0,lastSeen:now()};ctx=r;
  render(r,'Buscando la sala…');
  const fail=(txt)=>{if(own(r))leave(txt);};
  r.timer=setTimeout(()=>fail('No se pudo conectar a la sala. Revisa el código o juega contra bots.'),timeoutMs);
  try{
   const p=await peerFactory();if(!own(r)){p.destroy();return false;}r.peer=p;
   p.on('error',()=>{if(r.state==='opening')fail('La sala no respondió. Puedes jugar contra bots.');});
   p.on('open',()=>{
    if(!own(r))return;
    const c=p.connect('newen25d-arena-'+code,{reliable:false,serialization:'raw',label:WIRE});
    r.conn=c;c.on('open',()=>packet(c,{t:'hello',hero}));
    c.on('close',()=>{if(!r.finished)fail('La sala se cerró. Puedes volver a entrar o jugar contra bots.');});
    c.on('error',()=>{if(!r.finished)fail('Se interrumpió la conexión con la arena.');});
    c.on('data',async raw=>{
     const m=unpack(raw);if(!own(r)||!m)return;
     if(m.t==='ping'){r.lastSeen=now();packet(c,{t:'pong'});return;}
     if(m.t==='reject'){fail('La sala está llena o ya empezó.');return;}
     if(m.t==='joined'&&r.state==='opening'){
      if(!slotPattern.test(m.seat)||m.seat==='a0'||!sizes.includes(m.size))return;
      r.seat=m.seat;r.config={size:m.size};r.state='lobby';r.lastSeen=now();clearTimeout(r.timer);render(r,'Conectado. Esperando al anfitrión.');return;
     }
     if(m.t==='begin'&&r.state==='lobby'&&m.seat===r.seat&&typeof m.round==='string'&&m.round.length<=32&&isObject(m.frame)&&m.round===m.frame.roundId&&m.frame.size===r.config.size){
      r.state='starting';r.round=m.round;r.lastSeen=now();render(r,'Cargando la misma arena…');
      const ok=await arena.start({guestSeat:r.seat,snapshot:m.frame,onGuestCommand(cmd){if(!own(r)||r.state!=='playing')return;const t=now();if(cmd.slot===undefined&&t-(r.sent||0)<46)return;r.sent=t;packet(c,{t:'input',round:r.round,seq:++r.seq,dx:unit(cmd.dx),dz:unit(cmd.dz),...(cmd.slot===undefined?{}:{slot:cmd.slot})});}});
      if(!own(r))return;if(!ok){fail('No fue posible abrir la arena.');return;}
      r.state='playing';render(r,'Partida en curso.');return;
     }
     if(m.t==='frame'&&r.state==='playing'&&m.round===r.round&&Number.isSafeInteger(m.n)&&m.n>r.lastFrame&&arena.applySnapshot(m.frame)){
      r.lastSeen=now();r.lastFrame=m.n;if(m.frame?.outcome)r.finished=true;
     }
    });
   });
   r.interval=setInterval(()=>{if(!own(r))return;if(r.finished&&!arena.active()){leave('Combate terminado.',false);return;}if(r.state==='playing'&&!arena.active()){leave('Saliste de la arena.',false);return;}if(r.state!=='opening'&&!r.finished&&now()-r.lastSeen>18000)fail('El anfitrión dejó de responder.');},500);
   return true;
  }catch{fail('No se pudo cargar el servicio de salas.');return false;}
 }
 return {host,join,start,leave,get state(){return ctx?{mode:ctx.mode,state:ctx.state,code:ctx.code}:null}};
}

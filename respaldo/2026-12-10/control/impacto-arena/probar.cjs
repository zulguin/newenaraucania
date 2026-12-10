const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-pacha-qa-"));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn){for(let i=0;i<100;i++){try{const r=await fn();if(r)return r}catch{}await sleep(200)}throw Error('Timeout')}
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url?.startsWith('/?test')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(html).pipe(res);}else res.writeHead(404).end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let sock;
 try{
  const port=await eventually(()=>fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json')).json();
  sock=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise((r,j)=>{sock.onopen=r;sock.onerror=j});
  let id=0, wait={}, errors=[];
  sock.onmessage=({data})=>{const p=JSON.parse(data);if(p.id){wait[p.id]?.(p);delete wait[p.id];}if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails.exception?.description??p.params.exceptionDetails.text);};
  const call=(method,params={})=>new Promise(r=>{wait[++id]=r;sock.send(JSON.stringify({id,method,params}));});
  const e=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.result?.value;
  await call('Runtime.enable'); await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*','http://newen*']});
  const url='http://127.0.0.1:'+server.address().port+'/?test';
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));



  await call('Emulation.setDeviceMetricsOverride',{width:640,height:400,deviceScaleFactor:1,mobile:true});
  const arena=x=>e('NewenArenaTeams.'+x), tick=n=>e(`for(let i=0;i<${n};i++)NewenWorldTour.tick(1/60,i===${n}-1);true`);
  const pulse=()=>process.env.PATCH?e(`(()=>{const a=document.querySelector('#arenaHitIn'),b=document.querySelector('#arenaHitOut');return {incoming:a.hidden?null:a.textContent,outgoing:b.hidden?null:b.textContent};})()`):Promise.resolve({incoming:null,outgoing:null});
  assert.ok(await arena('start({size:1,layout:0,player:"spanish_f",rival:"english_h",weapon:true,rivalWeapon:true})'));
  const orig=await arena('snapshot()');assert.deepEqual(orig.actors.map(a=>a.hp),[100,100]);
  assert.deepEqual(await pulse(),{incoming:null,outgoing:null});
  // Step the real arena; the bot moves and attacks through the normal engine.
  await tick(38);
  let both, snap;
  for(let i=0;i<130;i++){
   if(i%7===0)await e('NewenWorldTour.strike(0)');
   await tick(4);snap=await arena('snapshot()');both=await pulse();
   if(snap.actors.every(a=>a.hp<100)&&(!process.env.PATCH || both.incoming&&both.outgoing))break;
  }
  assert.ok(snap.actors.every(a=>a.hp<100),JSON.stringify(snap));
  if(process.env.PATCH){
   assert.match(both.incoming,/Recibiste [1-9]/);assert.match(both.outgoing,/Acertaste [1-9]/);
   if(process.env.SHOTS){
    const q=await call('Page.captureScreenshot',{format:'png',fromSurface:true});
    fs.writeFileSync(path.join(process.env.SHOTS,'Newen_Arena_Impactos.png'),Buffer.from(q.result.data,'base64'));
   }
   await sleep(1050);await tick(1);
   if(!process.env.EXPIRE_SKIP)assert.deepEqual(await pulse(),{incoming:null,outgoing:null});
  }
  console.log(JSON.stringify({mode:'1v1 CPU',hp:snap.actors.map(({id,hp})=>({id,hp})),damage:snap.events.filter(a=>a.phase==="damage"),pulse:both}));
  assert.ok(await arena('stop()'));assert.equal(await e('document.querySelector("#practiceHud").hidden'),true);
  if(process.env.PATCH){
   assert.ok(await e(`NewenArenaTeams.start({guestSeat:"b0",snapshot:${JSON.stringify(orig)},onGuestCommand:()=>{}})`));
   assert.deepEqual(await pulse(),{incoming:null,outgoing:null});
   // Replay a host snapshot produced by the actual test fight; a repeated snapshot must not add damage.
   const expr='applySnapshot('+JSON.stringify(snap)+')';
   assert.ok(await arena(expr));const guest=await pulse();
   assert.match(guest.incoming,/Recibiste [1-9]/);assert.match(guest.outgoing,/Acertaste [1-9]/);
   assert.ok(await arena(expr));assert.deepEqual(await pulse(),guest);
   await arena('stop()');assert.equal(await e('document.querySelector("#practiceHud").hidden'),true);
   console.log(JSON.stringify({mode:'invitado 1v1, reproducción de estado del anfitrión',pulse:guest,duplicate:false}));
  }
  assert.deepEqual(errors,[]);
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

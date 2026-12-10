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




  await call('Emulation.setDeviceMetricsOverride',{width:864,height:486,deviceScaleFactor:1,mobile:true});
  const arena=x=>e('NewenArenaTeams.'+x);
  const lab=x=>e('NewenWorldTour.testArenaTactic('+JSON.stringify(x)+')');
  const frames=!!process.env.TOMA;
  const tick=(n)=>e(`for(let i=0;i<${n};i++)NewenWorldTour.tick(1/60,${frames}&&i===${n}-1);true`);
  async function shot(prefix,i){
   if(!frames)return;
   const x=await call('Page.captureScreenshot',{format:'jpeg',quality:86,fromSurface:true});
   fs.writeFileSync(path.join(process.env.TOMA,`${prefix}-${String(i).padStart(3,"0")}.jpg`),Buffer.from(x.result.data,'base64'));
  }
  const fire=async prefix=>{
   const ok=await e('NewenWorldTour.strike(0)');assert.ok(ok,'No aceptó disparo de prueba');
   let was;
   for(let j=0;j<22;j++){await tick(3);was=await lab('peek');await shot(prefix,j);}
   return was;
  };
  const games=[];
  for(const layout of [0,1,2]){
   assert.ok(await arena('start('+JSON.stringify({size:1,layout,player:'spanish_f',rival:'english_h',weapon:true,rivalWeapon:true})+')'));
   await tick(39);
   let c=await lab('blocked');assert.ok(c?.obstacle,JSON.stringify(c));
   const initial=c.enemy;
   c=await fire('cubierta'+layout);
   assert.equal(c.enemy,initial,JSON.stringify(c));assert.ok(c.blocked>0,JSON.stringify(c));
   const refused=c.blocked;
   const flank=await lab('flank');assert.ok(!flank.obstacle,JSON.stringify(flank));
   const landed=await fire('flanco'+layout);
   assert.ok(landed.enemy<initial&&landed.blocked===refused,JSON.stringify(landed));
   let p=await lab('walk');await tick(15);const stop=await lab('stop');
   assert.ok(Math.hypot(stop.pos[0]-p.stone[0],stop.pos[1]-p.stone[1])>=p.stone[2]+.24,JSON.stringify(stop));
   let lane=null;
   if(layout===1){
     const gate=await lab('gate');await tick(1);
     assert.match(await e('document.querySelector("#arenaUse").textContent'),/paso del espejo/i);
     await e('document.querySelector("#arenaUse").click();true');
     await tick(2);assert.ok((await lab('peek')).rebound);
     for(let j=0;j<20;j++){await tick(3);await shot('espejo',j);}
     const done=await lab('peek');
     assert.ok(Math.hypot(done.pos[0]-gate.target[0],done.pos[1]-gate.target[1])<.21,JSON.stringify({gate,done}));
     assert.equal(done.enemy,gate.enemy);
     assert.equal(await e('document.querySelector("#arenaUse").disabled'),true);
     lane={origin:gate.pos,destination:done.pos,noDamage:true,cooldown:true};
   }
   games.push({layout,blocked:refused,hpBefore:initial,hpAfterFlank:landed.enemy,collision:true,lane});
   console.log(JSON.stringify(games.at(-1)));
   assert.ok(await arena('stop()'));
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(process.env.TOMA||'.','resultado.json'),JSON.stringify(games,null,2));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

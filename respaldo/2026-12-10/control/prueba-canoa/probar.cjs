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
  await call('Emulation.setDeviceMetricsOverride',{width:900,height:506,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e(`localStorage.setItem('newen-25d-rutas-eventos-20261208-v1',JSON.stringify({level:100,seed:123456,loot:{
  "cipactli":{id:"cipactli",name:"Cipactli",kind:"montura"},"biobio-puma":{id:"biobio-puma",name:"Puma del Biobío",kind:"montura"},"biobio-corcel":{id:"biobio-corcel",name:"Corcel del Biobío",kind:"montura"},
  "n267RoyalHorse":{id:"n267RoyalHorse",name:"Corcel de la Corona",kind:"montura"}}}));true`);
  await call('Page.reload',{ignoreCache:true});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));
  const tick=(n,render=false)=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,'+(render?'i==='+Number(n-1):'false')+');true');
  const k=q=>e('NewenWorldTour.'+q);
  const patch=process.env.PATCH==='1';
  const cap=async i=>{
    const q=await call('Page.captureScreenshot',{format:'jpeg',quality:86,fromSurface:true});
    fs.writeFileSync(path.join(process.env.SHOTS,String(i).padStart(4,'0')+'.jpg'),Buffer.from(q.result.data,'base64'));
  };
  assert.equal(await k('open("frontier")'),true);
  await eventually(()=>e('NewenWorldTour.state().key==="frontier"&&document.querySelector("#curtain").hidden'));
  assert.ok(await e(`(async()=>{const x=document.querySelector("#heroChoice");x.value="c_f";await x.onchange();return NewenWorldTour.state().look.id==="c_f";})()`));
  const coast=(await k('nodes()')).find(n=>n.id==="costa")||(await k('nodes()')).find(n=>n.kind==="village");
  assert.ok(coast);
  assert.equal(await k('testPlace('+JSON.stringify(coast.id)+')'),true);
  assert.equal(await k('selectMount("c")'),true);
  assert.equal(await k('mount()'),true);
  await tick(75,true);
  assert.ok((await k('state()')).mounted);
  const phases=new Set(),trace=[];
  for(let i=0;i<69;i++){
    if(i===5)await k('testRumboInput(0.72,0.25)');
    if(i===25)await k('testRumboInput(0,0)');
    if(i===34)assert.equal(await k('mountPower()'),true);
    await tick(4,true);
    const v=await k('testCanoaAnimacion?.()');
    if(v){phases.add(v.phase);trace.push(v);}
    await cap(i);
  }
  const events=(await k('state()')).mountCueEvents;
  assert.ok(events.some(x=>x.phase==='lanzamiento')&&events.some(x=>x.phase==='impacto'));
  if(patch){
    for(const x of ['anticipación','oleaje','recuperación','reposo'])assert.ok(phases.has(x),x);
    assert.ok(Math.min(...trace.map(x=>x.board))<-.09);
    assert.ok(trace.every(x=>x.feet[0]===.48&&x.feet[1]===.35));
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({waterMount:true,patch,phases:[...phases],events:events.map(x=>x.phase),frames:69,seconds:4.6,simulatedStepsPerFrame:4}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

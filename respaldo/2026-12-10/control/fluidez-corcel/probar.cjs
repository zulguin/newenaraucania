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
  "biobio-corcel":{id:"biobio-corcel",name:"Corcel del Biobío",kind:"montura"},
  "n267RoyalHorse":{id:"n267RoyalHorse",name:"Corcel de la Corona",kind:"montura"}}}));true`);
  await call('Page.reload',{ignoreCache:true});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));
  const tick=(n,render=false)=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,'+(render?'i==='+Number(n-1):'false')+');true');
  const k=q=>e('NewenWorldTour.'+q);
  const start=await k('state()');
  assert.equal(await k('open("europe")'),true);
  await eventually(()=>e('NewenWorldTour.state().key==="europe"&&document.querySelector("#curtain").hidden'));
  await e(`(async()=>{const x=document.querySelector("#heroChoice");x.value="spanish_h";await x.onchange()})()`);
  const v=(await k('nodes()')).find(n=>n.id==='puerto')||(await k('nodes()')).find(n=>n.kind==='village');
  assert.ok(v&&await k('testPlace('+JSON.stringify(v.id)+')'));
  assert.equal(await k('selectMount("biobio-corcel")'),true);
  assert.equal(await k('mount()'),true);
  await tick(65);assert.equal((await k('state()')).mounted,true);
  const dir=process.env.SHOTS;
  const cap=async n=>{
    if(!dir)return;
    const q=await call('Page.captureScreenshot',{format:'jpeg',quality:87,fromSurface:true});
    fs.writeFileSync(path.join(dir,String(n).padStart(4,'0')+'.jpg'),Buffer.from(q.result.data,'base64'));
  };
  let samples=[],seq=0;
  const go=async(dx,dz)=>{
    const p=await k('state()');
    await k('goto('+Number(p.x+dx)+','+Number(p.z+dz)+')');
  };
  const play=async n=>{
    for(let j=0;j<n;j++){
      await tick(4,!!dir);
      const state=await k('state()'),extra=await k('testPulidoCorcel?.()');
      samples.push({view:state.mountView,heading:state.turnHeading,turn:extra?.turn??null,speed:extra?.softSpeed??null,foot:state.mountFoot,power:state.mountCueEvents.slice(-1)[0]?.phase??null});
      await cap(++seq);
    }
  };
  await play(7);await go(9,.2);await play(15);await go(-8,-.2);await play(22);await k('stop()');await play(7);
  assert.equal(await k('mountPower()'),true);await play(24);
  assert.ok(samples.some(x=>x.power==="impacto"));
  const flips=samples.filter((x,i)=>i&&x.heading!==samples[i-1].heading).length;
  assert.ok(flips>=1,'No hay giros verificados');
  const turnSamples=samples.filter(x=>x.turn!=null);
  if(turnSamples.length){
   assert.ok(turnSamples.some(x=>x.turn>0&&x.turn<.96),'Sin transición intermedia');
   assert.ok(turnSamples.at(-1).speed<.14,'El trote no desacelera al detenerse');
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,flips,steps:seq,framesWithTurn:turnSamples.filter(x=>x.turn>0).length,attackImpact:true,candidate:turnSamples.length>0},null,2));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

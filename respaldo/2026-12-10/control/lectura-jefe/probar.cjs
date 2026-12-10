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


  const w='NewenWorldTour.', k=key=>e(w+key), state=()=>k('state()'), topo=()=>k('testTopo()');
  const track=id=>eventually(()=>e('NewenWorldTour.state().key==="'+id+'" && document.querySelector("#curtain").hidden'));
  const o=async id=>{assert.ok(await k('open('+JSON.stringify(id)+')'));await track(id)};
  const tick=n=>e(`for(let i=0;i<${n};i++) NewenWorldTour.tick(1/60,false);true`);
  const move=async id=>{assert.ok(await k('testPachaApproach('+JSON.stringify(id)+')'));await tick(4)};
  const level=i=>k('testLegacyProfile('+i+',0,"",0,0)');
  const diag=async expect=>{assert.equal(await e('!!document.querySelector("#topoDialog[open]")'),expect)};
  const close=async()=>{await e('document.querySelector("#topoDialog").close()');await tick(9);await diag(false)};
  await call('Emulation.setDeviceMetricsOverride',{width:900,height:506,deviceScaleFactor:1,mobile:true});
  await level(100);await o('subsoil-4');
  await call('Emulation.setDeviceMetricsOverride',{width:640,height:400,deviceScaleFactor:1,mobile:true});
  await level(100);await o('subsoil-4');
  await e('(async()=>{const w=NewenWorldTour,h=document.querySelector("#heroChoice");h.value="english_f";await h.onchange();if(!w.state().appearance.skin)document.getElementById("hero-skin").click();return true})()');
  const read=()=>k('testAltarVitral()');
  const frame=()=>e('for(let i=0;i<4;i++)NewenWorldTour.tick(1/60,i===3);true');
  const snapshots=[];
  assert.ok(await k('testShowEnemy("jefe")'));assert.ok(await k('testRumboAtaque("jefe",-2.55,.43)'));
  await frame();
  const start=await read();assert.equal(start.count,0);assert.equal(start.guardVisible,false);

  const ui=()=>e(`(()=>{
   const r=document.querySelector("#bossReadout"), t=document.querySelector("#bossTell"),
   bar=document.querySelector("#bossCastBar"), tr=document.querySelector("#bossCastTrack");
   return {kind:r.getAttribute("data-newen-alert"),tell:t.innerText,
    icon:t.querySelector("svg")?.innerHTML,scale:Number(bar.style.transform.match(/[0-9.]+/)?.[0]),
    hidden:tr.hidden,fits:t.scrollWidth<=t.clientWidth&&r.getBoundingClientRect().right<=innerWidth};
  })()`);
  const first=await ui();assert.equal(first.kind,"abanico");assert.match(first.tell,/Esquiva al costado/);
  assert.ok(first.icon.includes("<path")&&!first.hidden&&first.fits,JSON.stringify(first));
  await tick(12);const afterTime=await ui();assert.ok(afterTime.scale<first.scale,JSON.stringify({first,afterTime}));
  if(process.env.SHOTS){
   const q=await call('Page.captureScreenshot',{format:'png',fromSurface:true});
   fs.writeFileSync(path.join(process.env.SHOTS,'aviso.png'),Buffer.from(q.result.data,'base64'));
  }
  console.log(JSON.stringify({primerAviso:first,tras200ms:afterTime}));
  const hit=()=>k('testTopoImpact("jefe")');
  for(let i=0;i<start.max/2;i++)assert.ok(await hit());
  let shellFx=false;
  for(let i=0;i<164;i++){
    await k('testTopoVitals(100,0)');await frame();
    const r=await read();snapshots.push(r);
    if(r.paused&&r.state!=="aviso")assert.equal(r.bossWarning,false);
    if(r.guardWarning==="sabueso-salto")shellFx=true;
    if(r.state==="alternan"&&r.bossWarning&&shellFx)break;
  }
  assert.ok(snapshots.some(x=>x.state==="aviso"&&x.altar&&!x.guardVisible));
  assert.ok(snapshots.some(x=>x.state==="entrada"&&x.guardVisible));
  assert.ok(shellFx,JSON.stringify(snapshots.slice(-2)));
  assert.ok(snapshots.some(x=>x.state==="alternan"&&!x.paused&&x.bossWarning),JSON.stringify(snapshots.slice(-2)));
  assert.ok(snapshots.every(x=>x.count<=1&&x.foes===1));
  let circ;
  for(let i=0;i<150;i++){
    await k('testTopoVitals(100,0)');await frame();
    const u=await ui();
    if(u.kind==="anillo"){circ=u;break;}
  }
  assert.ok(circ?.icon.includes("<circle")&&!circ.hidden&&circ.fits,JSON.stringify(circ));
  assert.match(circ.tell,/Sal del círculo/);
  if(process.env.SHOTS){
   const q=await call('Page.captureScreenshot',{format:'png',fromSurface:true});
   fs.writeFileSync(path.join(process.env.SHOTS,'anillo.png'),Buffer.from(q.result.data,'base64'));
  }
  console.log(JSON.stringify({segundoAviso:circ}));
  const before=(await state()).events;
  while((await read()).boss>0)assert.ok(await hit());
  await frame();
  const uiEnd=await ui();assert.equal(uiEnd.kind,null);assert.equal(uiEnd.hidden,true);
  const after=await read(), loot=(await state()).events;
  assert.equal(after.guardVisible,false);assert.equal(after.guardHp,0);
  assert.equal(loot.wins['topo-4-jefe'],1);assert.equal(before.wins['topo-4-jefe'],undefined);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({phases:[...new Set(snapshots.map(x=>x.state))],count:after.count,soloNoOverlap:true,leap:shellFx,hiddenOnBossDeath:true,originalLoot:true}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

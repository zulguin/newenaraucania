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
  await call('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:true});
  const guardId='mini-oeste',get=()=>k(`testSabueso("${guardId}")`);
  const cap=async(i)=>{const q=await call('Page.captureScreenshot',{format:'jpeg',quality:90,fromSurface:true});fs.writeFileSync(path.join(process.env.SHOTS,String(i).padStart(3,'0')+'.jpg'),Buffer.from(q.result.data,'base64'))};
  const prep=async()=>{
    await level(100);await o('subsoil-4');
    await e('(async()=>{const h=document.querySelector("#heroChoice");h.value="english_f";await h.onchange();if(!NewenWorldTour.state().appearance.skin)document.getElementById("hero-skin").click();return true})()');
    assert.ok(await k('testShowEnemy("mini-oeste")'));
    assert.ok(await k('testRumboAtaque("mini-oeste",-2.70,.40)'));
  };
  const step=()=>e('for(let j=0;j<3;j++)NewenWorldTour.tick(1/60,j===2);true');
  const input=(x,z)=>k(`testRumboInput(${x},${z})`);
  const trace=[];
  await prep();
  for(let i=0;i<82;i++){
    await step();let a=await get();trace.push(a);
  }
  assert.ok(trace.some(x=>x.flanks>6),'sin flanqueo');
  assert.ok(trace.some(x=>x.kind==="sabueso-salto"&&x.inside),'sin aviso correcto');
  assert.ok(trace.some(x=>x.air>.45),'sin salto');
  assert.ok(trace.some(x=>x.hp===89),'no dañó al quedarse');
  let dodge=null;const variants=[];
  for(const side of [1,-1]){
    await prep();let history=[],targeted=false,left=false,tried=false;const snaps=[];
    for(let i=0;i<102;i++){
      await step();let a=await get();history.push(a);
      if(a.kind==="sabueso-salto"&&!targeted&&a.inside){targeted=true;await input(a.side[0]*side,a.side[1]*side);}
      if(targeted&&a.kind==="sabueso-salto"&&!a.inside){left=true;await input(0,0);}
      if(a.exposed&&!tried){tried=true;await input(0,0);await k('strike(0)');}
      if(i<79&&process.env.SHOTS) await cap(i);
      if(tried&&a.foe<13)break;
    }
    const exposed=history.filter(a=>a.exposed&&a.text);
    variants.push({side,left,hp:history.at(-1)?.hp,exposed:exposed.length,foe:history.at(-1)?.foe});
    if(left&&exposed.length>4&&exposed.every(a=>a.hp===100)&&history.some(a=>a.foe<13)){
      dodge={side,flank:Math.max(...history.map(a=>a.flanks)),peak:Math.max(...history.map(a=>a.air)),hp:exposed[0].hp,exposed:exposed.length,foe:history.at(-1).foe};break;
    }
  }
  assert.ok(dodge,JSON.stringify(variants));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({missedHealth:89,dodge}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

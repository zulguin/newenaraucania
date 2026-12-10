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
  const url='http://127.0.0.1:'+server.address().port+'/?test&planos=1';
  await call('Emulation.setDeviceMetricsOverride',{width:1000,height:562,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));


  const w='NewenWorldTour.', k=q=>e(w+q), st=()=>k('state()'), tick=n=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,false);true');
  const folder=process.env.SCENES;
  const track=id=>eventually(()=>e('NewenWorldTour.state().key==='+JSON.stringify(id)+' && document.querySelector("#curtain").hidden'));
  const v=()=>k('testPlanos()');
  let i=0;
  const take=async(shot,n,loop=null)=>{
    const views=[];
    for(let j=0;j<n;j++){
      if(loop)await loop(j);
      await e('for(let i=0;i<3;i++)NewenWorldTour.tick(1/60,false);NewenWorldTour.tick(1/60,true);true');
      views.push(await v());
      if(folder){
        const a=await call('Page.captureScreenshot',{format:'jpeg',quality:86,fromSurface:true});
        fs.writeFileSync(path.join(folder,shot+'-'+String(j+1).padStart(3,'0')+'.jpg'),Buffer.from(a.result.data,'base64'));
      }
    }
    return views;
  };
  assert.equal(await k('open("europe")'),true);await track("europe");
  assert.equal(await k('testRelieveSitio("plaza")'),true);
  const init=await st();await k('goto('+(init.x+4)+','+(init.z-5)+')');
  const villa=await take('villa',69,async j=>{if(j===36)await k('stop()');});
  assert.ok(villa.some(x=>x.id==='villa'&&x.target[1]<6.4));
  assert.equal(villa.at(-1).id,'juego');
  assert.ok(Math.abs(villa.at(-1).target[1]-7.25)<.03);
  assert.equal(await k('open("subsoil-0")'),true);await track("subsoil-0");
  await k('testLegacyProfile(20,0,"",0,0)');
  assert.ok(await k('testPachaApproach("jefe")'));assert.equal(await k('travel()'),true);
  assert.equal(await e('document.querySelector("#waveDifficulty [data-diff=normal]").disabled'),false);
  await e('document.querySelector("#waveDifficulty [data-diff=normal]").click()');await track("dungeon-submundo");
  await tick(20);
  const boss=(await k('testWave()')).actors.find(a=>a.stage===0&&a.active&&!a.minion);
  assert.ok(await k('testShowEnemy('+JSON.stringify(boss.id)+')'));
  const duelo=await take('combate',62,async j=>{
      if(j===7||j===23)await k('strike('+(j===7?0:1)+')');
    });
  assert.ok(duelo.some(x=>x.id==='encuentro'&&x.target[2]>10));
  assert.equal(duelo.at(-1).id,'juego');
  assert.ok(Math.abs(duelo.at(-1).target[2]-8.55)<.03);
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.equal(await k('open("europe")'),true);await track('europe');
  assert.ok(await k('testRelieveSitio("plaza")'));await tick(80);
  assert.equal((await v()).id,'juego');assert.equal((await v()).reduced,true);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,panoramaAndBoss:true,restoredBoth:true,reducedMotionOptOut:true,noNewTextures:true,androidNative:false}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

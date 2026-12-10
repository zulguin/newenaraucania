const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-pacha-qa-"));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn){for(let i=0;i<460;i++){try{const r=await fn();if(r)return r}catch{}await sleep(35)}throw Error('Timeout')}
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
  sock.onmessage=({data})=>{const p=JSON.parse(data);if(p.id){wait[p.id]?.(p);delete wait[p.id];}if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails.exception?.description??p.params.exceptionDetails.text);if(p.method==='Runtime.consoleAPICalled'&&p.params.type==='error')console.error('browser',...p.params.args.map(x=>x.description??x.value));};
  const call=(method,params={})=>new Promise(r=>{wait[++id]=r;sock.send(JSON.stringify({id,method,params}));});
  const e=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.result?.value;
  await call('Runtime.enable'); await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*','http://newen*']});
  const url='http://127.0.0.1:'+server.address().port+'/?test';
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));




  await call('Emulation.setDeviceMetricsOverride',{width:896,height:504,deviceScaleFactor:1,mobile:true});
  const arena=x=>e('NewenArenaTeams.'+x);
  const lab=x=>e('NewenWorldTour.testArenaLab('+JSON.stringify(x)+')');
  const frames=Number(process.env.FRAMES||0);
  const tick=(n)=>e(`for(let i=0;i<${n};i++)NewenWorldTour.tick(1/60,i===${n}-1&&${!!frames});true`);
  const coords=()=>e(`(()=>{const b=document.querySelector('#arenaUse'),r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,visible:!b.hidden&&!b.disabled};})()`);
  async function shot(file){
   if(!frames)return;
   const q=await call('Page.captureScreenshot',{format:'jpeg',quality:87,fromSurface:true});
   assert.ok(q.result?.data,'Screenshot no llegó');fs.writeFileSync(file,Buffer.from(q.result.data,'base64'));
  }
  async function captureLoading(promise,file,word){
   // ?test skips waiting on the animation; snapshot the exact curtain populated during transition.
   assert.ok(await promise);
   const load=await e(`[document.querySelector('#regionCoverTitle').textContent,document.querySelector('#regionCoverTag').textContent,document.querySelector('#regionCoverText').textContent]`);
   assert.ok(load[1].includes(word),JSON.stringify({word,load,errors}));
   if(frames){
    await e('document.querySelector("#regionCover").hidden=false;document.querySelector("#curtain").hidden=false;true');
    await eventually(()=>e('document.querySelector("#regionCoverImage").complete'));
    await shot(file);
    await e('document.querySelector("#curtain").hidden=true;document.querySelector("#regionCover").hidden=true;true');
   }
   return load;
  }
  const summaries=[];
  for(const size of [1,3,5]){
   for(const layout of [0,1,2]){
    const dir=path.join(process.env.TOMA||'.',size+'-'+layout);
    if(frames)fs.mkdirSync(dir,{recursive:true});
    await e('NewenWorldTour.testLegacyProfile(100,0,"",0,0)');
    const start=arena('start('+JSON.stringify({size,layout,player:'spanish_f',rival:'english_h',weapon:true,rivalWeapon:true})+')');
    const enter=await captureLoading(start,path.join(dir,'entrada.jpg'),'ENTRADA');
    const a=await lab('peek');assert.equal(a.live.length,size*2);assert.ok(a.seconds>119&&a.seconds<=120);
    assert.match(enter[2],/2 min/);
    await lab('stage');await tick(1);
    const outside=await lab('peek'), btn=await coords();
    assert.ok(btn.visible,JSON.stringify({btn,a}));
    await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:btn.x,y:btn.y});
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:btn.x,y:btn.y});
    const active=await lab('peek');assert.equal(active.sequence,1);assert.ok(active.alarm>0);
    await e('NewenWorldTour.strike(0)');
    let impact,after,used=false;
    for(let i=0;i<(frames||44);i++){
      if(i===26||i===36)await e('NewenWorldTour.strike(1)');
      await tick(4);
      const v=await lab('peek');
      if(!impact&&v.shape)impact=v;
      if(!used&&v.affected>0){after=v;used=true;await lab("release");}
      if(frames)await shot(path.join(dir,'frame-'+String(i).padStart(3,'0')+'.jpg'));
    }
    assert.ok(impact&&used,JSON.stringify({enter,active,impact,after,last:await lab('peek')}));
    assert.ok(after.live.slice(size).some(x=>x[1]<100),JSON.stringify(after));
    assert.equal(after.sequence,1);
    if(a.type==="slow")assert.ok(after.slow,JSON.stringify(after));
    if(a.type==="push")assert.ok(Math.hypot(after.foe[0]-outside.foe[0],after.foe[1]-outside.foe[1])>1.50,JSON.stringify({before:outside.foe,after:after.foe}));
    // Test near-deadline healing/max health: it cannot add time or continue the round.
    await lab('reset');await lab('time');await tick(2);
    const finish=await lab('peek');
    assert.equal(finish.outcome,'draw',JSON.stringify(finish));assert.equal(finish.reason,'time');
    assert.equal(await e('document.querySelector("#arenaClock").textContent'),'0:00');
    await shot(path.join(dir,'cierre.jpg'));
    const leaving=arena('stop()');
    const exit=await captureLoading(leaving,path.join(dir,'salida.jpg'),'SALIDA');
    assert.match(exit[0],/Regreso desde/);
    assert.equal(await e('document.querySelector("#practiceHud").hidden'),true);
    const result={size,layout,map:enter[0],mode:enter[1],mechanism:a.name,type:a.type,actors:a.live.length,affected:after.affected,outcome:finish.outcome,exit:exit[0]};
    summaries.push(result);console.log(JSON.stringify(result));
   }
  }
  assert.equal(new Set(summaries.map(x=>x.map)).size,9);
  assert.equal(new Set(summaries.map(x=>x.mechanism)).size,9);
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(process.env.TOMA||'.','QA.json'),JSON.stringify(summaries,null,2));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

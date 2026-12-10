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

 const lab=x=>e('NewenWorldTour.testArenaBio('+JSON.stringify(x)+')');
 const out=process.env.TOMA||'.';
 const tick=(n,render=true)=>e(`for(let i=0;i<${n};i++)NewenWorldTour.tick(1/60,${render}&&i===${n}-1);true`);
 async function shot(key,i){
  if(!process.env.TOMA)return;
  const x=await call('Page.captureScreenshot',{format:'jpeg',quality:86,fromSurface:true});
  assert.ok(x.result?.data);
  fs.writeFileSync(path.join(out,`${key}-${String(i).padStart(3,'0')}.jpg`),Buffer.from(x.result.data,'base64'));
 }
 const all=[];
 for(const size of [1,3,5])for(const layout of [0,1,2]){
  assert.ok(await arena('start('+JSON.stringify({size,layout,player:'spanish_f',rival:'english_h',weapon:true,rivalWeapon:true})+')'));
  await tick(12);const view=await lab('peek');
  assert.ok(view?.props>=25&&view.cover>=2&&view.clock<=120);
  const row={size,layout,theme:view.theme,name:view.name};
  if(view.theme!=='magia'){
   for(let i=0;i<22;i++){if([3,15].includes(i))await e('NewenWorldTour.strike(0)');await tick(5);await shot(view.theme,i);}
  }else{
   await lab('prep');await tick(12);await lab('targets');await tick(1);
   const warning=await lab('peek');
   assert.ok(warning.warning&&warning.until-warning.time>=1.15&&warning.idx>=0);
   assert.match(warning.toast,/Sal del círculo/);
   assert.equal(warning.hp.every(([,hp])=>hp===100),true);
   let impact;
   for(let i=0;i<28;i++){
    await tick(5);const local=await lab('peek');
    if(local.beam&&!impact)impact=local;
    await shot(view.theme,i);
   }
   assert.equal(impact.hp.find(([id])=>id==='a0')[1],89);
   assert.equal(impact.hp.find(([id])=>id==='b0')[1],89);
   assert.equal(impact.hp.find(([id])=>id==='b1')[1],100);
   await lab('prep');await tick(12);await lab('targets');await lab('exitCircle');await tick(93);
   const evaded=await lab('peek');
   assert.notEqual(evaded.idx,warning.idx);
   assert.equal(evaded.hp.find(([id])=>id==='a0')[1],100);
   assert.equal(evaded.hp.find(([id])=>id==='b0')[1],89);
   row.lightning={warning:warning.until-warning.time,hitBothTeams:true,outsideSafe:true,evade:true,spots:[warning.idx,evaded.idx]};
  }
  all.push(row);console.log(JSON.stringify(row));assert.ok(await arena('stop()'));
 }
 assert.equal(new Set(all.map(a=>a.theme)).size,9);
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'biomas-QA.json'),JSON.stringify(all,null,2));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

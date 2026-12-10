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
  await call('Emulation.setDeviceMetricsOverride',{width:900,height:506,deviceScaleFactor:1,mobile:true});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));


  const w='NewenWorldTour.', k=q=>e(w+q), st=()=>k('state()'), tick=n=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,false);true');
  const step=async (id)=>{assert.ok(await k('testPlace('+JSON.stringify(id)+')'),id);await tick(8);await k('interact()');await tick(12);};
  const route=async(id)=>assert.ok(await e(`(()=>{let p=document.querySelector('#chainPick');if(![...p.options].some(o=>o.value===${JSON.stringify(id)}))return [...p.options].map(o=>o.value).join(',');p.value=${JSON.stringify(id)};document.querySelector('#apply').click();return p.value;})()`).then(x=>{assert.equal(x,id);return eventually(()=>e('document.querySelector("#curtain").hidden'))}));
  const foe=id=>e('NewenWorldTour.state().bestiary.find(e=>e.id==='+JSON.stringify('best-'+id)+')');
  let shot=0, activeLoc="", captureKill=null;
  const snap=async(dir,n=1,advance=0)=>{
    if(!process.env.SHOTS)return;
    const folder=path.join(process.env.SHOTS,dir);fs.mkdirSync(folder,{recursive:true});
    for(let m=0;m<n;m++){
      await e(`for(let k=0;k<${Math.max(1,advance)};k++)NewenWorldTour.tick(1/60,k===${Math.max(1,advance)-1});true`);
      const q=await call('Page.captureScreenshot',{format:'jpeg',quality:89,fromSurface:true});
      fs.writeFileSync(path.join(folder,String(shot++).padStart(4,'0')+'.jpg'),Buffer.from(q.result.data,'base64'));
    }
  };
  const kill=async id=>{
   for(let turn=0;turn<36;turn++){
    await tick(15);
    if(!await k('testShowEnemy('+JSON.stringify('best-'+id)+')')) throw Error('No se habilitó '+id);
    if(id===captureKill&&(await foe(id))?.hp===1){
      const dir=activeLoc+"-golpe";shot=0;await snap(dir,5,3);
      await k('strike('+(turn%2)+')');await snap(dir,24,4);captureKill=null;
      await tick(5);
    }else {await k('strike('+(turn%2)+')');await tick(76);}
    let f=await foe(id); if(f?.hp===0||f?.enabled===false)return true;
   }
   throw Error('No cayó '+id);
  };


  const place=id=>k("testPlace("+JSON.stringify(id)+")");
  const tap=id=>e("document.getElementById("+JSON.stringify(id)+").click()");
  const mark=id=>k("testMarca("+JSON.stringify(id)+")");
  const waitMap=id=>eventually(()=>e(`NewenWorldTour.state().key==="${id}"&&document.getElementById("curtain").hidden`));
  const count=async id=>Object.values({...((await mark(id)).events),...((await mark(id)).pending)}).filter(x=>x.n332Set==="marca:"+id).length;
  await k('open("marcha")');await waitMap("marcha");
  assert.ok(await e(`(async()=>{const x=document.querySelector("#heroChoice");x.value="english_f";await x.onchange();return NewenWorldTour.state().look.id==="english_f";})()`));
  await k('testLegacyProfile(43,0,"",0,0)');
  assert.ok(await place('aljibe'));await tap('interact');
  assert.equal((await st()).key,'marcha');
  assert.match(await e('document.getElementById("message").textContent'),/44/);
  await k('testLegacyProfile(100,0,"",0,0)');
  const savedIds=[];
  for(const [loc,npc,first,second,winPay,reportPay] of [
    ['aljibe','nura','guard','samira',125,230],
    ['ciudadela','safiya','scout','idris',175,310]
  ]){
    assert.ok(await place(npc));await tap('interact');
    assert.equal((await mark(loc)).state.accepted,true);
    assert.ok(await place(loc));await tap('travel');await waitMap("marcha-"+loc);
    await kill(first);
    assert.equal((await mark(loc)).state.cleared,false);
    assert.equal(await count(loc),0);
    const before=(await mark(loc)).gold;
    activeLoc=loc;captureKill=second;await kill(second);
    assert.match(await e('document.getElementById("marcaAviso").textContent'),/Mazmorra completada/);assert.match(await e('document.getElementById("step").textContent'),/Victoria · Regresa/);
    assert.equal((await mark(loc)).state.cleared,true);
    assert.equal((await mark(loc)).gold,before+winPay);
    assert.equal(await count(loc),2);
    assert.ok(await place('exit'));await tap('travel');await waitMap("marcha");
    assert.ok(await place(npc));
    await tick(70); const gold=(await mark(loc)).gold;await tap('interact');
    assert.match(await e('document.getElementById("marcaAviso").textContent'),/Misión entregada/);assert.equal(await e('document.getElementById("step").textContent'),"Misión entregada");shot=0;await snap(loc+'-entrega',1,2);
    assert.equal((await mark(loc)).gold,gold+reportPay);
    assert.equal((await mark(loc)).state.reported,true);
    await tap('interact');assert.equal((await mark(loc)).gold,gold+reportPay);
    savedIds.push(loc);
    console.log(JSON.stringify({loc,cleared:true,bothRequired:true,first,second,winPay,reportPay,persistentDrops:await count(loc)}));
  }
  await call('Page.reload',{ignoreCache:true});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await tap('entryPlay');await sleep(650);await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));
  assert.ok(await e(`(async()=>{const x=document.querySelector("#heroChoice");x.value="english_f";await x.onchange();return NewenWorldTour.state().look.id==="english_f";})()`));
  for(const id of savedIds){assert.equal((await mark(id)).state.reported,true);assert.equal(await count(id),2);}
  await k('open("marcha")');await waitMap("marcha");
  assert.ok(await place('aljibe'));await tap('interact');await waitMap("marcha-aljibe");
  const g=(await mark('aljibe')).gold;
  await kill('guard');await kill('samira');assert.equal(await count('aljibe'),2);
  assert.equal((await mark('aljibe')).gold,g);
  console.log(JSON.stringify({reloadPreservedBoth:true,noDuplicateClearLoot:true,passed:true}));
  assert.deepEqual(errors,[]);

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

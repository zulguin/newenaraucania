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
  const w='NewenWorldTour.';
  const k=async key=>e(w+key);
  const waitFor=async exp=>eventually(async()=>{return e(exp);});
  const host=async()=>k('testPachaApproach("altar-pachamama")');
  const move=async id=>assert.ok(await k('testPachaApproach('+JSON.stringify(id)+')'),id);
  const track=async id=>waitFor('NewenWorldTour.state().key==="'+id+'" && document.querySelector("#curtain").hidden');
  const cast=async id=>{
   await move(id);
   let hits=0;
   while((await k('testPacha()')).visibleActors.find(x=>x[0]===id)?.[1]>0){
    assert.ok(await k('testPachaImpact('+JSON.stringify(id)+')')); if(++hits>60)throw Error('No se agota la vida');
   }
   return hits;
  };
  assert.equal(await k('open("pachamama")'),false);
  assert.equal(await k('open("cordillera")'),true);
  await track('cordillera');assert.ok(await host());
  assert.ok(await k('testLegacyProfile(59,0,"",0,0) || 1'));
  assert.ok(await k('travel()'));
  assert.equal(await e(`document.querySelector('#pachaDifficulty [data-level="60"]').disabled`),true);
  await e('document.querySelector("#pachaDifficulty").close()');await sleep(100);
  for(const [level,expected] of [[60,[false,true,true]],[80,[false,false,true]],[100,[false,false,false]]]){
    await k('testLegacyProfile('+level+',0,"",0,0)');assert.ok(await host());assert.ok(await k('travel()'));
    assert.deepEqual(await e('[...document.querySelectorAll("#pachaDifficulty [data-level]")].map(b=>b.disabled)'),expected);
    await e('document.querySelector("#pachaDifficulty").close()');await sleep(100);
  }
  await k('testLegacyProfile(60,0,"",0,0)');assert.ok(await host());assert.ok(await k('travel()'));
  assert.deepEqual(await e('[...document.querySelectorAll("#pachaDifficulty [data-level]")].map(b=>b.disabled)'),[false,true,true]);
  await e(`document.querySelector('#pachaDifficulty [data-level="60"]').click()`);
  await track('pachamama');
  await move('pacha-key');await k('interact()'); assert.equal((await k('testPacha()')).stage,0);
  await move('pacha-prison');await k('interact()');assert.equal((await k('testPacha()')).stage,0);
  assert.equal(await k('testPachaImpact("pacha-inti")'),false);
  assert.ok(await k('testShowEnemy("pacha-kuyen")'));const prior=(await k('testPacha()')).visibleActors[0][1];
  assert.ok(await k('strike(0)'));await e('for(let i=0;i<70;i++) NewenWorldTour.tick(1/60)');assert.ok((await k('testPacha()')).visibleActors[0][1]<prior);assert.ok((await k('testEnemyArt()')).some(a=>a.id==='pacha-kuyen'&&a.asset==='best_pacha_kuyen'&&a.visible));
  await cast('pacha-kuyen');await sleep(180); assert.equal((await k('testPacha()')).stage,1);
  await cast('pacha-epunamun');await sleep(180);assert.equal((await k('testPacha()')).stage,2);
  const count=await cast('pacha-inti');assert.ok(count>19);const final=await k('testPacha()');assert.equal(final.antu,true);assert.equal(final.stage,3);
  await move('pacha-prison');await k('interact()');assert.equal((await k('testPacha()')).stage,3);
  await move('pacha-key');await k('interact()');assert.equal((await k('testPacha()')).stage,4);
  await move('pacha-prison');await k('interact()');assert.equal((await k('testPacha()')).stage,5);
  const wallet=(await k('state()')).gold;
  assert.ok((await k('state()')).events.loot['titulo-pachamama']);
  assert.equal(await k('selectMount("camahueto")'),true);
  await k('interact()');assert.equal((await k('state()')).gold,wallet);
  await move('salida-pachamama');assert.ok(await k('travel()'));await track('cordillera');
  assert.ok(Math.abs((await k('state()')).x-(await k('nodes()')).find(n=>n.id==='altar-pachamama').x)<2);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({normal:true,playerSkillHit:true,originalSpriteRendered:true,difficultyGates:[59,60,80,100],blockedBypass:true,bosses:['Küyen','Epunamun','Inti → Antu'],key:true,rescue:true,noDuplicateReward:true,mount:true,returned:true,errors}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

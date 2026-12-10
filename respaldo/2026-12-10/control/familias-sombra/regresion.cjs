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
  await level(49);await o('subsoil-0');await move('jefe');
  assert.equal((await topo()).actors.find(x=>x.id==='jefe').eligible,false);
  await level(100);await o('subsoil-0');
  assert.deepEqual((await topo()).npcs,['explorador','guardian','chaman']);
  await k('testTopoVitals(41,160)');await move('chaman');assert.ok(await k('interact()'));await diag(true);
  await e('NewenWorldTour.testTopoVitals(41,160);document.querySelector("#topoNPCAction").click()');assert.equal((await state()).hp,100);assert.equal((await state()).gold,80);await close();
  await move('guardian');await k('interact()');await diag(true);
  assert.match(await e('document.querySelector("#topoDialog").innerText'),/Titán de Roca/);await close();
  await move('mina');await k('interact()');assert.equal((await topo()).ore,3);
  await k('interact()');assert.equal((await topo()).ore,3);
  await tick(850);await move('mina');await k('interact()');assert.equal((await topo()).ore,6);
  await move('explorador');await k('interact()');await diag(true);
  await e('document.querySelector("#topoNPCAction").click()');assert.equal((await topo()).ore,1);assert.equal((await state()).gold,230);await close();
  const proofs=[];
  const expectedExit=['america','selva','cordillera','frontier','europe','europe'];
  for(let i=0;i<6;i++){
   const map='subsoil-'+i;await o(map);assert.equal((await topo()).actors.length,5);assert.equal((await topo()).npcs.length,3);
   const boss=(await topo()).actors.find(x=>x.id==='jefe');assert.ok(boss.asset?.startsWith(i<4?'topo_':i===4?'sombra_':'best_'),JSON.stringify(boss));
   assert.ok(boss.patterns.length>=2);
   assert.ok(boss.patterns.every(p=>p.startsWith(i<4?"topo-":"infernal-")));
   assert.equal((await topo()).people[0],i<4?"Explorador Topo":"Cantero del Refugio");
   const patrol=(await topo()).actors.find(x=>x.id==='oeste');assert.ok(patrol.asset);
   await move('jefe');assert.ok(await k('testShowEnemy("jefe")'));await tick(90);
   const warned=(await topo()).actors.find(x=>x.id==='jefe');
   assert.ok(warned.cue&&boss.patterns.includes(warned.cue),JSON.stringify({i,boss,warned}));
   const old=(await topo()).actors.find(x=>x.id==='jefe').life;
   assert.ok(await k('strike(0)'));await tick(66);
   assert.ok((await topo()).actors.find(x=>x.id==='jefe').life<old,'No acertó ataque real '+i);
   const dead=await e(`(()=>{for(let j=0;j<60;j++){const a=NewenWorldTour.testTopo().actors.find(x=>x.id==="jefe");if(a.life===0)return true;if(!NewenWorldTour.testTopoImpact("jefe"))return false;}return false})()`);
   assert.ok(dead,'No se derrotó '+i);
   const inv=(await state()).events,all={...inv.loot,...inv.pendingBackpackLoot};
   assert.equal(inv.wins['topo-'+i+'-jefe'],1);
   for(const item of ['traje','espalda','arma','reliquia'])assert.ok(all['topo-'+i+'-jefe-'+item],item+' de '+i);
   await move('salida');assert.ok(await k('travel()'));await track(expectedExit[i]);
   proofs.push({map,exit:expectedExit[i],boss:boss.asset,profiles:boss.patterns,warning:warned.cue,patrol:patrol.asset});
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,subsoils:proofs,npcsPerMap:3,originalActorMedia:true,gates:true,miningCooldown:true,npcTrade:true,npcHeal:true,relicPerBoss:true,gameplayWarnings:true,nativeInstalled:false}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

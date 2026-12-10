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
  const k=key=>e(w+key), check=()=>k('testCerbero()');
  const track=id=>eventually(()=>e('NewenWorldTour.state().key==="'+id+'" && document.querySelector("#curtain").hidden'));
  const open=async id=>{assert.ok(await k('open('+JSON.stringify(id)+')'));await track(id)};
  const tick=count=>e(`for(let i=0;i<${count};i++) NewenWorldTour.tick(1/60,false);true`);
  const move=async id=>{assert.ok(await k('testPachaApproach('+JSON.stringify(id)+')'));await tick(6)};
  const level=lv=>k('testLegacyProfile('+lv+',0,"",0,0)');
  await level(100);await open('subsoil-1');await move('jinete-cerbero-2');
  assert.equal((await check()).actors[0].eligible,false,'Sin la etapa I no debe aparecer la II');
  await level(49);await open('subsoil-0');await move('jinete-cerbero-1');
  assert.equal((await check()).actors[0].eligible,false,'No debe aparecer antes del nivel 50');
  const drops=['cerberus','cerbero','cerbero-alas','cerbero-aro'];
  const before=(await k('state()')).events.loot;
  assert.ok(!before.cerberus);
  for(let i=0;i<4;i++){
    const map='subsoil-'+i,id='jinete-cerbero-'+(i+1);
    await level([50,85,95,100][i]);await open(map);
    assert.equal((await check()).actors[0].eligible,false,'El jinete debe seguir oculto hasta acercarse');
    await move(id);
    assert.equal((await check()).actors[0].eligible,true,id);
    assert.ok(await k('testShowEnemy('+JSON.stringify(id)+')'));
    const hp=(await check()).actors[0].hp;
    if(i<2){
      assert.ok(await k('strike(0)'));await tick(62);
      assert.ok((await check()).actors[0].hp<hp,'El golpe no alcanza al Jinete');
      if(i===1)assert.ok((await check()).pet&&(await check()).casts,'La mascota no acompaña ni apoya');
    }
    const dead=await e(`(()=>{for(let j=0;j<65;j++){const a=NewenWorldTour.testCerbero().actors[0];if(a.hp===0)return true;if(!NewenWorldTour.testCerberoImpact("${id}"))return false;}return false})()`);
    assert.ok(dead,id);
    const inv=(await k('state()')).events,all={...inv.loot,...inv.pendingBackpackLoot};
    assert.equal(inv.wins['cerbero-etapa-'+(i+1)],1);
    assert.ok(all[drops[i]]&&all['cerbero-latigo-'+(i+1)],id+' sin botín');
    if(i===0){
      assert.equal(all.cerberus.stars,3);assert.equal(all.cerberus.abilities.length,3);
      await e('document.querySelector("#wardrobe").click()');
      assert.equal(await e('document.querySelector("#cerberoPetWardrobe").hidden'),false);
      await e('document.querySelector("#cerberoPetToggle").click()');
      await e('document.querySelector("#closeHero").click()');await tick(12);
      assert.equal((await check()).pet,true);
    }
    assert.equal(await k('testCerberoImpact('+JSON.stringify(id)+')'),false,'Duplicó recompensa');
  }
  await open('subsoil-0');await move('jinete-cerbero-1');
  assert.equal((await check()).actors[0].eligible,false,'Se repitió al volver');
  assert.ok((await check()).pet,'No se conservó mascota entre zonas');
  await e('document.querySelector("#wardrobe").click()');
  const gear=[];
  for(const id of ['cerbero-latigo-1','cerbero-latigo-2','cerbero-latigo-3','cerbero-latigo-4','cerbero-alas','cerbero-aro']){
    const result=await e(`(async()=>{const b=document.querySelector('[data-bio-loot="${id}"]');if(!b||b.disabled)return {error:"no equipable"};return !!(await b.onclick())})()`);
    assert.equal(result,true,JSON.stringify({id,result}));gear.push(id);
  }
  await e('document.querySelector("#closeHero").click()');
  const returnNode=(await k('nodes()')).find(n=>n.id==="salida");assert.ok(returnNode);
  await move('salida'); assert.ok(await k('travel()'));await track('america');
  const ready=(await k('state()')).events;
  assert.equal(ready.wins['cerbero-etapa-1'],1);
  assert.ok(ready.loot.cerberus&&ready.loot.cerbero);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,hiddenBeforeApproach:true,blockedBeforeLevel:true,sequentialStages:4,levels:[50,85,95,100],petStars:3,petFollower:true,petSupportTriggered:true,gearEquipped:gear,classicWhips:4,bothBackItems:true,openedReturn:true,uniqueRewards:true,nativeInstalled:false}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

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
  await call('Emulation.setDeviceMetricsOverride',{width:1060,height:596,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));


  const w='NewenWorldTour.', k=q=>e(w+q), st=()=>k('state()'), tick=n=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,false);true');
  const step=async (id)=>{assert.ok(await k('testPlace('+JSON.stringify(id)+')'),id);await tick(8);await k('interact()');await tick(12);};
  const route=async(id)=>assert.ok(await e(`(()=>{let p=document.querySelector('#chainPick');if(![...p.options].some(o=>o.value===${JSON.stringify(id)}))return [...p.options].map(o=>o.value).join(',');p.value=${JSON.stringify(id)};document.querySelector('#apply').click();return p.value;})()`).then(x=>{assert.equal(x,id);return eventually(()=>e('document.querySelector("#curtain").hidden'))}));

  const track=id=>eventually(()=>e('NewenWorldTour.state().key==='+JSON.stringify(id)+' && document.querySelector("#curtain").hidden'));
  const wave=()=>k('testWave()');
  const loot=async()=>Object.values({...((await st()).events.loot),...((await st()).events.pendingBackpackLoot)}).filter(o=>o.id?.startsWith('n332-drop:'));

  const enter=async(source,key,levels,df)=>{
    assert.equal(await k('open('+JSON.stringify(source)+')'),true);await track(source);
    await k('testLegacyProfile('+levels+',0,"",0,0)');
    assert.equal(await k('testPachaApproach("jefe")'),true);
    assert.equal(await k('travel()'),true);
    assert.equal(await e('document.querySelector("#waveDifficulty")?.open'),true);
    const btn=`document.querySelector(${JSON.stringify("#waveDifficulty [data-diff="+df+"]")})`;
    assert.equal(await e(btn+'.disabled'),false);
    await e(btn+'.click()');await track(key);
  };
  assert.equal(await k('open("dungeon-elite")'),false);
  for(const [source,key,variant,difficulty,level,counts,expectedDrops] of [
    ['subsoil-0','dungeon-submundo','submundo','normal',20,[3,3,2],5], 
    ['subsoil-3','dungeon-elite','elite','inferno',90,[3,3,3],5]
  ]){
    assert.equal(await k('testWaveWins("'+variant+'","'+difficulty+'")'),0);
    const previousLoot=(await loot()).length;
    await enter(source,key,level,difficulty);
    for(let i=0;i<3;i++){
      await tick(10);
      let w=await wave();
      assert.equal(w.soldiers.length,2);
      if(i===0){
       const leader=w.actors.find(o=>o.stage===0&&!o.minion&&o.active);
       assert.ok(await k('testShowEnemy('+JSON.stringify(leader.id)+')'));
       let before=w.soldiers.reduce((n,a)=>n+a.hits,0), called=false, guardsHit=false;
       for(let count=0;count<28;count++){
        await tick(35);
        if(count%2===0)await k('testShowEnemy('+JSON.stringify(leader.id)+')');
        const live=await wave();
        if(!live)throw Error('Salió de la mazmorra antes de la invocación');
        called ||= live.calls>0&&live.actors.some(x=>x.summoned);
        guardsHit ||= live.soldiers.reduce((n,a)=>n+a.hits,0)>before;
        if(called&&guardsHit){
         console.log(JSON.stringify({dungeon:key,invocations:live.calls,allies:live.soldiers}));
         if(process.env.SHOTS){
           const visible=live.actors.find(o=>o.summoned&&o.active);
           if(visible)await k('testShowEnemy('+JSON.stringify(visible.id)+')');
           await e('for(let i=0;i<7;i++)NewenWorldTour.tick(1/60,false);NewenWorldTour.tick(1/60,true);true');
           const frame=await call('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true});
           fs.writeFileSync(path.join(process.env.SHOTS,key+'.jpg'),Buffer.from(frame.result.data,'base64'));
         }
         break;
        }
       }
       assert.ok(called,'El jefe no llegó a invocar');
       assert.ok(guardsHit,'Los aliados no atacaron al refuerzo');
       w=await wave();
      }
      assert.equal(w.stage,i);assert.equal(w.difficulty,difficulty);
      const current=w.actors.filter(a=>a.active&&!a.minion);
      assert.equal(current.length,counts[i]);
      assert.ok(current.every(a=>a.stage===i));
      if(i<2){const future=w.actors.find(a=>a.stage===i+1);assert.equal(await k('testShowEnemy('+JSON.stringify(future.id)+')'),false);}
      for(const a of current){
        for(let t=0;t<90;t++){
          await tick(15);
          const actor=(await wave())?.actors.find(x=>x.id===a.id);
          if(!actor?.hp)break;
          assert.ok(await k('testShowEnemy('+JSON.stringify(a.id)+')'),a.id);
          await k('strike('+(t%2)+')');await tick(52);
          if(t===89)throw new Error('No cayó '+a.id);
        }
      }
      for(let budget=0;budget<22;budget++){
       const now=await wave();if(!now||now.stage!==i)break;
       const extra=now.actors.find(a=>a.stage===i&&a.minion&&a.active);
       if(extra&&await k('testShowEnemy('+JSON.stringify(extra.id)+')'))await k('strike(0)');
       await tick(72);
      }
      await tick(140);
      console.log(JSON.stringify({dungeon:key,stage:i+1,enemies:current.length,stats:current.map(a=>a.hp)}));
    }
    await track(source);
    const drops=(await loot()).slice(previousLoot);
    assert.equal(drops.length,expectedDrops);
    assert.ok(drops.every(o=>o.grade===4&&o.dificultad===difficulty&&["armor","back","weapon"].includes(o.n332Kind)));
    assert.equal(new Set(drops.map(o=>o.id)).size,expectedDrops);
    assert.equal(await k('testWaveWins("'+variant+'","'+difficulty+'")'),1);
  }
  await enter('subsoil-0','dungeon-submundo','20','normal');
  assert.equal(await k('testPachaApproach("exit")'),true);assert.equal(await k('travel()'),true);
  await track('subsoil-0');
  assert.equal(await k('testWaveWins("submundo","normal")'),1);
  await call('Page.reload',{ignoreCache:true});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  assert.equal(await k('testWaveWins("submundo","normal")'),1);
  assert.equal(await k('testWaveWins("elite","inferno")'),1);
  assert.equal((await loot()).length,10);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,wonAndReturned:2,classicDrops:10,alliedCombatVerified:true,dropsPersistAfterReload:true,manualLeaveDidNotIncrement:true,lanes:['submundo/Normal','elite/Infierno'],limitations:['fixture coloca al jugador en portales','no valida equipamiento visual ni cruce de facciones','sin APK']})); 
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

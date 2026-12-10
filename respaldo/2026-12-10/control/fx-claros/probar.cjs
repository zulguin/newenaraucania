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


  await call('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:true});
  const k=q=>e('NewenWorldTour.'+q);
  const tick=n=>e(`for(let j=0;j<${n};j++)NewenWorldTour.tick(1/60,j===${n}-1);true`);
  const proofs=[];
  for(const [hero,enemy,label,side] of [['english_f','jefe','inglesa',-2.65],['b_f','jefe','cacu',2.65]]){
    await k('testLegacyProfile(100,0,"",0,0)');
    assert.ok(await k('open("subsoil-4")'));await eventually(()=>e('NewenWorldTour.state().key==="subsoil-4"&&document.getElementById("curtain").hidden'));
    assert.ok(await e(`(async()=>{
      const w=NewenWorldTour,h=document.getElementById('heroChoice');h.value="${hero}";await h.onchange();
      if(!w.state().appearance.skin)document.getElementById('hero-skin').click();
      if(!w.state().appearance.slots.weapon)document.getElementById('hero-weapon').click();
      w.testWardrobeCosmetics({k:"armor",id:"ancestral"});w.testWardrobeCosmetics({k:"back",id:"ancestral"});
      return w.state().appearance.id==="${hero}";
    })()`));
    await tick(3);assert.ok(await k(`testShowEnemy("${enemy}")`));
    // Offset along camera's depth too; keeps weapons and faces visibly separated.
    assert.ok(await k(`testRumboAtaque("${enemy}",${side},${side<0?.45:-.34})`));
    const pose=()=>k(`testCaraACara("${enemy}")`);
    const check=(a)=>{const side=Math.sign(a.foe.x-a.hero.x);assert.ok(Math.abs(a.foe.x-a.hero.x)>.1);assert.equal(a.hero.side,side,JSON.stringify(a));assert.equal(a.foe.side,-side,JSON.stringify(a));};
    let seen,hit; const anim=[],fx=[]; let hitAt=null;
    for(let i=0;i<42;i++){
      if(i===9)assert.ok(await k('strike(1)'));
      await tick(4);
      const a=await pose();check(a);const m=await k('testPesoAtaque?.()');if(m)anim.push(m);if(hitAt===null&&seen&&a.foe.life<seen.foe.life)hitAt=i;
      const [p,f]=await Promise.all([k('testSkillFx()'),k('testEnemyFx()')]);
      fx.push({i,skill:p?.claridad,enemy:f?.claridad,played:p?.played,enemyPlayed:f?.played,events:f?.events?.map(x=>x.stage)});
      if(i<9)seen=a;
      if(a.hero.pose===2&&i>=9)hit=a;
      if(process.env.SHOTS&&enemy==='jefe'){
        const r=await call('Page.captureScreenshot',{format:'jpeg',quality:91,fromSurface:true});
        fs.writeFileSync(path.join(process.env.SHOTS,label+'-'+String(i).padStart(3,'0')+'.jpg'),Buffer.from(r.result.data,'base64'));
      }
    }
    assert.ok(hit&&seen);
    const end=await pose();
    assert.ok(end.foe.life<seen.foe.life,JSON.stringify({seen,end}));
    if(process.env.PATCH==='1'){
      assert.ok(anim.length>6,JSON.stringify({hero,anim}));
      assert.ok(anim.some(x=>x.phase==='apoyo')&&anim.some(x=>x.phase==='recuperación'));
      if(hero==='b_f')assert.ok(anim.every(x=>x.foot===0)&&Math.max(...anim.map(x=>x.dip))>9);
      else assert.ok(Math.max(...anim.map(x=>x.kick))>.54,JSON.stringify(anim));
    }
    if(process.env.CLEAN==='1'){
      assert.ok(fx.some(x=>(x.skill?.min??1)<.85||(x.enemy?.min??1)<.85),JSON.stringify(fx.slice(7,24)));
    }
    proofs.push({hero,enemy,hitAt,damage:seen.foe.life-end.foe.life,fx});
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify(proofs));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

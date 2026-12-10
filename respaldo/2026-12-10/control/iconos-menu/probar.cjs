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
  await call('Emulation.setDeviceMetricsOverride',{width:640,height:360,deviceScaleFactor:1,mobile:true});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));


  const k=q=>e('NewenWorldTour.'+q);
  const folder=process.env.SHOTS;
  const tick=(n=1)=>e('for(let i=0;i<'+n+';i++)NewenWorldTour.tick(1/60,i==='+Number(n-1)+');true');
  const track=id=>eventually(()=>e('NewenWorldTour.state().key==='+JSON.stringify(id)+' && document.querySelector("#curtain").hidden'));
  const shot=async name=>{if(!folder)return;await tick();const a=await call("Page.captureScreenshot",{format:"jpeg",quality:90,fromSurface:true});fs.writeFileSync(path.join(folder,name),Buffer.from(a.result.data,'base64'))};
  const overlap=(a,b)=>a.x<b.r&&a.r>b.x&&a.y<b.b&&a.b>b.y;
  const bounds=async()=>e(`(()=>{
      const rect=k=>{let r=document.querySelector(k).getBoundingClientRect();return {x:r.left,y:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};};
      return {width:innerWidth,height:innerHeight,mini:rect('#mini'),hud:rect('#playerHud'),quest:rect('#objective'),menu:rect('#menu'),ward:rect('#wardrobe'),action:rect('#attack'),p2:rect('#power2'),p3:rect('#power3'),p4:rect('#mountPower'),all:rect('#actions'),joy:rect('#joystick'),boss:document.querySelector('#bossReadout').hidden?null:rect('#bossReadout')};
    })()`);
  const fits=(r,data)=>r.x>=0&&r.y>=0&&r.r<=data.width+.2&&r.b<=data.height+.2;
  assert.equal(await k('open("europe")'),true);await track("europe");
  assert.equal(await k('testRelieveSitio("plaza")'),true);
  await tick(75);
  assert.equal((await k('testPlanos()')).id,'villa');
  const sizes=[[640,360],[812,375],[568,320]];
  for(const [width,height] of sizes){
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await tick(6);
    const b=await bounds();assert.equal(b.width,width);
    assert.ok(!overlap(b.mini,b.menu)&&!overlap(b.mini,b.ward)&&!overlap(b.hud,b.quest));
    assert.ok(!overlap(b.all,b.joy),'Controles y joystick se pisan');
    for(const btn of [b.action,b.p2,b.p3,b.p4]){assert.ok(btn.w>=44&&btn.h>=44);assert.ok(fits(btn,b));}
    assert.ok(fits(b.mini,b));console.log(JSON.stringify({width,height,minTouch:[b.action.w,b.action.h],mini:[b.mini.w,b.mini.h],noOverlap:true}));
    if(width===812)await shot("hud-android.jpg");
  }
  assert.ok(await e('document.querySelector("#maps").hidden'));
  await e('document.querySelector("#mini").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}))');
  assert.equal(await e('document.querySelector("#maps").hidden'),false);
  await e('document.querySelector("#graphicsOptions").open=true; document.querySelector("#newenPlanosOn").click()');
  assert.equal((await k('testPlanos()')).activo,false);
  assert.equal(await e('localStorage.getItem("newen-planos-breves-v1")'),"0");
  await call('Emulation.setDeviceMetricsOverride',{width:812,height:375,deviceScaleFactor:1,mobile:true});
  for(const id of ['menu','wardrobe','newenDailyMaps','practiceMenu','apply','skinSave']){
    assert.equal(await e('document.querySelector("#'+id+' > svg.menuGlyph")?.getAttribute("aria-hidden")'),"true",id);
  }
  assert.equal(await e('document.querySelector("#zoneAudioPanel summary").textContent.trim()'),"Música ambiental");
  await shot('01-mapas.jpg');
  await e('document.querySelector("#menu").click()');
  await e('document.querySelector("#wardrobe").click()');
  await eventually(()=>e('!document.querySelector("#heroPanel").hidden && document.querySelectorAll("#skinMainTabs button").length===6'));
  assert.equal(await e('document.querySelectorAll("#skinMainTabs button svg.menuGlyph").length'),6);
  assert.equal(await e('document.querySelectorAll("#skinFilters button svg.menuGlyph").length'),5);
  await e('document.querySelector("#skinMainTabs [data-page=loot]").click()');
  assert.equal(await e('document.querySelector("#skinMainTabs [data-page=loot]").getAttribute("aria-pressed")'),"true");
  await shot('02-inventario.jpg');
  await e('document.querySelector("#closeHero").click()');

  await call('Page.reload',{ignoreCache:true});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  assert.equal((await k('testPlanos()')).activo,false);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,hudLayouts:3,miniKeyboardOpensRoutes:true,iconsMapAndEquipment:true,ariaLabelsPreserved:true,cameraDefault:true,offPersisted:true,androidNative:false}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome,only]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-prepublicacion-qa-"));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn){for(let i=0;i<200;i++){try{const r=await fn();if(r)return r}catch{}await sleep(200)}throw Error('Timeout')}
(async()=>{
 const root=path.resolve(html);
 const server=http.createServer((req,res)=>{
   const route=new URL(req.url,"http://localhost").pathname;
   const target=route==="/"?"/index.html":route;
   if(!/^\/(index\.html|newen-media\/[a-f0-9]{64}\.(webp|mp3))$/.test(target)||!fs.existsSync(root+target)){res.writeHead(404).end();return;}
   res.writeHead(200,{"Content-Type":target.endsWith(".html")?"text/html; charset=utf-8":target.endsWith(".webp")?"image/webp":"audio/mpeg"});fs.createReadStream(root+target).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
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
  const url='http://127.0.0.1:'+server.address().port+'/';
  const results=[];
  for(const [name,side,width,height,expected] of [["Móvil horizontal","america",896,414,"pueblo"],["PC","europe",1280,720,"colonos_camino"]].filter(x=>!only||x[1]===only)){
   await call("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:name.startsWith("Móvil"),screenWidth:width,screenHeight:height});
   await call("Page.navigate",{url});
   try{ await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour && typeof document.querySelector("#entryPlay")?.onclick==="function"')); }catch(error){console.log(errors,await e('JSON.stringify({state:document.readyState,api:!!window.NewenWorldTour,onclick:typeof document.querySelector("#entryPlay")?.onclick,url:location.href})'));throw error}
   assert.ok(await e(`(()=>{const b=document.querySelector('[data-entry-side="${side}"]');b.click();return b.getAttribute('aria-pressed');})()`)==="true",side+" selector: "+await e('document.querySelector("#newenEntry")?.dataset.side'));
   const c=await e('(()=>{const r=document.querySelector("#entryPlay").getBoundingClientRect();return {x:r.x+r.width*.5,y:r.y+r.height*.5};})()');
   await call("Input.dispatchMouseEvent",{type:"mousePressed",...c,button:"left",clickCount:1});
   await call("Input.dispatchMouseEvent",{type:"mouseReleased",...c,button:"left",clickCount:1});
   await sleep(500);
   await e('document.querySelector("#cineSkip")?.click()');
   await eventually(()=>e('document.querySelector("#newenEntry").hidden && document.querySelector("#curtain").hidden'));
   await e('document.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));');
   const audio=await eventually(()=>e('(()=>{const n=document.querySelector("#zoneMusicTrack").textContent.trim();return n!=="Se activa al entrar" ? n : null;})()'));
   assert.ok(!audio.includes("Se activa")&&!audio.includes("apagada"),audio);
   assert.equal(await e('NewenWorldTour.state().key'),side);
   assert.ok(await e(`(()=>{document.querySelector("#wardrobe").click();document.querySelector('[data-filter="aura"]')?.click();return [...document.querySelectorAll("#skinCards button")].some(x=>x.textContent.includes("Aro de Viento"));})()`));
   await e('document.querySelector("#closeHero").click()');await e('document.querySelector("#menu").click()');
   assert.ok(await e('document.querySelector("#zonePick").getBoundingClientRect().width>0'));
   results.push({name,side,trackLabel:audio,windInventory:true});
   await call('Page.navigate',{url:'about:blank'});await eventually(()=>e('location.href==="about:blank"'));
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(results));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

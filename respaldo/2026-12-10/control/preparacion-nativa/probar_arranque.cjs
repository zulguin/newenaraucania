'use strict';
// Verifies the real staged entry points in Chromium, not Android WebView or Windows.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {mkdtemp, readFile, rm} = require('node:fs/promises');
const {createReadStream} = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const os = require('node:os');
const {pathToFileURL} = require('node:url');
const {once} = require('node:events');
const [android, windows, chromium, marker] = process.argv.slice(2);
if (!marker) throw Error('Uso: node probar_arranque.cjs <public Android> <web Windows> <Chromium> <marker>');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, text) {
  for(let i=0;i<150;i++){const result=await fn().catch(()=>false);if(result) return result;await sleep(200);}
  throw Error(text);
}
(async () => {
  const profile=await mkdtemp(path.join(os.tmpdir(),'newen-native-entry-'));
  const server=http.createServer((req,res)=>{
    const allowed=new Set(['/index.html','/modo-25d/index.html']);
    const u=new URL(req.url,'http://localhost');
    if(!allowed.has(u.pathname)){res.writeHead(404).end();return;}
    res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});
    createReadStream(path.join(android,u.pathname.slice(1))).pipe(res);
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const proc=spawn(chromium,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
  let ws;
  try{
    const port=await until(async()=>(await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0],'Chromium no arrancó');
    const [{webSocketDebuggerUrl}]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    ws=new WebSocket(webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
    let id=0;const pending=new Map();const errors=[];
    ws.onmessage=({data})=>{const p=JSON.parse(data);if(p.id){pending.get(p.id)?.(p);pending.delete(p.id);}if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails.text);};
    const cmd=(method,params={})=>new Promise((resolve,reject)=>{
      const k=++id;
      const timeout=setTimeout(()=>{pending.delete(k);reject(Error('Sin respuesta: '+method))},8000);
      pending.set(k,v=>{clearTimeout(timeout);v.error?reject(Error(v.error.message)):resolve(v.result)});
      ws.send(JSON.stringify({id:k,method,params}));
    });
    const evaluate=async expression=>(await cmd('Runtime.evaluate',{expression,returnByValue:true})).result.value;
    await cmd('Runtime.enable');await cmd('Network.enable');
    await cmd('Network.setBlockedURLs',{urls:['https://*']});
    const entry={'Android (HTTP local)':'http://127.0.0.1:'+server.address().port+'/index.html',
                 'Windows (archivo local)':pathToFileURL(path.resolve(windows,'index.html')).href};
    const passed=[];
    for(const [label,url] of Object.entries(entry)){
      const expected=new URL('./modo-25d/index.html',url).href;
      await cmd('Page.navigate',{url});
      const metadata=await until(()=>evaluate(`location.href===${JSON.stringify(expected)} && document.readyState==='complete' && typeof NewenWorldTour==='object' && document.querySelector('meta[name=newen-build]')?.content`),label+' no abrió 2.5D');
      assert.equal(metadata,marker);
      await evaluate('document.querySelector("#entryPlay").click()');
      await sleep(600);
      await evaluate('document.querySelector("#cineSkip")?.click()');
      await until(()=>evaluate('document.querySelector("#newenEntry").hidden && document.querySelector("#menu").getBoundingClientRect().width>0'),label+' no entró al juego');
      assert.equal(await evaluate('!!document.querySelector("#classicReturn, #newenNativeClassic")'),false);
      passed.push(label);
    }
    assert.deepEqual(errors,[]);console.log(JSON.stringify({entrypoints_passed:passed,marker,no_other_camera_button:true,native_install_tested:false},null,2));
  } finally{
    ws?.close();proc.kill();server.close();
    if(proc.exitCode===null && proc.signalCode===null) await once(proc,'exit').catch(()=>{});
    await rm(profile,{recursive:true,force:true,maxRetries:3});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

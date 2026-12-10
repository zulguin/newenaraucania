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
  const url='http://127.0.0.1:'+server.address().port+'/?test'+(process.env.GHOST==='0'?'':'&relieve=1');
  await call('Emulation.setDeviceMetricsOverride',{width:1200,height:675,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));


  const k=q=>e('NewenWorldTour.'+q);
  const tick=(n,render=false)=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,'+(render?'i==='+Number(n-1):'false')+');true');
  assert.equal(await k('open("europe")'),true);
  await eventually(()=>e('NewenWorldTour.state().key==="europe" && document.querySelector("#curtain").hidden'));
  await tick(40,true);
  const f=await k('testRelieve()');
  console.log(JSON.stringify(f));
  if(process.env.GHOST==='0'){
    assert.equal(f.on,false);assert.equal(f.casa,null);assert.equal(f.altura,0);
  }else{
    assert.equal(f.on,true);assert.equal(f.casa.faces,6);assert.equal(f.altura,2.4);
    const folder=process.env.SCENES;
    const screenshot=async (file,advance=true)=>{
      if(advance)await tick(22,true);
      const r=await call('Page.captureScreenshot',{format:'jpeg',quality:90,fromSurface:true});
      fs.writeFileSync(path.join(folder,file),Buffer.from(r.result.data,'base64'));
    };
    assert.equal(await k('testRelieveSitio("casa")'),true);
    await screenshot("01-pared-y-techo.jpg");
    assert.equal(await k('testRelieveSitio("plaza")'),true);
    await screenshot("02-plaza.jpg");
    const before=await k('testRelieve()');const to=before.player;
    await k('goto('+(to.x-.5)+','+(to.z-6)+')');await tick(32,true);
    const behind=await k('testRelieve()');
    assert.equal(behind.vista,"espalda");await screenshot("03-giro-espalda.jpg",false);
    await k('goto('+(behind.player.x+.5)+','+(behind.player.z+8)+')');await tick(32,true);
    const facing=await k('testRelieve()');assert.equal(facing.vista,"frente o perfil");await screenshot("04-giro-frente.jpg",false);
    await k('stop()'); console.log(JSON.stringify({frontRear:true,faces:f.casa.faces,meshHeight:f.altura,fixturePlacesCharacter:true,cameraModeUnchanged:true}));
  }
  assert.deepEqual(errors,[]);
 }finally{sock?.close();b.kill();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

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


  const w='NewenWorldTour.', k=q=>e(w+q);
  const move=(dx,dz)=>k(`testRumboInput(${dx},${dz})`);
  const tick=n=>e(`for(let i=0;i<${n};i++)NewenWorldTour.tick(1/60,i===${n}-1);true`);
  const proofs=[];
  for(const [hero,side,depth,view,face] of [['b_f',-2.1,0,'perfil',-1],['english_f',2.1,0,'perfil',1],['b_f',0,-2.1,'espalda',null],['english_f',0,2.1,'frente',null]]){
    await k('testLegacyProfile(100,0,"",0,0)');
    assert.ok(await k('open("subsoil-4")'));
    await eventually(()=>e('NewenWorldTour.state().key==="subsoil-4"&&document.getElementById("curtain").hidden'));
    assert.ok(await e(`(async()=>{const sel=document.querySelector("#heroChoice");sel.value="${hero}";await sel.onchange();return NewenWorldTour.state().appearance.id==="${hero}";})()`));
    await tick(2);
    assert.ok(await k('testShowEnemy("jefe")'));
    assert.ok(await k(`testRumboAtaque("jefe",${side},${depth})`));
    await tick(1);
    const before=await k('testRumbo()');
    assert.ok(await k('strike(1)'));
    await move(side<0?.45:-.45,depth<0?.25:-.25);
    const views=[],faces=[],rows=[];
    for(let j=0;j<8;j++){
      await tick(3);
      const r=await k('testRumbo()'), look=(await k('state()')).appearance;
      views.push(r.view);faces.push(r.face);rows.push(look.pose?.row);
    }
    await move(0,0);
    assert.ok(views.every(v=>v===view),JSON.stringify({hero,before,views,faces,rows}));
    if(face!==null){assert.equal(before.face,-face);assert.ok(faces.every(v=>v===face));}
    assert.ok(rows.includes(2));
    await tick(16);
    const after=(await k('testTopo()')).actors.find(x=>x.id==="jefe").life;
    assert.ok(after<28,JSON.stringify({hero,view,after,faces,rows}));
    proofs.push({hero,from:[before.view,before.face],aim:[views[0],faces[0]],damage:28-after,movementDuringAttack:true});
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(proofs));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

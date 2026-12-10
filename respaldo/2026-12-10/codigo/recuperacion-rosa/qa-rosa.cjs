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
  const track=async id=>eventually(()=>e('NewenWorldTour.state().key==="'+id+'" && document.querySelector("#curtain").hidden'));
  const move=async id=>assert.ok(await k('testPachaApproach('+JSON.stringify(id)+')'),id);
  const pick=async id=>await e(`(async()=>{const s=document.querySelector("#heroChoice");s.value="${id}";await s.onchange();return NewenWorldTour.state().appearance.id})()`);
  const tick=async count=>e(`for(let i=0;i<${count};i++) NewenWorldTour.tick(1/60,false);true`);
  await pick('spanish_h');assert.equal(await k('open("europe")'),true);await track('europe');
  assert.equal(await pick('spanish_h'),'spanish_h');
  assert.equal(await k('open("templo-rosa-alba")'),false);
  await move('templo');await k('testLegacyProfile(9,0,"",0,0)');
  assert.equal(await k('travel()'),false);assert.match(await e('document.querySelector("#message").textContent'),/nivel 10/);
  await k('testLegacyProfile(10,0,"",0,0)');assert.equal(await pick('m_h'),'m_h');assert.equal(await k('travel()'),false);
  assert.equal(await pick('spanish_h'),'spanish_h');
  assert.equal(await k('travel()'),true);await track('templo-rosa-alba');
  const rose=()=>k('testRose()');
  assert.equal((await rose()).decor,true);
  assert.equal((await rose()).mode,'ask');
  assert.equal(await k('testRoseImpact("rosa-atrio")'),false);
  await move('rosa-victoria');assert.ok(await k('interact()'));
  assert.equal((await rose()).mode,'fight');
  assert.equal(await k('testRoseImpact("rosa-elias")'),false);
  const ids=['rosa-atrio','rosa-cripta','rosa-vitrales','rosa-coro'];
  const find=async id=>(await rose()).actors.find(x=>x.id===id);
  await move(ids[0]);assert.ok(await k('testShowEnemy("rosa-atrio")'));
  let first=await find(ids[0]);assert.ok(await k('strike(0)')); await tick(58);first=await find(ids[0]);
  assert.ok(first.hp<first.max,'El golpe del jugador no conectó');
  assert.equal(first.asset,'rose_demons');
  for(const [i,id] of ids.entries()){
   await move(id);assert.equal((await rose()).stage,i);
   for(let j=0;(await find(id)).hp>0;j++){assert.ok(j<45);assert.ok(await k('testRoseImpact("'+id+'")'));}
   assert.ok((await k('state()')).events.loot[id+'-arma']);
  }
  assert.equal((await rose()).mode,'intro'); await tick(130);
  assert.equal((await rose()).mode,'fight');await move('rosa-elias');
  for(let j=0;(await rose()).mode==='fight';j++){assert.ok(j<45);assert.ok(await k('testRoseImpact("rosa-elias")'));}
  assert.equal((await rose()).mode,'purify');
  const elias=await find('rosa-elias');assert.equal(elias.hp,Math.ceil(elias.max*.05));
  assert.ok(!(await k('state()')).events.loot['rosa-reconocimiento-real']);
  await tick(125);assert.equal((await rose()).mode,'free');
  const n=Object.keys((await k('state()')).events.loot).filter(x=>x.startsWith('rosa-')).length;
  assert.equal(n,5);
  await move('rosa-salida');assert.ok(await k('travel()'));await track('europe');
  assert.ok(Math.abs((await k('state()')).x-(await k('nodes()')).find(n=>n.id==='templo').x)<2);
  await move('rosa');assert.ok(await k('travel()'));await track('subsoil-4');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,level9Denied:true,otherFactionDenied:true,helpAccepted:true,originalAtlasUsed:true,playerSkillHit:true,bosses:5,purifyAt:elias.hp/elias.max,weapons:4,title:true,exactReturn:true,separateUnderworld:true,androidInstalled:false}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

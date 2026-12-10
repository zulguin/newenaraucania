const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-live-fit-qa-"));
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
  const result=await e(`(async()=>{
   const w=NewenWorldTour, select=document.querySelector("#heroChoice");
   const ids=new Set([...select.options].map(x=>x.value).filter(Boolean));
   const change=async id=>{select.value=id;await select.onchange();return w.state().appearance.id===id};
   const rows=w.testMountFitRows(),tests=[],frames=[];
   const act=(s,id)=>w.testWardrobeCosmetics({k:s,id});
   const step=(t)=>{for(let j=0;j<t;j++)w.tick(1/30,false)};
   const spot=w.nodes().find(n=>n.kind==="village")?.id;
   for(const [i,row] of rows.entries()){
    const id=ids.has(row.hero)?row.hero:row.id==="c"?"c_h":i%2===0?"m_h":"spanish_h";
    const e=msg=>{throw Error(row.id+" ("+row.name+"): "+msg)};
    if(!await change(id))e("personaje no cargó");
    if(!w.testPlace(spot))e("entrada no encontrada");
    act("armor","ancestral");act("back",i%3===0?"ancestral":i%3===1?"cape":"none");if(i%3===2)act("aura","ember");
    if(!await w.testMountFitSelect(row.id))e("selección");step(15);
    if(!w.mount())e("no empieza a montar");
    step(52);const initial=w.state();
    if(!initial.mounted||!w.testMountFitRelease().rider)e("no se ve el jinete");
    if(!w.testSaddle().riderSprite?.every(Number.isFinite))e("escala no válida");
    w.goto(initial.x+7,initial.z);step(15);const right=w.state();
    w.stop();w.goto(right.x-7,right.z);step(17);const left=w.state();w.stop();step(8);
    if(right.turnHeading===left.turnHeading)e("no giró al invertir dirección");
    const moves=[];
    for(const slot of [0,1,2]){
      if(!w.strike(slot))e("no activa habilidad "+slot);
      step(55);
      const cast=w.combatSkill();
      if(cast.slot!==slot||cast.mounted!==true||cast.phase!=="recuperación")e("no completa habilidad "+slot);
      moves.push(cast.id);
    }
    if(!w.mountPower())e("no activa el poder propio");
    step(58);const launch=w.state().mountCueEvents;
    if(!launch.some(ev=>ev.phase==="impacto"&&[ev.x,ev.y,ev.z].every(Number.isFinite)))e("sin impacto válido del poder propio");
    if(["cadejo","cipactli","c","n267RoyalHorse"].includes(row.id))frames.push({id:row.id,mounted:true,frame:w.testMountFitCapture()});
    if(!w.mount())e("no empieza a desmontar");
    step(52);if(w.state().mounted)e("no regresa a pie");
    if(["cadejo","cipactli","c","n267RoyalHorse"].includes(row.id))frames.push({id:row.id,mounted:false,frame:w.testMountFitCapture()});
    act("aura","off");
    tests.push({id:row.id,hero:id,name:row.name,turn:[right.turnHeading,left.turnHeading],moves,mountImpact:true,dismounted:true,fixtureReward:row.reward});
   }
   return {tests,frames};
  })().catch(err=>({error:err.stack}))`);
  assert.ok(result&&!result.error,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  for(const f of result.frames)fs.writeFileSync(path.join(__dirname,f.id+"-"+(f.mounted?"montado":"pie")+".jpg"),Buffer.from(f.frame.split(",")[1],"base64"));
  fs.writeFileSync(path.join(__dirname,"resultado.json"),JSON.stringify(result.tests,null,2));
  console.log(JSON.stringify({tested:result.tests.length,actions:result.tests.length*3,mountPowers:result.tests.length,shots:result.frames.length}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

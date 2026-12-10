const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-fit-qa-"));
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
   const w=NewenWorldTour, btn=s=>document.querySelector("#hero-"+s), select=document.querySelector("#heroChoice");
   const roster=[...select.options].map(x=>x.value).filter(Boolean);
   const out=[];const el=(s,i)=>w.testWardrobeCosmetics({k:s,id:i});
   function check(x,msg){if(!x)throw Error(msg)}
   function frame(m,f,r,t=.1){const p=w.testWardrobeFrame(m,f,r,true,t);check(p?.opaque>100,"sprite vacío");return p}
   for(const id of roster){
    select.value=id;await select.onchange();
    check(w.state().appearance.id===id,id+" no cargó");
    const arr=[];
    for(const mounted of [false,true])for(const side of [-1,1]){
     if(btn("skin").getAttribute("aria-pressed")!=="true")btn("skin").click();
     el("armor","base");el("back","none");const clear=frame(mounted,side,0);
     el("back","ancestral");const wings=frame(mounted,side,0);
     check(clear.hash!==wings.hash&&wings.effective.back,id+" alas no visibles");
     check(wings.left+wings.right<12,id+" alas cortadas");
     btn("back").click();const removed=frame(mounted,side,0);
     check(!removed.effective.back&&removed.hash===clear.hash,id+" alas no se quitaron con skin");
     el("back","cape");const cape=frame(mounted,side,0);
     check(cape.hash!==clear.hash&&cape.hash!==wings.hash,id+" capa no distinguible");
     el("aura","ember");const halo=frame(mounted,side,0);
     const animated=frame(mounted,side,0,.6);
     check(halo.hash!==clear.hash&&halo.hash!==cape.hash&&halo.hash!==animated.hash,id+" aro lava no visible/animado en modo ligero");
     check(halo.left+halo.right<12,id+" aro cortado");
     el("aura","off");el("back","none");
     el("armor","ancestral");const armor=frame(mounted,side,0);
     check(armor.hash!==clear.hash&&armor.effective.armor,id+" armadura no cambia");
     btn("armor").click();check(!frame(mounted,side,0).effective.armor,id+" armadura no se quitó");
     const grip=frame(mounted,side,2);
     btn("weapon").click();const noWeapon=frame(mounted,side,2);btn("weapon").click();
     check(grip.hash!==noWeapon.hash,id+" arma no cambia "+JSON.stringify({mounted,side,grip,noWeapon,slots:w.state().appearance.slots}));
     arr.push([mounted,side,wings.opaque,cape.opaque,halo.opaque]);
    }
    out.push({id,states:arr.length});
   }
   const mounts=[];
   for(const id of ["m_h","spanish_h"]){
    select.value=id;await select.onchange();
    check(await w.selectMount("cadejo"),id+" montura no seleccionable");
    el("back","ancestral");check(w.mount(),id+" no montó");
    for(let j=0;j<110;j++)w.tick(1/60);
    check(w.state().mounted&&w.testSaddle().riderSprite?.every(Number.isFinite),id+" montura sin jinete");
    check(w.mount(),id+" no desmontó");
    for(let j=0;j<110;j++)w.tick(1/60);
    check(!w.state().mounted,id+" no volvió a pie");mounts.push(id);
   }
   return {characters:out.length,poseDirections:out.reduce((n,r)=>n+r.states,0),nativeMountCycle:mounts,details:out}
  })().catch(err=>({error:err.stack}))`);
  assert.ok(result&&!result.error,JSON.stringify(result));
  assert.equal(result.characters,22);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

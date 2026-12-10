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
  await call('Emulation.setDeviceMetricsOverride',{width:900,height:506,deviceScaleFactor:1,mobile:true});
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));


  const w='NewenWorldTour.', k=q=>e(w+q), st=()=>k('state()'), tick=n=>e('for(let i=0;i<'+n+';i++) NewenWorldTour.tick(1/60,false);true');
  const step=async (id)=>{assert.ok(await k('testPlace('+JSON.stringify(id)+')'),id);await tick(8);await k('interact()');await tick(12);};
  const route=async(id)=>assert.ok(await e(`(()=>{let p=document.querySelector('#chainPick');if(![...p.options].some(o=>o.value===${JSON.stringify(id)}))return [...p.options].map(o=>o.value).join(',');p.value=${JSON.stringify(id)};document.querySelector('#apply').click();return p.value;})()`).then(x=>{assert.equal(x,id);return eventually(()=>e('document.querySelector("#curtain").hidden'))}));
  const foe=id=>e('NewenWorldTour.state().bestiary.find(e=>e.id==='+JSON.stringify('best-'+id)+')');
  const kill=async id=>{
   for(let turn=0;turn<36;turn++){
    await tick(15);
    if(!await k('testShowEnemy('+JSON.stringify('best-'+id)+')')) throw Error('No se habilitó '+id);
    await k('strike('+(turn%2)+')');await tick(76);
    let f=await foe(id); if(f?.hp===0||f?.enabled===false)return true;
   }
   throw Error('No cayó '+id);
  };


  const place=id=>k("testPlace("+JSON.stringify(id)+")");
  const tap=id=>e("document.getElementById("+JSON.stringify(id)+").click()");
  const mark=id=>k("testMarca("+JSON.stringify(id)+")");
  const waitMap=id=>eventually(()=>e(`NewenWorldTour.state().key==="${id}"&&document.getElementById("curtain").hidden`));
  await k('open("marcha")');await waitMap("marcha");
  assert.ok(await e(`(async()=>{const x=document.querySelector("#heroChoice");x.value="english_f";await x.onchange();return NewenWorldTour.state().look.id==="english_f";})()`));
  await k('testLegacyProfile(90,0,"",0,0)');
  assert.ok(await place('aljibe'));await tap('travel');await waitMap("marcha-aljibe");
  assert.equal(await k('testMarcaStress()'),true);
  const pos=()=>k('testMarcaColocacion()');
  const dis=s=>Math.hypot(s[0].x-s[1].x,s[0].z-s[1].z);
  const initial=await pos();assert.equal(initial.length,2);
  const frames=process.env.SHOTS;
  let largest=dis(initial), flanks=0, signal=false, rings=false;
  for(let j=0;j<58;j++){
    await e('for(let n=0;n<4;n++)NewenWorldTour.tick(1/60,n===3);true');
    const p=await pos();
    largest=Math.max(largest,dis(p));flanks=Math.max(flanks,...p.map(a=>a.flanks));
    signal ||= p.some(a=>a.warning&&a.danger===.31);rings ||=p.every(a=>a.ring);
    if(frames){
      const q=await call('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true});
      fs.writeFileSync(path.join(frames,String(j).padStart(4,'0')+'.jpg'),Buffer.from(q.result.data,'base64'));
    }
  }
  assert.ok(rings,'Los dos tipos no llevaban marcas visibles');
  assert.ok(signal,'No se vio el área resaltada de ataque');
  assert.ok(flanks>0,'El guardia no se apartó');
  assert.ok(largest-dis(initial)>.7,'No hubo separación suficiente');
  const identities=[];
  for(const [loc,name,attack,shape] of [
    ['aljibe','Custodio de la Cisterna','Brote de la cisterna','disc'],
    ['ciudadela','Vigía del Cierzo','Filo de viento','lane']
  ]){
    await k('open("marcha")');await waitMap("marcha");
    assert.ok(await place(loc));await tap('travel');await waitMap("marcha-"+loc);
    assert.ok(await k('testMarcaStress("guardia")'));
    let seen=null;
    for(let i=0;i<20;i++){
      await e('for(let n=0;n<5;n++)NewenWorldTour.tick(1/60,n===4);true');
      const guard=(await pos()).find(x=>x.role==="guardia");
      if(guard?.caption===attack){
        seen=guard;
        if(frames){
          const q=await call('Page.captureScreenshot',{format:'jpeg',quality:91,fromSurface:true});
          fs.writeFileSync(path.join(frames,loc+'-escolta.jpg'),Buffer.from(q.result.data,'base64'));
        }
        break;
      }
    }
    assert.ok(seen,attack);
    assert.equal(seen.label,name);assert.equal(seen.warning,shape);assert.equal(seen.manto,true);
    identities.push({loc,guard:name,attack,shape,ring:seen.ring});
  }
  console.log(JSON.stringify({identities}));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,initial:dis(initial),largest,flanks,signal,rings}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

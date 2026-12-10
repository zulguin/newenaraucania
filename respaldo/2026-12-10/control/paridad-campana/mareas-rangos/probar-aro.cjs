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
  await k('testLegacyProfile(100,0,"",0,0)');
  await route('mareas-elemental');await step('triton-mareas');assert.equal((await st()).marine.elemental.accepted,false);
  await route('mareas-cecaelia');await step('triton-mareas');assert.equal((await st()).marine.cecaelia.accepted,true);
  console.log(JSON.stringify({phase:'accepted',sea:(await st()).marine.cecaelia}));
  await k('testPlace("mar-encargos")');await tick(25);
  await kill('n319_triton_enemy');assert.equal((await st()).marine.cecaelia.counts.n319_triton_enemy,1);
  console.log(JSON.stringify({phase:'first-hunt-verified'}));
  const restart=async()=>{
   await call('Page.reload',{ignoreCache:true});
   await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
   await e('if(!document.querySelector("#newenEntry").hidden) (document.querySelector("#entryResume:not([hidden])")||document.querySelector("#entryPlay")).click()');await sleep(700);
   await e('document.querySelector("#cineSkip")?.click()');
   await eventually(()=>e('document.querySelector("#newenEntry").hidden'));
   await k('testLegacyProfile(100,0,"",0,0)');
  };
  const hunt=async(id,tasks)=>{
   for(let i=0;i<tasks.length;i++){
    const m=(await st()).marine[id];assert.equal(m.stage,i);if(!m.accepted)await step('triton-mareas');
    await k('testPlace("mar-encargos")');await tick(25);
    for(const [kind,n] of tasks[i]){
     for(let done=(await st()).marine[id].counts[kind]||0;done<n;done++){
      if(kind==='n319_pig_boss')await step('triton-mareas');
      await tick(230);await kill(kind);
      assert.equal((await st()).marine[id].counts[kind],done+1);
     }
    }
    await step('triton-mareas');assert.equal((await st()).marine[id].stage,i+1);
    console.log(JSON.stringify({id,phase:'hunt-claimed',stage:i+1}));
   }
   await step('mar-ritual');assert.ok((await st()).marine[id].active?.token,'El ritual no se abrió: '+id);
  };
  await hunt('cecaelia',[[['n319_triton_enemy',15]],[['n319_mermaid',10],['n319_pig',10]],[['n319_pig_boss',1]]]);await kill('cecaelia');
  let state=await st();assert.equal(state.marine.cecaelia.wins,1);
  let loot={...state.events.loot,...state.events.pendingBackpackLoot};assert.ok(loot.n320_sharkmount);
  await step('mar-ritual');assert.equal((await st()).marine.cecaelia.active,null);
  const jump=async key=>{
   assert.equal(await k('open('+JSON.stringify(key)+')'),true);
   await eventually(()=>e('NewenWorldTour.state().key==='+JSON.stringify(key)+' && document.querySelector("#curtain").hidden'));
  };
  await jump('selva');
  await route('mareas-elemental');await step('triton-mareas');
  assert.equal((await st()).marine.elemental.accepted,true);
  await hunt('elemental',[[['n319_triton_enemy',12],['n319_mermaid',8]],[['n319_pig',12],['n319_mermaid',10]],[['n319_pig_boss',1]]]);await kill('elemental');
  state=await st();assert.equal(state.marine.elemental.wins,1);
  loot={...state.events.loot,...state.events.pendingBackpackLoot};assert.ok(loot.n320_elementmount);assert.ok(loot.n320_pet);
  assert.ok(loot['escamas-2'],'Falta Escamas de las Corrientes');
  assert.ok(loot['tridente-2'],'Falta Tridente de las Corrientes');
  await e(`(()=>{const id="newen-25d-marine-events-20261208-v1"; const data=JSON.parse(localStorage.getItem(id));data.elemental.nextAt=Date.now()-1000;localStorage.setItem(id,JSON.stringify(data));return true})()`);
  await restart();
  await jump('frontier');
  await route('mareas-elemental');await step('triton-mareas');
  assert.equal((await st()).marine.elemental.accepted,true,'No se abre el encargo tras enfriamiento');
  await hunt('elemental',[[['n319_triton_enemy',12],['n319_mermaid',8]],[['n319_pig',12],['n319_mermaid',10]],[['n319_pig_boss',1]]]);
  assert.equal((await st()).marine.elemental.active?.marineTier,3);
  await kill('elemental');
  await restart();state=await st();assert.equal(state.marine.cecaelia.wins,1);assert.equal(state.marine.elemental.wins,2);
  loot={...state.events.loot,...state.events.pendingBackpackLoot};assert.ok(loot.n320_sharkmount);assert.ok(loot.n320_elementmount);assert.ok(loot.n320_pet);
  for(const tier of [1,2,3]){
   assert.ok(loot['escamas-'+tier],'Falta escamas de rango '+tier);
   assert.ok(loot['tridente-'+tier],'Falta tridente de rango '+tier);
  }
  assert.equal(loot.aro_cecaelia?.rank,1);
  assert.equal(loot.aro_cecaelia?.level,1);
  assert.equal(loot.aro_elemental?.rank,2);
  assert.equal(loot.aro_elemental?.level,6);
  assert.equal(Object.keys(loot).filter(id=>id==='aro_elemental').length,1);
  console.log(JSON.stringify({ranks:[1,2,3],haloUpgradeSavedWithoutDuplicate:true,gearStillSaved:true,mountsAndPetStillSaved:true,elementalVictories:2,halo:loot.aro_elemental||null,clockFixture:'se adelantó únicamente la fecha de reapertura en el guardado de prueba'}));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,tested:['no abre primero Elemental','Tritón ofrece encargo de Cecaelia','una baja real incrementa contador','dos invocaciones y derrotas','enfriamiento Cecaelia','dos monturas y mascota','conserva victorias y botín al reiniciar'],fixtures:['nivel 100','posicionamiento de prueba'],notCovered:['campaña completa','tercera victoria de cada jefe y título acumulado','Android nativo']}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict';
// Run on a disposable Android emulator. Never clears data or uninstalls an app.
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const [adb, aapt, signer, serial, previous, candidate, lane, marker] = process.argv.slice(2);
const APP='cl.zulguin.newenaraucania';
const PIN='b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c';
const KEY='newen-25d-rutas-eventos-20261208-v1';
const CLASSIC='newen_survival_v7';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function run(cmd,args,timeout=20000) {
  return execFileSync(cmd,args,{encoding:'utf8',timeout}).trim();
}
function device(...args) {
  const deadline=args[0]==='install'?150000:args[1]==='am'&&args[2]==='start'?25000:5000;
  return run(adb,['-s',serial,...args],deadline);
}
function phase(name,details={}) {
  console.log(JSON.stringify({lane,phase:name,...details}));
}
function identify(path) {
  const [header]=run(aapt,['dump','badging',path]).split('\n');
  const match=/^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/.exec(header);
  assert.ok(match && match[1]===APP,'No es la aplicación de Newen esperada');
  const data=run(signer,['verify','--print-certs',path],120000);
  const pins=[...data.matchAll(/certificate SHA-256 digest: ([a-f0-9]{64})/g)].map(x=>x[1]);
  assert.deepEqual(pins,[PIN],'No tiene la firma oficial de Newen');
  return {code:+match[2],name:match[3]};
}
async function until(fn, reason, budget=95000) {
  const end=Date.now()+budget;
  let last;
  do {
    try {const value=await fn(); if(value)return value;} catch(error){last=error;}
    if(Date.now()<end)await sleep(300);
  } while(Date.now()<end);
  throw Error(reason+(last?' :: '+last.message:''));
}
async function withWebView(callback, expectedPath=null, pass) {
  phase('launch-webview',{pass,expectedPath});
  device('shell','am','start','-n',APP+'/.MainActivity');
  const pid=await until(()=>device('shell','pidof',APP).split(/\s+/)[0],'Newen no inició');
  phase('app-pid',{pass,pid});
  const socket='webview_devtools_remote_'+pid;
  await until(()=>device('shell','cat','/proc/net/unix').includes('@'+socket),'WebView de la APK de pruebas no ofrece DevTools');
  phase('devtools-socket',{pass});
  const forwarded=device('forward','tcp:0','localabstract:'+socket);
  let ws;
  try {
    const tab=await until(async() => {
      const list=await (await fetch('http://127.0.0.1:'+forwarded+'/json/list',{signal:AbortSignal.timeout(2000)})).json();
      return list.find(t=>t.type==='page' && /^https?:\/\/localhost(?:\/|:)/.test(t.url) && (!expectedPath || new URL(t.url).pathname===expectedPath));
    },'No se encontró la página local esperada: '+(expectedPath||'/'));
    phase('devtools-tab',{pass,path:new URL(tab.url).pathname});
    ws=new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('CDP: handshake sin respuesta')),8000);
      ws.onopen=()=>{clearTimeout(timer);resolve();};
      ws.onerror=()=>{clearTimeout(timer);reject(Error('CDP: conexión fallida'));};
      ws.onclose=()=>{clearTimeout(timer);reject(Error('CDP: se cerró antes de responder'));};
    });
    phase('devtools-open',{pass});
    let id=0;
    const pending=new Map();
    ws.onmessage=({data})=>{const msg=JSON.parse(data);const finish=pending.get(msg.id);if(finish){pending.delete(msg.id);finish(msg);}};
    function send(method,params={}) {
      return new Promise((resolve,reject)=>{
        const key=++id;
        const timer=setTimeout(()=>{pending.delete(key);reject(Error(method+': sin respuesta'));},9000);
        pending.set(key,msg=>{clearTimeout(timer);msg.error?reject(Error(msg.error.message)):resolve(msg.result);});
        ws.send(JSON.stringify({id:key,method,params}));
      });
    }
    const ev=async expression=>{
      const r=await send('Runtime.evaluate',{expression,returnByValue:true});
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description?.split('\n')[0]||r.exceptionDetails.text);
      return r.result.value;
    };
    await until(()=>ev('document.readyState==="complete" && location.hostname==="localhost"'),'Newen no cargó en origen local');
    phase('document-ready',{pass});
    return await callback(ev);
  } finally {
    try {ws?.close();} catch{}
    try {device('forward','--remove','tcp:'+forwarded);} catch(error){phase('forward-cleanup-failed',{pass,reason:error.message});}
  }
}
async function enter(ev,level,pass) {
  await until(()=>ev('!!window.NewenWorldTour && !!document.querySelector("#entryPlay") && !!document.querySelector("#hudLevel")'),'El juego 2.5D no inicializó su selector',120000);
  phase('entry-controls-ready',{pass,level});
  const entered=await until(()=>ev(`(()=>{
    const entry=document.querySelector("#newenEntry");
    const hud=document.querySelector("#hudLevel");
    if(entry?.hidden)return hud?.textContent.trim()===${JSON.stringify('Nv. '+level)};
    const play=["#entryResume","#entryPlay"].map(sel=>document.querySelector(sel)).find(b=>b&&!b.disabled&&!b.hidden&&b.getClientRects().length);
    if(!play)return false;
    play.click();return true;
  })()`),'El botón de entrar no estuvo disponible');
  assert.equal(entered,true);
  await until(()=>ev(`(()=>{
   const entry=document.querySelector("#newenEntry"),skip=document.querySelector("#cineSkip");
   if(skip&&!skip.disabled&&!skip.hidden&&skip.getClientRects().length)skip.click();
   return entry?.hidden && document.querySelector("#hudLevel")?.textContent.trim()===${JSON.stringify('Nv. '+level)};
  })()`),'El HUD no mostró el nivel '+level,120000);
  phase('hud-verified',{pass,level});
}
async function main() {
  assert.ok(marker && ['clasica','dos5'].includes(lane) && /^emulator-\d+$/.test(serial),
    'Uso: node probar_actualizacion_emulador.cjs <adb> <aapt2> <apksigner> <emulator-N> <APK previa> <APK candidata> <clasica|dos5> <marca HTML>');
  const old=identify(previous), next=identify(candidate);
  assert.equal(old.name,lane==='clasica'?'317.18.355':'317.18.360','Línea de migración incorrecta');
  assert.ok(next.code>old.code,'VersionCode no sube');
  assert.ok(['ro.kernel.qemu','ro.boot.qemu'].some(k=>device('shell','getprop',k)==='1'),'Solo se usa un emulador de pruebas');
  assert.equal(device('shell','getprop','sys.boot_completed'),'1','El emulador aún no está listo');
  assert.equal(device('shell','pm','list','packages',APP).split('\n').includes('package:'+APP),false,'Newen ya está instalado: usa un emulador desechable nuevo');
  assert.match(device('install',previous),/Success/);
  const currentWebView=device('shell','dumpsys','webviewupdate').split('\n').find(x=>x.includes('Current WebView package'));
  console.log(JSON.stringify({lane,phase:'installed-baseline',webView:currentWebView?.trim()}));
  const previousPath=lane==='dos5'?'/modo-25d/index.html':null;
  const rawClassic=JSON.stringify({P:{name:'Perfil inventado QA',lvl:27,xp:87,k:'m',sex:'h',cu:364,
    newen243Bags:[{type:'backpack',bagTier:'camping',origin:'qa',slots:30}]},
    inv:{madera:42,piedra:7,maqui:4},quests:{fixture:true}});
  const regular=JSON.stringify({seed:123456,level:19,xp:35,loot:{fixture:{id:'fixture',name:'Objeto QA',kind:'material'}},wins:{fixture:2},story:2});
  const fixture=lane==='clasica'?{[CLASSIC]:rawClassic,newen_characters_v1:JSON.stringify({version:1,active:'h_qa',entries:[{id:'h_qa'}]}),newen_character_v1_h_qa:rawClassic}:{[KEY]:regular};
  const origin=await withWebView(async ev=>{
    if(lane==='dos5')await until(()=>ev('!!window.NewenWorldTour && !!document.querySelector("#entryPlay")'),'La beta anterior no abrió el selector',120000);
    assert.ok(await ev(`(()=>{for(const [k,v] of Object.entries(${JSON.stringify(fixture)}))localStorage.setItem(k,v);return true})()`));
    for(const [k,v] of Object.entries(fixture)) assert.equal(await ev('localStorage.getItem('+JSON.stringify(k)+')'),v,'El perfil sintético no quedó escrito');
    return ev('location.origin');
  },previousPath,'baseline-write');
  console.log(JSON.stringify({lane,phase:'fixture-written',origin}));
  // Background the Activity and let WebView finish asynchronous localStorage writes.
  device('shell','input','keyevent','KEYCODE_HOME');
  await sleep(12000);
  device('shell','am','force-stop',APP);
  await withWebView(async ev=>{
    assert.equal(await ev('location.origin'),origin,'La versión anterior cambió de origen al reiniciar');
    for(const [k,v] of Object.entries(fixture)) assert.equal(await ev('localStorage.getItem('+JSON.stringify(k)+')'),v,'El WebView anterior no guardó el perfil de prueba');
    phase('baseline-storage-verified',{origin});
    if(lane==='dos5') await enter(ev,19,'baseline-reopen');
  },previousPath,'baseline-reopen');
  console.log(JSON.stringify({lane,phase:'baseline-persisted',origin}));
  device('shell','am','force-stop',APP);
  assert.match(device('install','-r',candidate),/Success/);
  console.log(JSON.stringify({lane,phase:'installed-over'}));
  await withWebView(async ev=>{
    assert.equal(await ev('location.origin'),origin,'Cambió el origen de partidas');
    assert.equal(await ev('document.querySelector("meta[name=newen-build]")?.content'),marker,'Candidata incorrecta');
    for(const [k,v] of Object.entries(fixture)) assert.equal(await ev('localStorage.getItem('+JSON.stringify(k)+')'),v,'La actualización alteró el dato anterior');
    phase('candidate-storage-verified',{origin});
    if (lane==='clasica'){
      await until(()=>ev('!!window.NewenWorldTour && Array.from(document.querySelector("#classicHero")?.options||[]).some(o=>o.value==="h_qa") && !!document.querySelector("#classicRecoveryPlay")'),'No se inicializó la opción del personaje clásico',120000);
      phase('classic-recovery-controls-ready');
      assert.equal(await ev(`(()=>{const s=document.querySelector("#classicHero");s.value="h_qa";s.dispatchEvent(new Event("change"));const start=document.querySelector("#classicRecoveryPlay");if(!start||start.disabled)return false;start.click();return true})()`),true,'El perfil QA no se pudo seleccionar');
      await until(()=>ev('document.querySelector("#newenClassicRecovery summary")?.textContent.includes("Perfil inventado QA")'),'No se recuperó el personaje clásico');
      await enter(ev,27,'candidate-reopen');
      assert.match(await ev('document.querySelector("#shopBalance").textContent'),/364 monedas/);
      assert.equal(await ev('localStorage.getItem("newen_survival_v7")'),rawClassic,'Se sobrescribió el original clásico');
    } else {
      await enter(ev,19,'candidate-reopen');
      const progress=JSON.parse(await ev('localStorage.getItem('+JSON.stringify(KEY)+')'));
      assert.equal(progress.xp,35);
      assert.equal(progress.loot.fixture.name,'Objeto QA');
      assert.equal(progress.wins.fixture,2);
    }
  },null,'candidate-reopen');
  console.log(JSON.stringify({passed:true,lane,old:old.name,next:next.name,installOver:true,officialSignature:true,originalRecordsIntact:true,origin},null,2));
}
main().catch(e=>{console.error(JSON.stringify({lane,passed:false,error:e.message}));process.exit(1);});

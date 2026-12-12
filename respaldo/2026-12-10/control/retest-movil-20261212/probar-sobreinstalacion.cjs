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
function device(...args) {return run(adb,['-s',serial,...args],180000);}
function identify(path) {
  const [header]=run(aapt,['dump','badging',path]).split('\n');
  const match=/^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/.exec(header);
  assert.ok(match && match[1]===APP,'No es la aplicación de Newen esperada');
  const data=run(signer,['verify','--print-certs',path],120000);
  const pins=[...data.matchAll(/certificate SHA-256 digest: ([a-f0-9]{64})/g)].map(x=>x[1]);
  assert.deepEqual(pins,[PIN],'No tiene la firma oficial de Newen');
  return {code:+match[2],name:match[3]};
}
async function until(fn, reason) {
  for(let i=0;i<220;i++){let value;try{value=await fn();} catch{} if(value)return value;await sleep(300);}
  throw Error(reason);
}
async function withWebView(callback, expectedPath=null) {
  device('shell','am','start','-W','-n',APP+'/.MainActivity');
  const pid=await until(()=>device('shell','pidof',APP).split(/\s+/)[0],'Newen no inició');
  const socket='webview_devtools_remote_'+pid;
  await until(()=>device('shell','cat','/proc/net/unix').includes('@'+socket),'WebView de la APK de pruebas no ofrece DevTools');
  const forwarded=device('forward','tcp:0','localabstract:'+socket);
  let ws;
  try {
    const tab=await until(async() => {
      const list=await (await fetch('http://127.0.0.1:'+forwarded+'/json/list',{signal:AbortSignal.timeout(2000)})).json();
      return list.find(t=>t.type==='page' && /^https?:\/\/localhost(?:\/|:)/.test(t.url) && (!expectedPath || new URL(t.url).pathname===expectedPath));
    },'No se encontró la página local esperada: '+(expectedPath||'/'));
    ws=new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
    let id=0;
    const pending=new Map();
    ws.onmessage=({data})=>{const msg=JSON.parse(data);const finish=pending.get(msg.id);if(finish){pending.delete(msg.id);finish(msg);}};
    function send(method,params={}) {
      return new Promise((resolve,reject)=>{
        const key=++id;
        const timer=setTimeout(()=>{pending.delete(key);reject(Error(method+': sin respuesta'));},20000);
        pending.set(key,msg=>{clearTimeout(timer);msg.error?reject(Error(msg.error.message)):resolve(msg.result);});
        ws.send(JSON.stringify({id:key,method,params}));
      });
    }
    const ev=async expression=>{
      const r=await send('Runtime.evaluate',{expression,returnByValue:true});
      if(r.exceptionDetails) throw Error(r.exceptionDetails.text);
      return r.result.value;
    };
    await until(()=>ev('document.readyState==="complete" && location.hostname==="localhost"'),'Newen no cargó en origen local');
    return await callback(ev);
  } finally {
    ws?.close();
    device('forward','--remove','tcp:'+forwarded);
  }
}
async function enter(ev,level) {
  await until(()=>ev('!!window.NewenWorldTour && !!document.querySelector("#entryPlay:not([disabled])")'),'Controles del selector no listos');
  await ev('document.querySelector("#entryPlay").click()');
  await until(()=>ev('(()=>{const b=document.querySelector("#cineSkip");if(b?.getClientRects().length)b.click();return document.querySelector("#newenEntry")?.hidden && document.querySelector("#hudLevel")?.textContent.trim()=== '+JSON.stringify('Nv. '+level)+'})()'),'El HUD no mostró el nivel '+level);
}
async function main() {
  assert.ok(marker && ['clasica','dos5'].includes(lane) && /^emulator-\d+$/.test(serial),
    'Uso: node probar_actualizacion_emulador.cjs <adb> <aapt2> <apksigner> <emulator-N> <APK previa> <APK candidata> <clasica|dos5> <marca HTML>');
  const old=identify(previous), next=identify(candidate);
  assert.equal(old.name,lane==='clasica'?'317.18.355':'317.18.373','Línea de migración incorrecta');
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
  const fixture=lane==='clasica'?{[CLASSIC]:rawClassic,newen_characters_v1:JSON.stringify({version:1,active:'qa',entries:[{id:'qa'}]}),newen_character_v1_qa:rawClassic}:{[KEY]:regular};
  const origin=await withWebView(async ev=>{
    if(lane==='dos5') await until(()=>ev('!!document.querySelector("#entryPlay")'),'La beta anterior no abrió el selector');
    assert.ok(await ev(`(()=>{for(const [k,v] of Object.entries(${JSON.stringify(fixture)}))localStorage.setItem(k,v);return true})()`));
    for(const [k,v] of Object.entries(fixture)) assert.equal(await ev('localStorage.getItem('+JSON.stringify(k)+')'),v,'El perfil sintético no quedó escrito');
    return ev('location.origin');
  },previousPath);
  console.log(JSON.stringify({lane,phase:'fixture-written',origin}));
  // Background the Activity and let WebView finish asynchronous localStorage writes.
  device('shell','input','keyevent','KEYCODE_HOME');
  await sleep(12000);
  device('shell','am','force-stop',APP);
  await withWebView(async ev=>{
    assert.equal(await ev('location.origin'),origin,'La versión anterior cambió de origen al reiniciar');
    for(const [k,v] of Object.entries(fixture)) assert.equal(await ev('localStorage.getItem('+JSON.stringify(k)+')'),v,'El WebView anterior no guardó el perfil de prueba');
    if(lane==='dos5') await enter(ev,19);
  },previousPath);
  console.log(JSON.stringify({lane,phase:'baseline-persisted',origin}));
  device('shell','am','force-stop',APP);
  assert.match(device('install','-r',candidate),/Success/);
  console.log(JSON.stringify({lane,phase:'installed-over'}));
  await withWebView(async ev=>{
    assert.equal(await ev('location.origin'),origin,'Cambió el origen de partidas');
    await until(()=>ev('document.querySelector("meta[name=newen-build]")?.content === '+JSON.stringify(marker)), 'No abrió el documento 2.5D con la marca esperada');
    console.log(JSON.stringify({phase:'candidate-game-ready',path:await ev('location.pathname'),marker}));
    for(const [k,v] of Object.entries(fixture)) assert.equal(await ev('localStorage.getItem('+JSON.stringify(k)+')'),v,'La actualización alteró el dato anterior');
    if (lane==='clasica'){
      assert.equal(await ev(`(()=>{const s=document.querySelector("#classicHero");const o=[...s.options].find(x=>x.value==="qa");if(!o)return false;s.value=o.value;s.dispatchEvent(new Event("change"));document.querySelector("#classicRecoveryPlay").click();return true})()`),true);
      await until(()=>ev('document.querySelector("#newenClassicRecovery summary")?.textContent.includes("Perfil inventado QA")'),'No se recuperó el personaje clásico');
      await enter(ev,27);
      assert.match(await ev('document.querySelector("#shopBalance").textContent'),/364 monedas/);
      assert.equal(await ev('localStorage.getItem("newen_survival_v7")'),rawClassic,'Se sobrescribió el original clásico');
    } else {
      await until(()=>ev('!!window.NewenWorldTour && !!document.querySelector("#entryCharacter")?.dataset.sprite && !!document.querySelector("#entrySkin")?.getClientRects().length'),'El selector no terminó de dibujar su sprite base');
      await ev('document.querySelector("#entrySkin").click()');
      try {
        await until(()=>ev('document.querySelector("#entryCharacter")?.dataset.look==="ancestral" && document.querySelector("#entryCharacter")?.width>0'),'No se dibujó la skin ancestral en WebView');
      } catch(err) {
        const state=await ev('JSON.stringify({look:document.querySelector("#entryCharacter")?.dataset.look,figure:document.querySelector("#entryFigure")?.dataset.character,skin:document.querySelector("#entrySkin")?.outerHTML.slice(0,300)})').catch(()=>null);
        throw Error(err.message+': '+state);
      }
      const sprite=await ev('document.querySelector("#entryCharacter").dataset.sprite');
      assert.ok(typeof sprite==='string' && sprite.length>1,'Falta el personaje visible');
      console.log(JSON.stringify({phase:'skin-rendered',sprite}));
      await ev(`(()=> {
        const v='317.18.999', name='Newen-Araucania-'+v+'-beta-debug.apk';
        const url='https://github.com/zulguin/newenaraucania/releases/download/v'+v+'/'+name;
        const normal=window.fetch.bind(window);
        window.fetch=(u, options) => String(u)==='https://api.github.com/repos/zulguin/newenaraucania/releases?per_page=30'?Promise.resolve({ok:true,json:async()=>[{tag_name:'v'+v,draft:false,assets:[{name,state:'uploaded',browser_download_url:url}]}]}):normal(u,options);
        window.dispatchEvent(new Event('online'));
        return true;
      })()`);
      await until(()=>ev('document.querySelector("#newen-update-notice a")?.href==="https://github.com/zulguin/newenaraucania/releases/download/v317.18.999/Newen-Araucania-317.18.999-beta-debug.apk" || (dispatchEvent(new Event("online")),false)'),'El WebView Android no mostró el aviso con el APK de prueba');
      assert.equal(await ev('document.querySelector("#newen-update-notice a").textContent'), 'Descargar actualización');
      await ev('document.querySelector("#newen-update-notice button").click()');
      assert.equal(await ev('!document.querySelector("#newen-update-notice")'),true);
      console.log(JSON.stringify({phase:'actualizacion-aviso',visible:true,dismissed:true,syntheticFuture:true}));
      await enter(ev,19);
      const progress=JSON.parse(await ev('localStorage.getItem('+JSON.stringify(KEY)+')'));
      assert.equal(progress.xp,35);
      assert.equal(progress.loot.fixture.name,'Objeto QA');
      assert.equal(progress.wins.fixture,2);
    }
  },'/modo-25d/index.html');
  console.log(JSON.stringify({passed:true,lane,old:old.name,next:next.name,installOver:true,officialSignature:true,originalRecordsIntact:true,origin},null,2));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});

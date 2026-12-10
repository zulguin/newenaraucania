'use strict';
const fs=require('node:fs'), os=require('node:os'), path=require('node:path'), assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{spawn}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url');
const [asarLib,old,newer,chrome,digest,marker]=process.argv.slice(2);
if(!marker)throw Error('Uso: node verificar_paquete_windows.cjs <módulo @electron/asar> <original.asar> <candidata.asar> <Chromium> <SHA> <marca>');
const asar=require(path.resolve(asarLib));
const sha=(b)=>createHash('sha256').update(b).digest('hex');
const entry='web/index.html',game='web/modo-25d/index.html',appId='cl.zulguin.newenaraucania';
const saveKey='newen-25d-rutas-eventos-20261208-v1';
const fixture=JSON.stringify({seed:98454,level:19,xp:35,loot:{qa:{id:'qa',name:'Botín de prueba Windows',kind:'material'}},wins:{qa:2},story:2});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function eventually(f, reason){for(let i=0;i<130;i++){try{const v=await f();if(v)return v;}catch{}await wait(200);}throw Error(reason);}
function packageInfo(f){
 const pkg=JSON.parse(asar.extractFile(f,'package.json'));
 const main=asar.extractFile(f,'main.cjs').toString();
 const start=asar.extractFile(f,entry).toString();
 const html=asar.extractFile(f,game);
 const web=asar.listPackage(f).filter(n=>n.startsWith('/web')&&n.endsWith('.html'));
 assert.match(main,/loadFile\(path.join\(__dirname,'web','index.html'\)\)/);
 assert.match(start,/location.replace\("modo-25d\/index.html"\)/);
 assert.equal(pkg.name,'newen-araucania');
 assert.equal(pkg.main,'newen_windows_updater.cjs');
 return {pkg,start,html,web,main};
}
async function main(){
 const x=packageInfo(old), y=packageInfo(newer);
 assert.equal(x.pkg.version,'317.18.360');assert.notEqual(x.pkg.version,y.pkg.version);
 assert.ok(+y.pkg.version.split('.').at(-1)>360);assert.equal(x.main.replace(/\r\n/g,"\n"),y.main.replace(/\r\n/g,"\n"),'La ruta que abre Electron no es idéntica');
 assert.equal(sha(y.html),digest);
 const filePath='/'+game;
 assert.ok(y.web.filter(k=>k!==filePath).every(k=>asar.extractFile(newer,k.slice(1)).length<4096),'Se incluyó una segunda copia del juego');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'newen-fileqa-'));
 const chromiumProfile=path.join(dir,'profile');
 const exeRoot=path.join(dir,'instalacion','resources','app.asar');
 fs.mkdirSync(path.join(exeRoot,'web','modo-25d'),{recursive:true});
 const put=pkg=>{fs.writeFileSync(path.join(exeRoot,entry),pkg.start);fs.writeFileSync(path.join(exeRoot,game),pkg.html);};
 const browser=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+chromiumProfile,'about:blank'],{stdio:'ignore'});
 let ws;
 try{
  put(x);
  const port=await eventually(()=>fs.readFileSync(path.join(chromiumProfile,'DevToolsActivePort'),'utf8').split('\n')[0],'Chromium no abrió');
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let id=0;const q=new Map();
  ws.onmessage=({data})=>{const v=JSON.parse(data);if(v.id){q.get(v.id)?.(v);q.delete(v.id);}};
  const send=(method,params={})=>new Promise((r,j)=>{
    const k=++id,t=setTimeout(()=>{q.delete(k);j(Error(method+' timeout'))},8000);
    q.set(k,v=>{clearTimeout(t);v.error?j(Error(v.error.message)):r(v.result)});
    ws.send(JSON.stringify({id:k,method,params}));
  });
  const e=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  const expected=pathToFileURL(path.join(exeRoot,game)).href;
  const boot=async()=>{
    await send('Page.navigate',{url:pathToFileURL(path.join(exeRoot,entry)).href});
    await eventually(()=>e('document.readyState==="complete" && location.href==='+JSON.stringify(expected)+' && !!document.querySelector("#entryPlay")'),'El juego no inició desde la ruta fija');
  };
  await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*']});
  await boot();
  await e('localStorage.setItem('+JSON.stringify(saveKey)+','+JSON.stringify(fixture)+')');
  assert.equal(await e('localStorage.getItem('+JSON.stringify(saveKey)+')'),fixture);
  await send('Page.navigate',{url:'about:blank'});
  await eventually(()=>e('location.href==="about:blank"'),'No se cerró la pantalla anterior');
  put(y);
  await boot();
  assert.equal(await e('document.querySelector("meta[name=newen-build]")?.content'),marker);
  assert.equal(await e('localStorage.getItem('+JSON.stringify(saveKey)+')'),fixture);
  await e('document.querySelector("#entryPlay").click()');await wait(650);await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry")?.hidden && document.querySelector("#hudLevel")?.textContent.trim()==="Nv. 19"'),'No se recuperó el nivel 19');
  const state=await e('JSON.parse(localStorage.getItem('+JSON.stringify(saveKey)+'))');
  assert.equal(state.xp,35);assert.equal(state.wins.qa,2);assert.equal(state.loot.qa.name,'Botín de prueba Windows');
  console.log(JSON.stringify({oldPackage:x.pkg.version,newPackage:y.pkg.version,gameSHA:digest,name:x.pkg.name,originalNativeMainSame:true,oneGame:true,fixed2p5d:true,offline:true,sameFilePathSave:"nivel 19, XP, inventario y victorias",runtime:"Chromium con los archivos extraídos de ambos paquetes",windowsInstallTested:false},null,2));
 }finally{ws?.close();browser.kill();if(browser.exitCode===null&&browser.signalCode===null)await once(browser,'exit').catch(()=>{});fs.rmSync(dir,{recursive:true,force:true,maxRetries:4});}
}
main().catch(e=>{console.error(e);process.exitCode=1});

/* Runs only on an isolated build runner. No debugger is enabled by the shipped launcher. */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const processArgs=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split(/=(.*)/s).slice(0,2)));
const port=Number(processArgs.port||9228);
const expected=processArgs.marker;
const minTime=Number(processArgs.timeout||120000);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const check=async (f,description,timeout=minTime)=>{
 const start=Date.now();let caught;
 do{try{const value=await f();if(value)return value;}catch(e){caught=e;}
 await sleep(400);
 }while(Date.now()-start<timeout);
 throw Error(description+(caught?': '+caught.message:''));
};
function targetURL(target){
 try{const u=new URL(target.url);return ['file:','http:','https:'].includes(u.protocol)&&(/(^|\/)index\.html$/.test(u.pathname)||u.protocol!=='file:'&&u.pathname.endsWith('/'));}
 catch{return false;}
}
function cdp(ws){
 const W=new WebSocket(ws);let id=0;const pending=new Map();
 W.addEventListener('message',e=>{
  const j=JSON.parse(e.data);const waiter=pending.get(j.id);
  if(!waiter)return;
  pending.delete(j.id);clearTimeout(waiter.timer);
  if(j.error)waiter.reject(Error(j.error.message));else waiter.resolve(j.result);
 });
 const open=new Promise((resolve,reject)=>{
  W.addEventListener('open',resolve,{once:true});
  W.addEventListener('error',()=>reject(Error('No se pudo abrir CDP')), {once:true});
 });
 return {
  send:async(method,params={})=>{
   await open;const token=++id;
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(token);reject(Error(method+' expiró'));},12000);
    pending.set(token,{resolve,reject,timer});W.send(JSON.stringify({id:token,method,params}));
   });
  },
  close:()=>W.close()
 };
}
const jsA=String.raw`
(() => {
 const fresh=document.querySelector('meta[name="newen-build"]')?.content;
 const old=Boolean(document.querySelector('canvas'))||/newen/i.test(document.title);
 const links=[...document.querySelectorAll('a[href]')].filter(link=>new URL(link.href).pathname.endsWith('/modo-25d/index.html'));
 return {fresh, old, link:links[0]?.href,count:links.length,path:location.pathname};
})()
`;
async function main(){
 assert.match(expected||'',/^[a-z0-9.-]{5,90}$/);
 assert.ok(port>=1024&&port<=65535);
 const target=await check(async()=>{
  const r=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(3000)});
  return (await r.json()).find(t=>t.type==='page'&&targetURL(t));
 },'No abrió una ventana de Newen');
 const client=cdp(target.webSocketDebuggerUrl);
 async function run(expression,userGesture=false){
  const r=await client.send('Runtime.evaluate',{expression,userGesture,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result.value;
 }
 try{
  const old=await check(async()=>{
   const s=await run(jsA);
   return s.old&&s.link&&s.count===1&&!s.path.endsWith('/modo-25d/index.html')&&s;
  },'No se halló el enlace local al modo 2.5D en el menú anterior');
  const next=new URL(old.link);const previous=new URL(target.url);
  assert.equal(next.protocol,previous.protocol);
  if(next.protocol!=='file:')assert.equal(next.origin,previous.origin);
  assert.equal(next.pathname,new URL('./modo-25d/index.html',previous).pathname);
  const wantReturn=processArgs.return==='true';
  const classicKey='newen-native-smoke-classic-diagnostic';
  if(wantReturn)await run(`localStorage.setItem(${JSON.stringify(classicKey)},'intacto')`);
  await run(`(() => {
   const link=[...document.querySelectorAll('a[href]')].find(a=>a.href===${JSON.stringify(next.href)});
   if(!link)throw Error('Enlace de inicio desapareció');
   setTimeout(()=>link.click(),0);
   return true;
  })()`,true);
  await check(async()=>{
   const state=await run(`({marker:document.querySelector('meta[name="newen-build"]')?.content,entry:!!document.querySelector('#entryPlay')&&!document.querySelector('#newenEntry')?.hidden,api:!!window.NewenWorldTour})`);
   return state.marker===expected&&state.entry&&state.api;
  },'La compilación 2.5D no abrió o no coincide con la versión aprobada');
  // Persistencia controlada, sin leer ni cambiar entradas de partidas reales.
  const key='newen-native-smoke-diagnostic';
  await run(`localStorage.setItem(${JSON.stringify(key)}, 'ok')`);
  await client.send('Page.reload');
  await check(async()=>await run(`typeof NewenWorldTour==='object'&&localStorage.getItem(${JSON.stringify(key)})==='ok'`),'No se conservó el almacenamiento después de recargar');
  await run(`localStorage.removeItem(${JSON.stringify(key)})`);
  const prefixes=String.raw`[...document.querySelectorAll('button')].find(b=>/Colonos/.test(b.textContent))`;
  const go=await run(`(() => {
   const origin=${prefixes};if(!origin)return false;origin.click();
   const p=document.querySelector('#entryPlay');if(!p||p.disabled)return false;
   p.click();return true;
  })()`,true);
  assert.equal(go,true,'No se pudo entrar como colono');
  await check(async()=>{
   const s=await run(`(() => {
    const b=document.querySelector('#cineSkip');
    if(b&&!document.querySelector('#entryCinematic')?.hidden)b.click();
    const w=window.NewenWorldTour?.state();
    return {europe:w?.key==='europe',ready:!!w?.appearance?.loaded,entered:!!document.querySelector('#newenEntry')?.hidden,hud:document.querySelector('#hudLevel')?.textContent};
   })()`);
   return s.europe&&s.ready&&s.entered&&s.hud?.startsWith('Nv.');
  },'El tutorial/selector no llegó al mundo europeo con HUD');
  const proof={verified:true,release:expected,legacyRouteAvailable:true,storagePersists:true,selectedMap:'europe',testedLaunch:process.platform==='win32'?'windows-installed-electron':'chromium-fixture-not-windows'};
  if(processArgs.snapshot){
   const frame=await client.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
   fs.writeFileSync(processArgs.snapshot,Buffer.from(frame.data,'base64'));
  }
  if(wantReturn){
   const opened=await run(`(() => {
    const maps=document.querySelector('#menu'),entry=document.querySelector('#openEntry');
    if(!maps||!entry)return false;
    maps.click();entry.click();return true;
   })()`,true);
   assert.equal(opened,true,'No se pudo volver al menú de inicio');
   const back=await check(async()=>await run(`(() => {
    const a=document.querySelector('#classicReturn');
    return a&&!a.hidden&&!document.querySelector('#newenEntry')?.hidden&&a.href;
   })()`),'No aparece el enlace para regresar al modo clásico');
   const backURL=new URL(back);
   assert.equal(backURL.pathname,new URL('../index.html',next).pathname);
   await run(`setTimeout(()=>document.querySelector('#classicReturn').click(),0);true`,true);
   await check(async()=>await run(`location.pathname===${JSON.stringify(new URL('../index.html',next).pathname)}&&localStorage.getItem(${JSON.stringify(classicKey)})==='intacto'&&!!document.querySelector('a[data-native-newen-25d]')`),'No conservó el perfil clásico al regresar');
   await run(`localStorage.removeItem(${JSON.stringify(classicKey)})`);
   proof.classicReturnAndStoragePreserved=true;
  }
  if(processArgs.result)fs.writeFileSync(processArgs.result,JSON.stringify(proof,null,2)+'\n');
  console.log(JSON.stringify(proof,null,2));
 }finally{client.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});

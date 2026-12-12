'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [phase,port,proof,marker]=process.argv.slice(2);
if(!['seed','baseline','upgrade'].includes(phase)||!marker)throw Error('Uso: probar_guardado_windows.cjs seed|baseline|upgrade puerto prueba.json marca');
const key='newen-25d-rutas-eventos-20261208-v1';
const sample=JSON.stringify({seed:422484,level:19,xp:35,loot:{qa:{id:'qa',name:'Botín de prueba Windows',kind:'material'}},wins:{qa:2},story:2});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function awaitIt(f,reason){
 for(let i=0;i<160;i++){try{const value=await f();if(value)return value;}catch{}await sleep(250);}
 throw Error(reason);
}
async function main(){
 const tab=await awaitIt(async()=>{
  const rows=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(2000)})).json();
  return rows.find(x=>x.type==='page' && /\/resources\/app\.asar\/web\/modo-25d\/index\.html$/.test(x.url));
 },'Newen no abrió su ruta local 2.5D en el ejecutable instalado');
 const ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let i=0;const pending=new Map();
 ws.onmessage=({data})=>{const m=JSON.parse(data);pending.get(m.id)?.(m);pending.delete(m.id);};
 const call=(method,params={})=>new Promise((r,j)=>{
  const id=++i,t=setTimeout(()=>{pending.delete(id);j(Error('CDP timeout '+method));},6000);
  pending.set(id,m=>{clearTimeout(t);m.error?j(Error(m.error.message)):r(m.result);});
  ws.send(JSON.stringify({id,method,params}));
 });
 const e=async expression=>{const v=await call('Runtime.evaluate',{expression,returnByValue:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.text);return v.result.value;};
 try{
  await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*']});
  await awaitIt(()=>e('document.readyState==="complete" && !!document.querySelector("#entryPlay")'),'El selector no arrancó');
  if(phase==='seed'){
   await e('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(sample)+')');
   assert.equal(await e('localStorage.getItem('+JSON.stringify(key)+')'),sample);
   fs.writeFileSync(proof,JSON.stringify({url:await e('location.href'),before:sample}));
  } else {
   const seed=JSON.parse(fs.readFileSync(proof,'utf8'));
   assert.equal(await e('location.href'),seed.url,'Cambió la ruta instalada y el alcance del guardado');
   assert.equal(await e('localStorage.getItem('+JSON.stringify(key)+')'),seed.before,'El progreso no sobrevivió al cambio');
   if(phase==='upgrade')assert.equal(await e('document.querySelector("meta[name=newen-build]")?.content'),marker,'No abrió la candidata');
   await awaitIt(()=>e('!!window.NewenWorldTour && !!document.querySelector("#entryPlay:not([disabled])")'),'Controles del selector no listos');
   await e('document.querySelector("#entryPlay").click()');
   try {
    await awaitIt(()=>e(`(()=>{const b=document.querySelector("#cineSkip"); if (b?.getClientRects().length) b.click();
    return !!document.querySelector("#newenEntry")?.hidden && document.querySelector("#hudLevel")?.textContent.trim()==="Nv. 19";})()`),'El nivel 19 no aparece en HUD');
   } catch(err) {
    const state=await e(`JSON.stringify({entryHidden:document.querySelector("#newenEntry")?.hidden,cineHidden:document.querySelector("#entryCinematic")?.hidden,hud:document.querySelector("#hudLevel")?.textContent,assets:!!window.NewenWorldTour})`).catch(()=>null);
    throw Error(err.message+': '+state);
   }
   const s=JSON.parse(await e('localStorage.getItem('+JSON.stringify(key)+')'));
   assert.equal(s.xp,35);assert.equal(s.wins.qa,2);assert.equal(s.loot.qa.name,'Botín de prueba Windows');
  }
  console.log(JSON.stringify({phase,passed:true,startedInstalledBinary:true,retainedProgress:phase!=='seed'}));
  await sleep(1400);
  await call('Page.close').catch(()=>{});
 } finally{ws.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});

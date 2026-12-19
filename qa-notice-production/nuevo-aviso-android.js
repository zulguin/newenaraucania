/* Local Newen Android release notice. No permissions, storage, downloads at startup or silent installs. */
(function(root,factory){
 "use strict";
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else { try {api.start(root,root.document?.currentScript?.dataset?.version)} catch(_){} }
})(typeof window==="object"?window:globalThis,function(){
 "use strict";
 const ROOT="https://github.com/zulguin/newenaraucania/releases/download/";
 const FEED="https://api.github.com/repos/zulguin/newenaraucania/releases?per_page=15";
 const PREFIX="Newen-Araucania-";
 const CAP=2099999999;
 const LIMIT=1000000;
 function version(s,tagged=false){
  if(typeof s!=="string")return null;
  const pat=tagged?/^v([1-9]\d{0,3})\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})$/:/^([1-9]\d{0,3})\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})$/;
  const m=pat.exec(s);if(!m)return null;
  const epoch=Number(m[1])*1000000+Number(m[2])*1000+Number(m[3]);
  return epoch>0&&epoch<=CAP?{epoch,label:m.slice(1).join(".")}:null;
 }
 function pick(rows,current){
  const installed=version(current);
  if(!installed||!Array.isArray(rows))return null;
  let best=null;
  for(const row of rows.slice(0,30)){
   if(!row||row.draft!==false||row.prerelease!==false||!Array.isArray(row.assets))continue;
   const next=version(row.tag_name,true);if(!next||next.epoch<=installed.epoch||next.epoch<=(best?.epoch??0))continue;
   const name=PREFIX+next.label+"-beta-debug.apk";
   const url=ROOT+"v"+next.label+"/"+name;
   if(row.assets.slice(0,100).some(a=>a?.state==="uploaded"&&a.name===name&&a.browser_download_url===url))
    best={...next,url};
  }
  return best;
 }
 function native(w){
  try{return w.location.origin==="https://localhost"&&w.Capacitor?.isNativePlatform?.()===true&&w.Capacitor?.getPlatform?.()==="android";}
  catch(_){return false}
 }
 function start(w,current){
  if(!native(w)||!version(current)||typeof w.fetch!=="function"||typeof w.AbortController!=="function"||!w.document)return null;
  const doc=w.document;let busy=false;let last=null;let stopped=false;let dismissed="";
  const priority=doc.getElementById("newen-update-notice");
  if(priority)return null;
  function show(update){
   if(!native(w)||!doc.body||dismissed===update.label||doc.hidden)return false;
   const existing=doc.getElementById("newen-update-notice");
   if(existing?.dataset?.version===update.label)return true;
   existing?.remove();
   const panel=doc.createElement("aside");
   panel.id="newen-update-notice";panel.dataset.version=update.label;
   panel.setAttribute("role","region");panel.setAttribute("aria-label","Actualización de Newen");
   panel.style.cssText="position:fixed;z-index:2147483000;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(430px,calc(100vw - 28px));box-sizing:border-box;padding:13px;border:1px solid #c6a05d;border-radius:12px;background:#1c2428;color:#fff0d0;box-shadow:0 4px 20px #0008;font:14px/1.35 system-ui";
   const title=doc.createElement("strong");
   title.textContent="Actualización disponible: "+update.label;
   const info=doc.createElement("p");
   info.textContent="Instálala encima, sin desinstalar Newen. Android te pedirá confirmación.";
   const open=doc.createElement("a");
   open.href=update.url;open.target="_blank";open.rel="noopener noreferrer";
   open.textContent="Descargar actualización";
   open.style.cssText="display:inline-block;margin:0 10px 0 0;padding:7px;color:#fff0d0;font-weight:bold;text-decoration:underline";
   open.addEventListener("click",event=>{
    if(event.isTrusted!==true||!native(w)){event.preventDefault();return}
    const browser=w.Capacitor.Plugins?.Browser;
    if(typeof browser?.open!=="function")return; // Ordinary user-clicked HTTPS anchor.
    event.preventDefault();
    try{
     const req=browser.open({url:update.url}); // Called synchronously within actual user gesture.
     Promise.resolve(req).catch(()=>{info.textContent="No se abrió el navegador. Mantén presionado el enlace para abrirlo manualmente.";});
    }catch(_){info.textContent="No se abrió el navegador. Mantén presionado el enlace para abrirlo manualmente."}
   });
   const close=doc.createElement("button");close.type="button";close.textContent="Más tarde";
   close.addEventListener("click",()=>{dismissed=update.label;panel.remove()});
   panel.append(title,info,open,close);doc.body.append(panel);
   return true;
  }
  async function check(){
   if(stopped||busy||!native(w)||doc.hidden||!doc.body||w.navigator?.onLine===false)return null;
   const now=Date.now();
   if(last!==null&&now-last<60000)return null;
   last=now;busy=true;
   let clock,controller;
   try{
    controller=new w.AbortController();
    clock=w.setTimeout(()=>controller.abort(),6500);
    const response=await w.fetch(FEED,{cache:"no-store",redirect:"error",credentials:"omit",headers:{Accept:"application/vnd.github+json"},signal:controller.signal});
    if(!response.ok||Number(response.headers?.get("content-length")??0)>LIMIT)return null;
    const body=await response.text();
    if(controller.signal.aborted||stopped||body.length>LIMIT)return null;
    const update=pick(JSON.parse(body),current);
    return update&&show(update)?update:null;
   }catch(_){return null}
   finally{if(clock!==undefined)w.clearTimeout(clock);busy=false}
  }
  const trigger=()=>{void check()};
  const boot=w.setTimeout(trigger,2000);
  const periodic=w.setInterval(trigger,15*60*1000);
  w.addEventListener("online",trigger);
  doc.addEventListener("visibilitychange",trigger);
  return Object.freeze({check,stop(){stopped=true;w.clearTimeout(boot);w.clearInterval(periodic);w.removeEventListener("online",trigger);doc.removeEventListener("visibilitychange",trigger);}});
 }
 return Object.freeze({version,pick,start,native});
});

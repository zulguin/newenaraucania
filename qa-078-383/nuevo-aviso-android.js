/* Local Newen Android release notice. No permissions, storage, downloads at startup or silent installs. */
(function(root,factory){
 "use strict";
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else { try {
  const runtime=api.start(root,root.document?.currentScript?.dataset?.version);
  if(runtime)Object.defineProperty(root,"NewenAndroidUpdates",{
   value:Object.freeze({
    available:()=>api.native(root),
    check_now(language,callback){
     if(typeof callback!=="function"||!api.native(root))return false;
     void runtime.manual(language).then(status=>{try{callback(status)}catch(_){}});
     return true;
    }
   })
  });
 } catch(_){} }
})(typeof window==="object"?window:globalThis,function(){
 "use strict";
 const HOME="https://zulguin.github.io/newenaraucania/";
 const LABELS=[
  ["Actualizaciones de Newen","Sitio oficial de Newen","No hay una actualización más nueva.","No pudimos buscar actualizaciones.","Sin conexión a Internet.","Actualización disponible. Android te pedirá confirmación.","Descargar actualización","Cerrar","No se abrió el navegador. Puedes copiar el enlace."],
  ["Newen updates","Official Newen website","No newer update is available.","Couldn't check for updates.","No internet connection.","Update available. Android will ask you to confirm.","Download update","Close","Couldn't open the browser. You can copy the link."],
  ["Mises à jour de Newen","Site officiel de Newen","Aucune mise à jour plus récente.","Impossible de rechercher des mises à jour.","Pas de connexion Internet.","Mise à jour disponible. Android demandera confirmation.","Télécharger la mise à jour","Fermer","Impossible d’ouvrir le navigateur. Vous pouvez copier le lien."],
  ["Newen 更新","Newen 官方网站","没有较新的更新。","无法检查更新。","没有网络连接。","有可用更新。Android 会要求确认。","下载更新","关闭","无法打开浏览器。你可以复制链接。"],
  ["Newen のアップデート","Newen 公式サイト","新しいアップデートはありません。","アップデートを確認できませんでした。","インターネットに接続されていません。","アップデートがあります。Android が確認を求めます。","アップデートをダウンロード","閉じる","ブラウザーを開けませんでした。リンクをコピーできます。"],
  ["Newen-Updates","Offizielle Newen-Website","Kein neueres Update verfügbar.","Suche nach Updates fehlgeschlagen.","Keine Internetverbindung.","Update verfügbar. Android fragt nach einer Bestätigung.","Update herunterladen","Schließen","Der Browser ließ sich nicht öffnen. Du kannst den Link kopieren."],
  ["Atualizações de Newen","Site oficial de Newen","Não há atualização mais recente.","Não foi possível buscar atualizações.","Sem conexão com a Internet.","Atualização disponível. O Android pedirá confirmação.","Baixar atualização","Fechar","Não foi possível abrir o navegador. Você pode copiar o link."]
 ];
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
  const doc=w.document;let inflight=null;let last=null;let cached=null;let stopped=false;let dismissed="";
  const priority=doc.getElementById("newen-update-notice");
  if(priority)return null;
  function show(update,manual=false){
   if(!native(w)||!doc.body||doc.getElementById("newen-update-manual")||(!manual&&dismissed===update.label)||doc.hidden)return false;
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
  function showManual(status,language,update){
   if(!native(w)||!doc.body||doc.hidden)return false;
   const locale=Number.isInteger(language)&&language>=0&&language<LABELS.length?LABELS[language]:LABELS[0];
   doc.getElementById("newen-update-notice")?.remove();
   doc.getElementById("newen-update-manual")?.remove();
   const panel=doc.createElement("aside");
   panel.id="newen-update-manual";
   panel.setAttribute("role","region");panel.setAttribute("aria-label",locale[0]);
   panel.style.cssText="position:fixed;z-index:2147483000;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(440px,calc(100vw - 28px));box-sizing:border-box;padding:13px;border:1px solid #c6a05d;border-radius:12px;background:#1c2428;color:#fff0d0;box-shadow:0 4px 20px #0008;font:14px/1.35 system-ui";
   const title=doc.createElement("strong");title.textContent=locale[0];
   const links=doc.createElement("div");
   const info=doc.createElement("p");
   info.textContent=locale[{current:2,failed:3,offline:4,available:5}[status]??3]+(status==="available"&&update?" "+update.label:"");
   function safeLink(label,url,id){
    const link=doc.createElement("a");
    link.id=id;link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=label;
    link.style.cssText="display:inline-block;margin-right:8px;padding:8px 3px;color:#fff0d0;font-weight:bold;text-decoration:underline";
    link.addEventListener("click",event=>{
     if(event.isTrusted!==true||!native(w)){event.preventDefault();return}
     const browser=w.Capacitor.Plugins?.Browser;
     if(typeof browser?.open!=="function")return;
     event.preventDefault();
     try{Promise.resolve(browser.open({url})).catch(()=>{info.textContent=locale[8]})}
     catch(_){info.textContent=locale[8]}
    });
    return link;
   }
   links.append(safeLink(locale[1],HOME,"newen-official-website"));
   const close=doc.createElement("button");close.type="button";close.textContent=locale[7];
   close.addEventListener("click",()=>panel.remove());
   panel.append(title,links,info);
   if(status==="available"&&update)panel.append(safeLink(locale[6],update.url,"newen-manual-android-download"));
   panel.append(close);doc.body.append(panel);return true;
  }
  async function lookup(){
   let clock,controller;
   try{
    controller=new w.AbortController();
    clock=w.setTimeout(()=>controller.abort(),6500);
    const response=await w.fetch(FEED,{cache:"no-store",redirect:"error",credentials:"omit",headers:{Accept:"application/vnd.github+json"},signal:controller.signal});
    if(!response.ok||Number(response.headers?.get("content-length")??0)>LIMIT)return {status:"failed"};
    const body=await response.text();
    if(controller.signal.aborted||stopped||body.length>LIMIT)return {status:"failed"};
    const rows=JSON.parse(body);
    if(!Array.isArray(rows))return {status:"failed"};
    const update=pick(rows,current);
    return update?{status:"available",update}:{status:"current"};
   }catch(_){return {status:w.navigator?.onLine===false?"offline":"failed"}}
   finally{if(clock!==undefined)w.clearTimeout(clock)}
  }
  async function request(manual,language){
   if(stopped||!native(w)||doc.hidden||!doc.body)return manual?"failed":null;
   if(w.navigator?.onLine===false){if(manual)showManual("offline",language,null);return manual?"offline":null;}
   if(inflight&&!manual)return null;
   const now=Date.now();
   let result;
   if(inflight)result=await inflight;
   else if(last!==null&&now-last<60000&&cached) {
    if(!manual)return null;
    result=cached;
   }else{
    last=now;
    inflight=lookup();
    try{cached=result=await inflight}finally{inflight=null}
   }
   if(stopped||!native(w)||doc.hidden)return manual?"failed":null;
   if(manual)return showManual(result.status,language,result.update)?result.status:"failed";
   return result.update&&show(result.update)?result.update:null;
  }
  const check=()=>request(false), manual=language=>request(true,language);
  const trigger=()=>{void check()};
  const boot=w.setTimeout(trigger,2000);
  const periodic=w.setInterval(trigger,15*60*1000);
  w.addEventListener("online",trigger);
  doc.addEventListener("visibilitychange",trigger);
  return Object.freeze({check,manual,stop(){stopped=true;w.clearTimeout(boot);w.clearInterval(periodic);w.removeEventListener("online",trigger);doc.removeEventListener("visibilitychange",trigger);}});
 }
 return Object.freeze({version,pick,start,native});
});

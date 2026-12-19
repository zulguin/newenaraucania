/* Android .378 family: on explicit confirmation use the native document picker.
   On other browsers the original exporter uses a user-initiated local download. */
(()=>{
 'use strict';
 const c=window.Capacitor;
 let send;
 if(c?.isNativePlatform?.()&&c?.getPlatform?.()==='android'){
  let plugin;
  try{plugin=c.registerPlugin?.('NewenPortableSave')||c.Plugins?.NewenPortableSave}catch{}
  send=async(_name,json)=>{
   if(!plugin?.save)throw Error('El guardado de Android aún no está habilitado en esta versión.');
   const answer=await plugin.save({json});
   if(answer?.cancelled)throw Error('Exportación cancelada. No se escribió la copia.');
   if(answer?.saved!==true)throw Error('No se pudo confirmar el guardado de la copia.');
  };
 }
 const mount=()=>{
  try{return !!window.Newen378PortableExport?.installMenu(document,window.localStorage,send)}
  catch{return false;}
 };
 function schedule(){
  if(document.querySelector('#newen-378-portable')||mount())return;
  let attempts=0;
  const t=setInterval(()=>{if(++attempts>=80||mount())clearInterval(t)},250);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});
 else schedule();
 window.addEventListener('focus',mount,{passive:true});
})();

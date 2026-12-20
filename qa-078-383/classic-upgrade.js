/* Bundled exclusively in the in-place classic Android wrapper, before Godot.
   This adapter only reads approved profile keys, never deletes a profile. */
(()=>{
 'use strict';
 const is_android_upgrade_shell=()=>{
  const cap=window.Capacitor;
  return cap?.getPlatform?.()==='android'&&cap?.isNativePlatform?.()===true&&location.origin==='https://localhost';
 };
 function storage(){
  if(!is_android_upgrade_shell())return null;
  try{return window.localStorage}catch{return null}
 }
 // Read one already-allowed legacy key only to distinguish storage access
 // failure from an accessible store containing no recognized profiles.
 const storage_state=()=>{
  if(!is_android_upgrade_shell())return 'outside';
  const s=storage();if(!s)return 'unavailable';
  try{s.getItem('newen25d-entry-v1');return 'ready'}catch{return 'unavailable'}
 };
 const list=()=>{const s=storage();return s?window.Newen378PortableExport.list(s):[]};
 const read=(id,hero)=>{
  const s=storage();
  if(!s)throw Error('No se puede acceder al respaldo clásico desde este navegador.');
  return JSON.stringify(window.Newen378PortableExport.exportSelected(s,{id,hero}));
 };
 const active_id=()=>{
  const s=storage();
  let id;
  try{id=s?.getItem('newen-25d-perfil-principal-v1')}catch{}
  return list().some(x=>x.id===id)?id:'';
 };
 // Godot receives JSON strings, not mutable cross-boundary objects.
 const api=Object.freeze({
  list,read,active_id,is_android_upgrade_shell,storage_state,
  list_json(){return JSON.stringify(list())},
  legacy_progress_json(id,hero){try{const s=storage();const out=s?window.Newen378PortableExport.legacyProgress(s,id,hero):null;return out?JSON.stringify(out):''}catch{return ''}},
  read_json(id,hero){try{return read(id,hero)}catch{return ''}}
 });
 Object.defineProperty(window,'NewenClassicUpgrade',{configurable:false,writable:false,value:api});
})();

function installNewenOnlineRooms(){
 const $el=id=>document.getElementById(id),engine=()=>window.NewenArenaTeams;
 const users=listHD().map(x=>x[0]);
 let loader=null,room=null;
 function loadPeer(){
  if(typeof window.Peer==='function')return Promise.resolve(window.Peer);
  if(loader)return loader;
  loader=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
   s.crossOrigin='anonymous';
   s.integrity='sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR';
   s.async=true;
   s.onload=()=>typeof window.Peer==='function'?resolve(window.Peer):reject(new Error('Peer unavailable'));
   s.onerror=()=>reject(new Error('Unable to load room transport'));
   document.head.append(s);
  }).catch(e=>{loader=null;throw e;});
  return loader;
 }
 const controller=createRoom({
  async peerFactory(id){const Peer=await loadPeer();return id?new Peer(id,{secure:true}):new Peer({secure:true});},
  arena:{
   start:o=>engine()?.start(o),stop:()=>engine()?.stop(),command:(id,x)=>engine()?.command(id,x),
   snapshot:()=>engine()?.snapshot(),active:()=>engine()?.active(),release:id=>engine()?.release(id),applySnapshot:x=>engine()?.applySnapshot(x)
  },
  heroes:users,
  update(r){
   room=r;
   $el('teamOnlineStatus').textContent=r.note+(r.mode==='host'&&r.state==='lobby'?' '+r.count+'/'+(r.size*2)+' jugadores · '+Math.ceil(r.waitMs/1000)+' s.':'');
   for(const id of ['teamCode','teamCopy','teamStart'])$el(id).hidden=r.mode!=='host'||r.state!=='lobby';
   $el('teamLeave').hidden=!r.mode;
   $el('teamHost').disabled=!!r.mode;$el('teamJoin').disabled=!!r.mode;
   $el('teamCode').textContent=r.code||'';
   document.body.classList.toggle('newenNetworkArena',r.state==='playing'||r.state==='starting');
  }
 });
 const cfg=()=>{
  const pick=(a,b,d)=>$el(a)?.value??$el(b)?.value??d;
  return {size:+pick('practiceSize','arenaTeamSize',1),layout:+pick('practiceLayout','arenaTeamLayout',0),
   rival:$el('practiceRival').value,weapon:$el('practiceWeapon').checked,skin:$el('practiceSkin').checked,
   rivalWeapon:$el('practiceRivalWeapon').checked,rivalSkin:$el('practiceRivalSkin').checked};
 };
 $el('teamHost').onclick=()=>engine()&&controller.host(cfg());
 $el('teamJoin').onclick=()=>engine()&&controller.join($el('teamInvite').value,appearanceHD().id);
 $el('teamInvite').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,6);});
 $el('teamStart').onclick=()=>controller.start();
 $el('teamLeave').onclick=()=>controller.leave();
 $el('teamCopy').onclick=async()=>{
  if(!room?.code)return;
  try{await navigator.clipboard.writeText(room.code);$el('teamOnlineStatus').textContent='Código copiado.';}
  catch{$el('teamOnlineStatus').textContent='Comparte el código '+room.code+'.';}
 };
 for(const id of ['practiceCancel','practiceFight'])$el(id).addEventListener('click',()=>{if(controller.state?.state==='lobby'||controller.state?.state==='opening')controller.leave(undefined,false);},true);
 $el('practiceExit').addEventListener('click',()=>{if(controller.state)controller.leave(undefined,false);},true);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&controller.state)controller.leave(undefined,false);},true);
 addEventListener('pagehide',()=>controller.leave(undefined,false));
 if(testing)window.NewenArenaRooms=controller;
}
installNewenOnlineRooms();

// Integración PvE de la forja y las guías; no modifica compras, ranking ni arenas.
let cadReplay=null,cadCounter=0,cadTarget=null,cadEquip=null,cadPanel=null,cadNotice="";
const cadStore=NewenChains.create({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const cadRoutes={
 odran:{base:"europe",hub:"pirate-pier",next:"pirate-portal",title:"Bodega de la Marea Hueca",npc:"Lucía",nextName:"Portal del muelle · revisita la bodega"},
 aljibe:{base:"marcha",hub:"nura",next:"safiya",title:"Aljibe de la Media Luna",npc:"Nura",nextName:"Safiya · Ciudadela del Viento (nivel 48)"}
};
const cadId=()=>Pt().id;
function cadBattle(tag){return tag+":"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+":"+Math.random().toString(36).slice(2))+":"+(++cadCounter);}
function cadHas(id,hero=cadId()){return !!dA.unlocked(id==="odran"?Io.id:"marca-"+hero+"-aljibe-arma");}
function cadDone(id){return cadStore.status(cadId(),id).state;}
function cadSafe(){return !!Qi&&!eA&&!it&&!_i&&!ui&&!Te&&pe.mode==="foot";}
function cadAt(id){
 const r=cadRoutes[id],n=JA===r.base&&st.find(s=>s.id===r.hub);
 return n&&Math.hypot(n.x-W.x,n.z-W.z)<4.3;
}
function cadPrior(id){return id==="odran"?We.stage>=2:!!dA.marcaStatus(cadId(),"aljibe")?.cleared;}
function cadWin(id,actor,prior){
 if(eA||it||_i||!actor)return;
 actor.cadBattle??=cadBattle(id);
 return cadStore.victory(cadId(),id,actor.cadBattle,{previousVictory:prior});
}
function cadNotify(r){
 if(r?.kind==="material"){q("loot").hidden=false;q("loot").textContent="+1 "+r.state.material+" · "+r.state.materials+"/"+r.state.cost;}
 if(r&&!r.ok)Pe("No se pudo guardar el material. La recompensa original no cambia.");
}
function cadReplayKill(t){
 cadReplay.done=true;ee(t);t.down=pA;t.eligible=false;
 if(cadReplay.hero!==cadId())return Pe("Revancha cerrada. Usa el mismo personaje durante toda la pelea para obtener el fragmento.");
 cadNotify(cadWin("odran",cadReplay,true));
 return Pe("Revancha de Odrán completada. Vuelve a la forja del muelle.");
}
async function cadStartOdran(){
 if(!cadSafe()||!cadAt("odran")||!cadHas("odran")||We.stage!==3||cadReplay?.loading)return false;
 cadPanel?.close();const replay={hero:cadId(),loading:true,done:false,cadBattle:cadBattle("odran")};
 cadReplay=replay;
 ai=replay.hero;
 let ok=false;
 try{
  ok=await co(mA.map,null,mA.final,true);
  if(!ok||cadReplay!==replay)return false;
  const target=Jt.find(t=>t.n.id===mA.final&&t.pirate);
  if(!target)return false;
  const had=_e.has(mA.final);
  UE(target,target.maxHp); if(had)_e.add(mA.final);
  target.eligible=true;
  const {x,z}=target.sp.position,xx=x-3.4,zz=z+1.75;
  W.set(xx,yA(xx,zz),zz);qt.set(0,0,0);oe.clear();ni.set(x,yA(x,z)+1,z);
  ut.position.copy(W).add(new b(-2.6,7.8,9));ut.lookAt(ni);
  Xi();return Pe("Revancha · Odrán alterna un golpe de ancla. Sal del círculo.");
 }finally{
  replay.loading=false;
  if(!ok||!Jt.some(t=>t.n.id===mA.final&&t.pirate))cadReplay=null;
 }
}
function cadSpell(t,o){
 if(!cadReplay||cadReplay.done||JA!==mA.map||t.n.id!==mA.final||t.turn%3!==2)return null;
 return {...hm("tierra",o,W,true),caption:"Ancla de la Marea · Sal del círculo"};
}
function cadCanWear(id){
 const s=cadDone(id);return !!(s?.upgraded&&cadHas(id));
}
function cadEquipWeapon(id){
 if(!cadSafe()||!cadCanWear(id))return false;
 // Session choice: do not rewrite the existing wardrobe save.
 cadEquip={hero:cadId(),id};
 if(id==="odran"){q("pirateWeaponGear").value="salt-dagger";Fs();}
 else eB(Qa,"cimitarra-del-aljibe");
 ii.weapon=true;Wn="";Oo();
 return true;
}
function cadWeaponLive(){
 if(!cadEquip||eA||it||_i||cadEquip.hero!==cadId()||!ii.weapon)return null;
 if(cadEquip.id==="odran"&&ji==="salt-dagger")return "odran";
 if(cadEquip.id==="aljibe"&&ji==="cimitarra-del-aljibe")return "aljibe";
 return null;
}
function cadDamage(t,quest){
 return cadWeaponLive()&&!t.n.boss&&!quest&&!t.pirate&&!marcaExpedicion&&!t.topo&&!t.siege&&!t.wave?2:1;
}
function cadLine(t,o){
 if(o==="salt-dagger"&&cadWeaponLive()==="odran"){
  t.lineWidth=2.5;t.strokeStyle="#6df7e3";t.beginPath();t.moveTo(4,12);t.lineTo(12,-22);t.stroke();
 }
 if(o==="cimitarra-del-aljibe"&&cadWeaponLive()==="aljibe"){
  t.lineWidth=2.4;t.strokeStyle="#ffd58f";t.beginPath();t.moveTo(4,15);t.quadraticCurveTo(13,-26,29,-57);t.stroke();
 }
}
function cadTrack(id){
 const r=cadRoutes[id],s=cadDone(id);
 if(!s?.upgraded||!cadSafe())return;
 cadTarget={hero:cadId(),id};
 cadPanel?.close();
 if(JA!==r.base){Pe("En Mapas, viaja a "+(id==="odran"?"Europa":"La Marca")+". Ahí te marco el camino.");wa(true);}
 else Xi();
}
function cadGuide(){
 const c=cadTarget;if(!c||c.hero!==cadId()||eA||it||_i)return false;
 const r=cadRoutes[c.id],n=JA===r.base&&st.find(x=>x.id===r.next);
 if(!n)return false;
 if(Math.hypot(n.x-W.x,n.z-W.z)<2.8){cadTarget=null;Pe("Llegaste: "+r.nextName);return false;}
 q("chain").textContent="FORJA · SIGUIENTE TRAMO";
 q("step").textContent=r.nextName;
 q("hint").textContent=c.id==="odran"?"Sigue el camino marcado al portal del muelle.":"Habla con Safiya. Se mantiene el requisito de nivel de la Ciudadela.";
 ki=NI(r.next);return true;
}
function cadModal(focus){
 if(!cadSafe())return false;
 if(!cadPanel){
  cadPanel=document.createElement("dialog");cadPanel.id="cadPanel";
  cadPanel.setAttribute("aria-labelledby","cadTitle");
  cadPanel.innerHTML='<header><div><small>NEWEN SURVIVAL · PvE</small><h2 id="cadTitle">Forja y expediciones</h2></div><button id="cadClose" type="button">Cerrar</button></header><p id="cadIntro">Vence, vuelve con botín y mejora un arma que ya tengas.</p><div id="cadCards"></div><p id="cadNotice" role="status"></p>';
  document.body.append(cadPanel);
  cadPanel.querySelector("#cadClose").onclick=()=>cadPanel.close();
 }
 cadNotice="";cadRender(focus);if(!cadPanel.open)cadPanel.showModal();
 oe.clear();at.x=at.y=0;qt.set(0,0,0);
 return true;
}
function cadRender(focus){
 const card=(id)=>{
  const r=cadRoutes[id],s=cadDone(id),data=NewenChains.chains[id],owned=cadHas(id),prior=cadPrior(id);
  const ready=!!s?.upgraded, qty=s?.materials??0, seen=!!(s?.cleared||prior);
  const art=id==="odran"
   ? '<path d="M27 65L70 16l-9 27-26 26z" fill="#679eac"/><path d="M28 65L68 18 56 41 34 67" fill="none" stroke="#bbfff0" stroke-width="3"/>'
   : '<path d="M23 64Q37 28 76 17q-8 32-45 53z" fill="#83a9ab"/><path d="M28 64Q58 33 73 20" fill="none" stroke="#f7da99" stroke-width="3"/>';
  const skin='<svg class="cadBlade" viewBox="0 0 96 96" aria-hidden="true">'+art+'<path d="M21 60l18 16m-11-9L15 82" stroke="#e7bc77" stroke-width="5" stroke-linecap="round"/><path d="M17 79l-4 5" stroke="#7c4c3f" stroke-width="7" stroke-linecap="round"/></svg>';
  return '<article class="cadCard'+(focus===id?' cadFocus':'')+'" data-cad="'+id+'"><div class="cadTop">'+skin+'<div><span class="cadBadge">'+(ready?'FORJADA':owned?'RECETA DISPONIBLE':seen?'COFRE PENDIENTE':'PRIMERA VICTORIA')+'</span><h3>'+r.title+'</h3><p>'+data.original+' → <strong>'+data.upgrade+'</strong></p></div></div>'+
   '<ol><li class="'+(owned?'cadOn':'')+'">'+(id==="odran"?"Primera victoria · reclama el cofre con Lucía.":"Primera victoria · vence a los dos guardianes y recibe la cimitarra.")+'</li><li class="'+(qty>=2||ready?'cadOn':'')+'">Revancha · '+data.material+' <b>'+Math.min(qty,2)+'/2</b></li><li class="'+(ready?'cadOn':'')+'">Templa el arma conservando el original.</li></ol>'+
   '<p class="cadEffect">Filo visible y +1 de daño contra enemigos comunes en PvE. No afecta jefes ni PvP.</p>'+
   '<div class="cadActions">'+(ready?'<button data-cad-act="equip">Equipar mejora</button><button data-cad-act="track">Marcar siguiente tramo</button>':'<button data-cad-act="forge" '+(!owned||qty<2||!cadAt(id)?'disabled':'')+'>Forjar · 2 fragmentos</button>')+
   (id==="odran"&&owned?'<button data-cad-act="replay" '+(!cadAt(id)?'disabled':'')+'>Revancha de Odrán</button>':'')+'</div>'+
   '<p class="cadHint">'+(ready?r.nextName:!cadAt(id)?'Forja accesible junto a '+r.npc+'.':id==="aljibe"?'Para repetir: vuelve a entrar al Aljibe y derrota a los dos guardianes.':'Repite sin perder el botín de la misión.')+'</p></article>';
 };
 cadPanel.querySelector("#cadCards").innerHTML=["odran","aljibe"].map(card).join("");
 cadPanel.querySelector("#cadNotice").textContent=cadNotice;
 for(const b of cadPanel.querySelectorAll("[data-cad-act]"))b.onclick=async()=>{
  const id=b.closest("[data-cad]").dataset.cad,act=b.dataset.cadAct;
  if(act==="forge"&&cadGround(id)){
   const v=cadStore.craft(cadId(),id,{hasOriginal:cadHas(id)});
   cadNotice=v.kind==="crafted"?v.state.upgrade+" · Ya puedes equiparla.":v.kind==="already-crafted"?"El arma ya está forjada.":"No se pudo forjar; no se gastaron fragmentos.";
   cadRender(id);
  }
  if(act==="equip"){cadNotice=cadEquipWeapon(id)?"Mejora equipada en PvE.":"No se pudo equipar esta mejora.";cadRender(id);}
  if(act==="track")cadTrack(id);
  if(act==="replay")await cadStartOdran();
 };
}
function cadGround(id){return versionCadenaOk()&&cadAt(id);}
function versionCadenaOk(){return !!Qi&&!eA&&!it&&!_i&&!ui&&!Te&&pe.mode==="foot";}

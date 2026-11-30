/* Newen 18.66 — compact HUD and visible access to the existing friends service.
 * Original actors, saves, combat handlers and friendship codes are preserved.
 */
(function(root){'use strict';
if(root.Newen66UI)return;
const doc=document,html=doc.documentElement,$=id=>doc.getElementById(id);
html.classList.add('n66-ui');
const paths={
 menu:'M4 6h16M4 12h16M4 18h16',
 bag:'M5 8h14l1 13H4L5 8Zm3 0V6a4 4 0 0 1 8 0v2M8 13h8M8 17h8',
 shield:'m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Zm0 5v10m-4-5h8',
 friends:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-7.87a4 4 0 0 1 0 7.75',
 quest:'M6 3h12v18H6V3Zm3 4h6m-6 5h6m-6 5h3M3 5h3m-3 14h3',
 map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
 sword:'m14 3 7-1-1 7-12 12-5-5L14 3Zm-7 11 3 3M2 22l4-4m-3-5 8 8',
 magic:'m13 2-3 8H3l8 4-2 8 5-7 7 2-4-7 4-4-8 1V2Z',
 ultimate:'m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1 3-6Z',
 wave:'M2 16c3-8 8-9 13-4-2-5 1-9 5-9-2 4 1 5 2 8 2 6-3 10-9 10H2m1-1c4-7 8-7 11-3',
 paw:'M8 12c-2 3-5 3-5 6 0 4 6 2 9 2s9 2 9-2c0-3-3-3-5-6-2-3-6-3-8 0ZM4 5v3m5-6v4m6-4v4m5-1v3',
 hammer:'m14 3 7 7-4 4-7-7 4-4ZM3 20l8-9 3 3-8 9-3-3Zm5-16 2-2 4 1',
 shop:'M3 9h18l-2-6H5L3 9Zm2 0v12h14V9m-9 12v-7h4v7M3 9c0 4 4 4 4 0 0 4 5 4 5 0 0 4 5 4 5 0 0 4 4 4 4 0',
 stats:'M5 21V12h3v9H5Zm6 0V3h3v18h-3Zm6 0V8h3v13h-3Z',
 settings:'m10 2-1 3-3 1-3-1-2 4 3 2v3l-2 2 2 4 3-1 3 2 1 2h4l1-3 3-1 3 1 2-4-3-2v-3l2-2-2-4-3 1-3-2-1-2h-4ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
 save:'M4 3h13l4 4v14H3V3h1Zm3 0v6h9V3M7 21v-8h10v8',
 home:'m2 11 10-9 10 9M5 9v12h14V9m-10 12v-8h6v8',
 bolt:'m13 2-9 12h7l-1 8 10-13h-8l1-7Z',
 swap:'M3 7h16l-4-4m4 4-4 4M21 17H5l4-4m-4 4 4 4',
 full:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
 close:'m6 6 12 12M6 18 18 6',
 food:'M5 2v7m3-7v7M3 6h7m-4 3v13M19 2c-7 5-7 9 0 10V2Zm0 10v10'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.magic)+'"/></svg>';
const text=(node,value)=>{if(node&&node.textContent!==String(value))node.textContent=String(value);};
const playing=()=>typeof P!=='undefined'&&P&&state==='play'&&ov.hidden;
const blocked=()=>!playing()||(typeof newenMenuPaused==='function'&&newenMenuPaused());
const actions=[
 ['inventory','bag','Inventario'],['equip','shield','Equipo'],['quests','quest','Misiones'],
 ['friends','friends','Amigos'],['mounts','paw','Monturas'],['craft','hammer','Taller']
];
const tools=[['shop','shop','Tienda'],['pets','paw','Mascotas'],['stats','stats','Estadísticas'],['group','friends','Grupo'],['market','shop','Mercado'],['auto','bolt','Ataque automático'],['map','map','Mapa'],['graphics','settings','Gráficos'],['controls','settings','Controles'],['save','save','Guardar / importar'],['full','full','Pantalla completa'],['home','home','Volver al inicio']];
const button=(action,k,label,extra='')=>'<button type="button" data-n66-action="'+action+'" aria-label="'+label+'" '+extra+'>'+icon(k)+'<span>'+label+'</span></button>';
const hud=doc.createElement('div');hud.id='n66-hud';hud.hidden=true;
hud.innerHTML='<nav id="n66-rail" aria-label="Accesos de aventura">'+button('menu','menu','Menú')+button('inventory','bag','Inventario')+button('friends','friends','Amigos')+button('map','map','Mapa')+'</nav><button type="button" id="n66-quest" data-n66-action="quests" aria-label="Abrir misiones">'+icon('quest')+'<span><small>MISIÓN ACTIVA</small><strong></strong><em></em></span></button><div id="n66-combat" role="toolbar" aria-label="Poderes y combate"><div class="n66-skills">'+button('weapon','sword','Arma','data-key="1"')+button('skill','magic','Habilidad','data-key="Q"')+button('ultimate','ultimate','Definitiva','data-key="E"')+button('mountPower','wave','Montura','data-key="F"')+'</div>'+button('attack','sword','Atacar','data-key="Click" class="n66-attack"')+'</div>';
doc.body.appendChild(hud);
const startFriend=doc.createElement('button');startFriend.id='n66-start-friends';startFriend.type='button';startFriend.dataset.n66Action='friends';startFriend.innerHTML=icon('friends')+'<span>Amigos</span>';startFriend.hidden=true;doc.body.appendChild(startFriend);
let lastFocus=null,holdTimer=0,holdPointer=null,previousState='',lastActor=null;
function clearHold(){clearInterval(holdTimer);holdTimer=0;holdPointer=null;}
function closeLegacy(){
 root.newen250CloseMenu?.();
 if(typeof state!=='undefined'&&typeof P!=='undefined'&&P&&['inv','craft','shop','pets','stats','quests','camp','titles','achs','n250_menu'].includes(state)){
  root.newen250CloseMenu?.();ov.hidden=true;ov.classList.remove('newen-v94-open');state='play';
 }
 $('mobileActionTray')?.classList.remove('expanded');
}
function openFriends(){
 if(!root.NewenPvP?.openFriends){if(typeof say==='function')say('El menú de Amigos aún está cargando.');return;}
 clearHold();lastFocus=doc.activeElement;closeLegacy();root.NewenPvP.openFriends();decorateFriends();
 $('n330-add')?.focus({preventScroll:true});
}
function run(action){
 if(action==='friends')return openFriends();
 if(action==='menu'){clearHold();root.newen250OpenMenu?.();decorateMenu();return;}
 if(['attack','skill','ultimate','weapon','mountPower'].includes(action)){
  if(blocked())return;
  if(action==='attack'){want=1;return;}
  const target=$({skill:'bQ',ultimate:'bUltimate',weapon:'bWeaponSkill28',mountPower:'newenMountStrike'}[action]);
  if(target&&!target.disabled)target.click();abilitySync();return;
 }
 if((action==='shop'||action==='pets')&&typeof isUnlocked==='function'&&!isUnlocked(action)){
  if(typeof say==='function')say('Se desbloquea en nivel '+(action==='shop'?2:7),'#e4cc98');return;
 }
 closeLegacy();
 if(['inventory','equip','quests','craft','stats','shop','pets'].includes(action)){openMainPlayerMenu(action);return;}
 if(action==='map'){root.newen247OpenMap?.();return;}
 if(action==='group'){if(typeof mpPanel==='function')mpPanel();return;}
 if(action==='graphics'){const b=doc.createElement('button');b.dataset.openGraphics='';doc.body.appendChild(b);b.click();b.remove();return;}
 const id={mounts:'newenW2ChooseMount',market:'v76MarketButton',auto:'bU',controls:'controlConfigToggle',save:'newenSaveToggle',full:'newenFullscreenBtn',home:'newenBackHome'}[action];
 $(id)?.click();
}
doc.addEventListener('click',e=>{const b=e.target.closest?.('[data-n66-action]');if(!b||b.disabled)return;e.preventDefault();e.stopImmediatePropagation();run(b.dataset.n66Action);},true);
const attack=hud.querySelector('[data-n66-action="attack"]');
attack.addEventListener('pointerdown',e=>{if(blocked())return;e.preventDefault();e.stopPropagation();clearHold();holdPointer=e.pointerId;attack.setPointerCapture?.(e.pointerId);want=1;holdTimer=setInterval(()=>{if(blocked())clearHold();else want=1;},100);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])attack.addEventListener(event,clearHold);
root.addEventListener('blur',clearHold);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)clearHold();});
function decorateMenu(){
 const modal=$('newen250MainMenu');if(!modal||modal.hidden)return;
 const grid=modal.querySelector('.n250-grid');if(!grid||grid.dataset.n66)return;grid.dataset.n66='1';
 grid.innerHTML=actions.map(([a,k,l])=>button(a,k,l)).join('');
 const head=modal.querySelector('.n250-head strong');text(head,'NEWEN · TU AVENTURA');
 const sub=modal.querySelector('.n250-sub');text(sub,'Todo a mano. Más espacio para explorar.');
 const detail=doc.createElement('details');detail.className='n66-tools';detail.innerHTML='<summary>Servicios y ajustes <span>12 opciones</span></summary><div>'+tools.map(([a,k,l])=>button(a,k,l)).join('')+'</div>';
 grid.after(detail);
 for(const [key,level] of [['shop',2],['pets',7]]){const b=detail.querySelector('[data-n66-action="'+key+'"]');if(b&&typeof isUnlocked==='function'&&!isUnlocked(key)){b.disabled=true;b.title='Se desbloquea en nivel '+level;text(b.querySelector('span'),(key==='shop'?'Tienda':'Mascotas')+' · Nv '+level);}}
 const hero=modal.querySelector('.n250-hero');if(hero){const code=readFriends().code;hero.textContent=(typeof P!=='undefined'&&P?(P.name||'Héroe')+' · Nivel '+(P.lvl||1):'Newen Survival')+(code?' · Código '+code:'');}
 const close=modal.querySelector('.n250-close');if(close)close.innerHTML=icon('close');
}
function readFriends(){try{const d=JSON.parse(localStorage.getItem('newen330_friends')||'{}');return {code:/^[A-F0-9]{12}$/.test(d.code)?d.code:'',list:Array.isArray(d.list)?d.list:[]};}catch(_){return {code:'',list:[]};}}
function decorateInventory(){
 if(typeof ov==='undefined'||ov.hidden)return;
 const nav=ov.querySelector('.newen-rpg-tabs');
 if(nav&&!nav.querySelector('[data-n66-action="friends"]')){const b=doc.createElement('button');b.type='button';b.className='ui-item newen-rpg-tab n66-inventory-friends';b.dataset.n66Action='friends';b.setAttribute('aria-label','Amigos');b.innerHTML=icon('friends')+'<span>Amigos</span>';nav.appendChild(b);}
 const services=ov.querySelector('.n21-tools');if(services&&!services.dataset.n66){services.dataset.n66='1';services.open=false;}
}
function decorateFriends(){
 const modal=$('n329-modal'),input=$('n330-add');if(!modal||!input)return;
 modal.classList.add('n66-friends');
 const title=modal.querySelector('header h2');text(title,'Amigos');
 const intro=$('n329-body')?.firstElementChild;if(intro?.tagName==='P')intro.classList.add('n66-friends-intro');
 const code=$('n330-code');code?.closest('article')?.classList.add('n66-friend-code');
 input.closest('article')?.classList.add('n66-add-friend');
 input.placeholder='Ej.: A1B2C3D4E5F6';input.setAttribute('aria-label','Código de tu amigo');input.spellcheck=false;input.autocapitalize='characters';
 if(!input.dataset.n66){input.dataset.n66='1';input.addEventListener('input',()=>{input.value=input.value.toUpperCase().replace(/[\s-]/g,'');input.removeAttribute('aria-invalid');});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();modal.querySelector('[data-friend="add"]')?.click();}});}
 const add=modal.querySelector('[data-friend="add"]');if(add){add.classList.add('n66-primary');add.setAttribute('aria-label','Añadir amigo por código');}
 const copy=modal.querySelector('[data-friend="copy"]');if(copy)copy.setAttribute('aria-label','Copiar mi código de amistad');
 const header=modal.querySelector('header');if(header&&!header.querySelector('.n66-social-kicker')){const small=doc.createElement('small');small.className='n66-social-kicker';small.textContent='CONEXIÓN SOCIAL · DESDE MUNDO 1';title?.before(small);}
 const status=$('n330-status');if(status)status.setAttribute('role','status');
 if(status&&!status.dataset.n66Wait){status.dataset.n66Wait='1';setTimeout(()=>{if(status.isConnected&&/^Conectando/.test(status.textContent))status.textContent='La conexión está tardando. Puedes guardar códigos y pulsar Reconectar para los duelos.';},10000);}
 for(const row of $('n330-list')?.querySelectorAll('article')||[]){const name=row.querySelector('b'),code=row.querySelector('small')?.textContent;if(name&&code&&name.textContent===code)name.textContent='Amigo · '+code.slice(-4);}
 if(!$('n330-list')?.querySelector('article'))$('n330-list')?.classList.add('n66-friends-empty');else $('n330-list')?.classList.remove('n66-friends-empty');
}
const abilities=[['weapon','bWeaponSkill28','Arma','sword'],['skill','bQ','Habilidad','magic'],['ultimate','bUltimate','Definitiva','ultimate'],['mountPower','newenMountStrike','Montura','wave']];
function abilitySync(){
 if(!playing())return;
 for(const [action,id,label] of abilities){
  const b=hud.querySelector('[data-n66-action="'+action+'"]'),old=$(id);
  const riding=typeof newenIsRiding==='function'&&newenIsRiding();
  const weaponAvailable=typeof aw==='function'&&aw()&&root.Newen28WeaponSkills?.profile(aw())&&!riding&&gw!==3&&!(typeof room!=='undefined'&&room)&&!(typeof coopRun!=='undefined'&&coopRun)&&!root.__newenTutorialPractice;
  b.hidden=action==='mountPower'?!riding:action==='weapon'?!weaponAvailable:false;
  const weaponSeconds=Number((old?.querySelector('.n239-lbl')?.textContent||'').match(/(\d+)\s*s/)?.[1])||0;
  const cd=action==='skill'?P.skillCd:action==='ultimate'?P.ultimateCd:action==='mountPower'?P.mountCd:weaponSeconds*60;
  const remaining=Math.max(0,Number(cd)||0);b.disabled=!!old?.disabled||remaining>0;
  b.classList.toggle('n66-cooling',remaining>0);b.style.setProperty('--n66-cool',Math.min(100,remaining/(action==='ultimate'?1800:action==='mountPower'?480:180)*100)+'%');
  b.dataset.cd=remaining?Math.ceil(remaining/60)+'':'';
  let name=label;if(action==='mountPower')name=root.Newen65Mounts?.configs[P.tribeMount]?.name||label;
  b.title=name+(remaining?' · '+Math.ceil(remaining/60)+' s':'')+' · '+b.dataset.key;
  b.setAttribute('aria-label',b.title);text(b.querySelector('span'),action==='mountPower'?'Montura':label);
 }
 const attack=hud.querySelector('[data-n66-action="attack"]');attack.dataset.auto=String(typeof auto!=='undefined'&&auto);attack.title=typeof auto!=='undefined'&&auto?'Atacar · Ataque automático activado':'Atacar · Click';
 const q=$('newen261Quest'),title=q?.querySelector('.n261-title')?.textContent||'',progress=q?.querySelector('.n261-progress')?.textContent||'';
 const quest=$('n66-quest');quest.hidden=!title;text(quest.querySelector('strong'),title);text(quest.querySelector('em'),progress);
 quest.title=title+' · '+(q?.querySelector('.n261-task')?.textContent||'Ver misiones');
}
function tick(){
 // Several older skins use selectors with 12+ repeated IDs. Hide only their
 // visual controls inline; the nodes and original action handlers remain live.
 for(const id of ['mobileMenuToggle','mobileCombatButtons','mobileActionTray']){const el=$(id);if(el&&el.style.getPropertyValue('display')!=='none')el.style.setProperty('display','none','important');}
 const pad=$('pad'),touch=matchMedia('(pointer:coarse),(max-width:900px)').matches;if(pad){pad.hidden=!touch;const display=touch?'block':'none';if(pad.style.getPropertyValue('display')!==display)pad.style.setProperty('display',display,'important');}
 const live=!!playing(),pause=live&&typeof newenMenuPaused==='function'&&newenMenuPaused();
 hud.hidden=!live||pause;html.classList.toggle('n66-playing',live);startFriend.hidden=!(typeof state!=='undefined'&&state==='start');
 if(!live)clearHold();
 if(previousState!==state||lastActor!==(typeof P==='undefined'?null:P)){
  previousState=state;lastActor=typeof P==='undefined'?null:P;
  if(live){const map=$('newen124map');if(map&&!map.dataset.n66Initial){map.dataset.n66Initial='1';if(!map.classList.contains('nm-collapsed')&&matchMedia('(max-height:500px)').matches)$('newen124toggle')?.click();}}
 }
 abilitySync();decorateMenu();decorateFriends();decorateInventory();
 const autoButton=$('newen250MainMenu')?.querySelector('[data-n66-action="auto"]');if(autoButton){autoButton.setAttribute('aria-pressed',String(typeof auto!=='undefined'&&auto));text(autoButton.querySelector('span'),typeof auto!=='undefined'&&auto?'Automático: activado':'Automático: desactivado');}
}
root.addEventListener('keydown',e=>{
 const friends=$('n329-modal')?.classList.contains('n66-friends')?$('n329-modal'):null;
 if(e.key==='Escape'&&friends){e.preventDefault();e.stopImmediatePropagation();friends.querySelector('[data-tab="close"]')?.click();lastFocus?.focus?.({preventScroll:true});return;}
 if(e.key==='Tab'){
  const modal=friends||(!$('newen250MainMenu')?.hidden?$('newen250MainMenu'):null);if(!modal)return;
  const list=[...modal.querySelectorAll('button:not(:disabled),input,select,summary,[tabindex="0"]')].filter(el=>!el.hidden&&el.getClientRects().length);
  if(!list.length)return;const first=list[0],last=list[list.length-1];
  if(e.shiftKey&&(doc.activeElement===first||!modal.contains(doc.activeElement))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(doc.activeElement===last||!modal.contains(doc.activeElement))){e.preventDefault();first.focus();}
 }
},true);
// Stop game shortcuts at the document bubble phase; the input still receives
// its own Enter handler, editing shortcuts and normal text input first.
doc.addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')||e.target?.isContentEditable)e.stopPropagation();});
const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.attributeName==='hidden')){queueMicrotask(()=>{decorateMenu();decorateFriends();});}});
const menu=$('newen250MainMenu');if(menu)observer.observe(menu,{childList:true,subtree:false,attributes:true,attributeFilter:['hidden']});
const bodyObserver=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1&&n.id==='n329-modal'){decorateFriends();observer.observe(n,{childList:true,subtree:true});}});bodyObserver.observe(doc.body,{childList:true});
setInterval(tick,150);root.addEventListener('resize',tick,{passive:true});
root.Newen66UI={version:'317.18.66',openFriends,openMenu:()=>run('menu'),run,tick,icon,readFriends};tick();
})(window);

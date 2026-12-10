(function(root){
'use strict';
if(root.newen332Dungeons)return;
if(typeof drawEnt!=='function')return;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const dist=(a,b)=>Math.hypot((a?.x||0)-(b?.x||0),(a?.y||0)-(b?.y||0));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.random()*(b-a);
const saySafe=(m,c)=>{ try{ say&&say(m,c); }catch(_){ } };
const bannerSafe=(a,b,c)=>{ try{ banner&&banner(a,b,c); }catch(_){ } };
const saveSafe=()=>{ try{ save&&save(); }catch(_){ } };
const store=it=>storeItem(it);
const WORLD_POS={submundo:{world:0,x:1360,y:820},elite:{world:0,x:1650,y:820}};
const EXPLORE_POS={submundo:{x:900,y:2800},elite:{x:11550,y:3150}};
const ARENAS={
  submundo:{cx:2800,cy:1650,rx:820,ry:540,accent:'#ff6a1f',name:'Camino al submundo'},
  elite:{cx:2800,cy:1650,rx:880,ry:560,accent:'#9a7bff',name:'Soldados élites'}
};
const DIFFS={
  normal:{key:'normal',name:'Normal',lvl:20,hp:1.0,dmg:1.0,reward:1.0,color:'#d9f7c2'},
  hard:{key:'hard',name:'Difícil',lvl:60,hp:2.2,dmg:1.8,reward:1.18,color:'#ffe3a1'},
  inferno:{key:'inferno',name:'Infierno',lvl:90,hp:4.2,dmg:2.7,reward:1.4,color:'#ffb0b0'}
};
const SPRITES={
  infernal_warrior:{file:'assets/newen332_infernal_warrior.webp',name:'Guerrero infernal',set:'infernal_warrior',scale:1.18,speed:.95,title:'Heraldo del Submundo',back:'capa',weapon:'del Submundo',aura:'#ff7a1f'},
  infernal_lord:{file:'assets/newen332_infernal_lord.webp',name:'Señor infernal',set:'infernal_lord',scale:1.26,speed:.88,title:'Señor del Submundo',back:'capa',weapon:'del Averno',aura:'#ff5619'},
  infernal_maiden:{file:'assets/newen332_infernal_maiden.webp',name:'Guerrera infernal',set:'infernal_maiden',scale:1.14,speed:1.02,title:'Dama del Abismo Ígneo',back:'capa',weapon:'de la Llama',aura:'#ff6a2f'},
  crimson_maiden:{file:'assets/newen332_crimson_maiden.webp',name:'Guerrera de energía roja',set:'crimson_maiden',scale:1.11,speed:1.05,title:'Centella Carmesí',back:'alas',weapon:'Carmesí',aura:'#ff3b55'},
  purple_dragon:{file:'assets/newen332_purple_dragon.webp',name:'Guerrero dragón púrpura',set:'purple_dragon',scale:1.14,speed:1.0,title:'Dominador del Dragón Negro',back:'alas',weapon:'del Dragón Negro',aura:'#a36cff'},
  purple_elite:{file:'assets/newen332_purple_elite.webp',name:'Héroe élite púrpura',set:'purple_elite',scale:1.12,speed:1.03,title:'Centinela Élite',back:'alas',weapon:'del Eclipse',aura:'#9b66ff'},
  abyss_knight:{file:'assets/newen332_abyss_knight.webp',name:'Caballero esquelético abisal',set:'abyss_knight',scale:1.13,speed:.94,title:'Caballero del Abismo',back:'capa',weapon:'Abisal',aura:'#9b7bff'},
  abyss_king:{file:'assets/newen332_abyss_king.webp',name:'Rey abisal nigromante',set:'abyss_king',scale:1.24,speed:.80,title:'Rey Abisal',back:'alas',weapon:'del Rey Abisal',aura:'#a96dff'},
  dark_warrior:{file:'assets/newen332_dark_warrior.webp',name:'Guerrero oscuro',set:'dark_warrior',scale:1.12,speed:1.0,title:'Guardián Oscuro',back:'capa',weapon:'Sombría',aura:'#7d65f5'},
  elite_maiden:{file:'assets/newen332_elite_maiden.webp',name:'Guerrera élite púrpura',set:'elite_maiden',scale:1.12,speed:1.02,title:'Valquiria Élite',back:'alas',weapon:'Púrpura',aura:'#a56cff'}
};
const DUNGEONS={
  submundo:{
    key:'submundo', name:'Camino al submundo', portalStyle:'lava', world:WORLD_POS.submundo.world, portal:WORLD_POS.submundo,
    stages:[
      {name:'Avanzada ígnea', spawns:[{key:'infernal_warrior',tier:1,count:1,hp:1.10,dmg:1.05},{key:'crimson_maiden',tier:0,count:2,hp:.88,dmg:.90}]},
      {name:'Guardia del abismo', spawns:[{key:'infernal_maiden',tier:1,count:1,hp:1.14,dmg:1.12},{key:'abyss_knight',tier:1,count:1,hp:.92,dmg:.96},{key:'infernal_warrior',tier:0,count:1,hp:.92,dmg:.96}]},
      {name:'Cámara del señor', spawns:[{key:'infernal_warrior',tier:2,count:1,hp:1.35,dmg:1.18},{key:'infernal_lord',tier:1,count:1,hp:1.08,dmg:1.10}]}
    ]
  },
  elite:{
    key:'elite', name:'Soldados élites', portalStyle:'crystal', world:WORLD_POS.elite.world, portal:WORLD_POS.elite,
    stages:[
      {name:'Vanguardia púrpura', spawns:[{key:'purple_elite',tier:1,count:1,hp:1.08,dmg:1.05},{key:'elite_maiden',tier:0,count:2,hp:.90,dmg:.90}]},
      {name:'Guardia abisal', spawns:[{key:'dark_warrior',tier:1,count:1,hp:1.15,dmg:1.10},{key:'purple_dragon',tier:0,count:2,hp:.95,dmg:1.0}]},
      {name:'Consejo oscuro', spawns:[{key:'abyss_king',tier:2,count:1,hp:1.35,dmg:1.24},{key:'purple_dragon',tier:1,count:1,hp:1.10,dmg:1.12},{key:'elite_maiden',tier:1,count:1,hp:1.0,dmg:1.0}]}
    ]
  }
};
const imgs={};
function enemyImage(k){if(!SPRITES[k])return null;if(!imgs[k]){const im=new Image();im.decoding='async';im.src=SPRITES[k].file;imgs[k]=im;}return imgs[k];}
function ready(k){const im=enemyImage(k);return !!(im&&im.complete&&im.naturalWidth>0);}
function frameForPose(pose,phase,key){phase=clamp(phase,0,1); const t=Math.min(7,Math.floor(phase*8)); const long=key==='infernal_maiden'; switch(pose){
  case 'walk': case 'run': return {row:1,col:t};
  case 'attack': case 'weapon': return {row:long?4:2,col:t};
  case 'skill': case 'ulti': return {row:long?5:4,col:t};
  case 'hurt': return {row:long?6:5,col:Math.min(2,t)};
  case 'dead': return {row:long?7:5,col:6+Math.min(1,t%2)};
  default: return {row:0,col:t};
 }}
 function drawSheetFrame(ctx,key,pose,phase,size=168,face=1,alpha=1){
   const im=enemyImage(key); if(!ready(key)) return false;
   const f=frameForPose(pose,phase,key), cw=im.naturalWidth/8, ch=im.naturalHeight/(key==='infernal_maiden'?8:6);
   ctx.save(); ctx.globalAlpha*=alpha; ctx.scale(face,1); ctx.drawImage(window.Newen18135Actors?.source(im)||im,f.col*cw,f.row*ch,cw,ch,-size/2,-size*.78,size,size); ctx.restore(); return true;
 }
 if(typeof BOSS==='object'&&BOSS){
   for(const [k,v] of Object.entries(SPRITES)) if(!BOSS[k]) BOSS[k]={n:v.name,a:'human_boss',c:v.aura,bc:v.aura,hc:'#f4e8e0',ec:v.aura,s:v.speed,tier:2};
 }
 if(typeof BOSS_ELEMENT==='object'&&BOSS_ELEMENT){for(const [k,v] of Object.entries(SPRITES))BOSS_ELEMENT[k]=v.aura.startsWith('#ff')?'fuego':'sombra';}
 if(typeof BT==='object'&&BT){
   for(const [k,v] of Object.entries(SPRITES)) if(!BT[k]) BT[k]=v.title;
 }
 let actionBtn=document.getElementById('n332Action');
 if(!actionBtn){
   actionBtn=document.createElement('button');
   actionBtn.id='n332Action'; actionBtn.hidden=true;
   actionBtn.style.cssText='position:fixed;left:50%;top:112px;bottom:auto;transform:translateX(-50%);z-index:76;padding:8px 12px;border-radius:12px;border:1px solid #e2c486;background:rgba(17,28,40,.96);color:#fff5d2;font:700 14px system-ui;box-shadow:0 10px 28px rgba(0,0,0,.35);cursor:pointer';
   document.body.appendChild(actionBtn);
 }
 const stageHUD=document.createElement('div');stageHUD.id='n1888Stage';stageHUD.hidden=true;stageHUD.setAttribute('role','status');document.body.appendChild(stageHUD);
 let modal=document.getElementById('n332Modal');
 function modalClose(){ document.getElementById('n332Modal')?.remove(); modal=null; if(state==='dialog')state='play'; }
 function modalOpen(html){ modalClose(); modal=document.createElement('div'); modal.id='n332Modal'; modal.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:rgba(4,10,18,.76);z-index:2147483001;padding:14px'; modal.innerHTML=html; document.body.appendChild(modal); state='dialog'; }
 document.addEventListener('click',ev=>{
   const t=ev.target; if(!(t instanceof HTMLElement)) return;
   if(t.closest('[data-n332-close]')){ modalClose(); return; }
   const act=t.getAttribute('data-n332-enter'); if(act){ const [d,df]=act.split(':'); modalClose(); enterDungeon(d,df); return; }
 });
 let run=null;const itemArt=new Map();function rewardArt(key,slot){const k=key+'_'+slot;if(!itemArt.has(k)){const im=new Image();im.src='assets/newen332_icon_'+k+'.webp';itemArt.set(k,im);}return itemArt.get(k);}
 function portalEntity(key){ const d=DUNGEONS[key]; return d&&Array.isArray(ent)&&ent.find(e=>e.t==='n332Portal'&&e.n332Key===key); }
 function refreshPortals(){
   if(run||root.newen227Dungeon||root.newen234CaveState?.inside||!P||!Array.isArray(ent)||state!=='play') return;
   for(const d of Object.values(DUNGEONS)){
     if(gw!==d.world) continue;
     let portal=ent.find(e=>e.t==='n332Portal'&&e.n332Key===d.key);
     const explorer=root.Newen18136Explore;
     if(explorer&&(!portal||!portal.n18136Site)){
       const preferred=EXPLORE_POS[d.key],towns=root.Newen1882Villages?.towns?.()||[];
       const safe=p=>explorer.land(p,45)&&explorer.land({x:p.x+90,y:p.y+40},25)&&!towns.some(t=>Math.abs(p.x-t.x)<t.w+180&&Math.abs(p.y-t.y)<t.h+180)&&!ent.some(e=>e!==portal&&(e.t==='portal'||e.t==='n332Portal'||e.t==='n375Gate'||e.newen234Gate||e.newen302Door)&&dist(e,p)<600);
       let pos=null;
       for(let i=0;i<48;i++){const a=i*2.3999632297,r=i===0?0:150+Math.sqrt(i)*85,p={x:Math.round(preferred.x+Math.cos(a)*r),y:Math.round(preferred.y+Math.sin(a)*r)};if(safe(p)){pos=p;break;}}
       if(!pos&&d.key==='elite'&&safe({x:4650,y:1800}))pos={x:4650,y:1800};
       if(pos){d.portal.x=pos.x;d.portal.y=pos.y;if(portal){portal.x=pos.x;portal.y=pos.y;}}
       if(portal)portal.n18136Site=true;
     }
     if(!portal) ent.push({t:'n332Portal',n332Key:d.key,x:d.portal.x,y:d.portal.y,cd:0,n18136Site:!!explorer});
   }
 }
 function nearbyPortal(){ if(!P||!Array.isArray(ent)||run||root.newen227Dungeon||state!=='play') return null; return ent.find(e=>e.t==='n332Portal'&&dist(P,e)<120)||null; }
 function nearbyExit(){ if(!run||!P||!Array.isArray(ent)||state!=='play') return null; return ent.find(e=>e.t==='n332Exit'&&dist(P,e)<120)||null; }
 function openPortalMenu(key){ const d=DUNGEONS[key]; if(!d||!P) return; modalOpen(`<section style="width:min(660px,100%);max-height:calc(100dvh - 28px);overflow:auto;border:1px solid #b99966;border-radius:18px;background:#132336;color:#e8f4ff;padding:18px;font:14px/1.45 system-ui"><header style="display:flex;justify-content:space-between;gap:12px;align-items:center"><div><small style="color:#ffdca0">MAZMORRA</small><h2 style="margin:4px 0 0;color:#fff0c5">${d.name}</h2></div><button data-n332-close style="border:1px solid #a98b58;border-radius:10px;background:#25394d;color:#fff;padding:9px 12px;cursor:pointer">Cerrar</button></header><p style="color:#cfe8ff">Portales inspirados en tus referencias y una caverna grande para el combate. El botín de cada miniboss o jefe suelta <b>1 pieza al azar</b>: <b>skin del traje</b>, <b>espalda mítica</b> o <b>arma mítica</b>.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">${Object.values(DIFFS).map(df=>`<article style="border:1px solid #42627c;border-radius:14px;padding:14px;background:#1b3046"><h3 style="margin:0 0 6px;color:${df.color}">${df.name}</h3><p style="margin:0 0 10px">Nivel requerido: <b>${df.lvl}</b></p><p style="margin:0 0 10px">Escala: HP x${df.hp.toFixed(1)} · Daño x${df.dmg.toFixed(1)}</p><button ${P.lvl<df.lvl?'disabled':''} data-n332-enter="${d.key}:${df.key}" style="width:100%;border:1px solid #d5b071;border-radius:10px;background:#355069;color:#fff7da;padding:11px 12px;font-weight:700;cursor:pointer">Entrar</button></article>`).join('')}</div><p style="margin-top:12px;color:#ffd59e">Dentro encontrarás minibosses y jefes ajustados para esta mazmorra.</p></section>`);
 }
 actionBtn.addEventListener('click',()=>{ const p=nearbyPortal(); if(p) openPortalMenu(p.n332Key); else if(run&&state==='play') leaveDungeon(); });
 function backupState(){ return {gw:gw, ent:ent, drops:drops, projectiles:projectiles, zaps:zaps, pet:pet, terrainFx:terrainFx, enemyShots:Array.isArray(enemyShots)?enemyShots.slice():[], fxs:Array.isArray(fxs)?fxs.slice():[], fl:Array.isArray(fl)?fl.slice():[], pos:{x:P.x,y:P.y,fx:P.fx,fy:P.fy}, dungeon:root.newen227Dungeon}; }
 function enterDungeon(key,diffKey,quick=false){
   if(run||!P||state!=='play'||root.newen227Dungeon||root.newen234CaveState?.inside||!DUNGEONS[key]||!DIFFS[diffKey]) return;
   const bridge=root.Newen18261Crossover,cross=!!bridge?.claim(key,diffKey);
   if(!cross&&bridge&&!bridge.home('native',P)){saySafe('Expediciones de otra facción: nivel 100 y solo dificultad Infierno.','#ffd6a2');return;}
   if(room){saySafe('Disponible en modo individual.','#ffd6a2');return;}
   if(root.Newen1875Subsoil?.active?.()||(!cross&&gw!==DUNGEONS[key].world))return;
   if(!cross){if(quick){if(!(P.n332Clears?.[key+':'+diffKey]>0))return;}
   else if(dist(P,DUNGEONS[key].portal)>140)return;}
   const diff=DIFFS[diffKey], dun=DUNGEONS[key];
   if((Number(P.lvl)||1)<diff.lvl){ saySafe('🔒 Necesitas nivel '+diff.lvl+' para entrar en '+dun.name,'#ff8080'); return; }
   run={key,diff:diffKey,cross,quick:!!quick,dun,arena:ARENAS[key],stage:-1,delay:0,nextStage:0,finished:false,backup:backupState(),granted:0};
   root.newen227Dungeon={to:key,n332:true};
   ent=[]; drops=[]; projectiles=[]; zaps=[]; pet=null; terrainFx=null;
   if(Array.isArray(enemyShots)) enemyShots.length=0;
   if(Array.isArray(fxs)) fxs.length=0;
   if(Array.isArray(fl)) fl.length=0;
   P.x=run.arena.cx; P.y=run.arena.cy+235; P.fx=0; P.fy=-1;
   ent.push({t:'n332Exit',x:run.arena.cx-run.arena.rx+120,y:run.arena.cy+run.arena.ry-60,cd:0});
   if(typeof cam==='object'){ cam.x=clamp(P.x-W/2,0,WW-W); cam.y=clamp(P.y-H/2,0,WH-H); }
   if(typeof want!=='undefined') want=0;
   if(typeof joy==='object'){ joy.x=0; joy.y=0; }
   spawnStage(0);
   // Difficulty is shown in the compact stage HUD instead of a second center banner.
   saySafe('🌀 Entraste en '+dun.name+' · Dificultad '+diff.name,'#ffd7a0');
   return true;
 }
 function leaveDungeon(reason='leave'){
   if(!run||!P) return false;
   const b=run.backup, pos=b.ent.find(e=>e.t==='n332Portal'&&e.n332Key===run.key)||WORLD_POS[run.key];
   ent=b.ent; drops=b.drops; projectiles=b.projectiles; zaps=b.zaps; pet=b.pet; terrainFx=b.terrainFx;
   if(Array.isArray(enemyShots)){ enemyShots.length=0; b.enemyShots.forEach(v=>enemyShots.push(v)); }
   if(Array.isArray(fxs)){ fxs.length=0; b.fxs.forEach(v=>fxs.push(v)); }
   if(Array.isArray(fl)){ fl.length=0; b.fl.forEach(v=>fl.push(v)); }
   const returnSite={x:pos.x+90,y:pos.y+40};const returnOriginal=run.cross||run.quick||!!root.Newen18136Explore;
   P.x=returnOriginal?b.pos.x:returnSite.x; P.y=returnOriginal?b.pos.y:returnSite.y; P.fx=b.pos.fx; P.fy=b.pos.fy;
   root.newen227Dungeon=b.dungeon||null;
   run=null; modalClose(); actionBtn.hidden=true;stageHUD.hidden=true; state='play';ov.hidden=true;want=0;joy.x=joy.y=0;for(const k of Object.keys(keys))keys[k]=0;cam.x=cl(P.x-W/2,0,WW-W);cam.y=cl(P.y-H/2,0,WH-H);
   saySafe(reason==='win'?'🏆 Mazmorra completada. Regresaste a la superficie.':'↩ Saliste de la mazmorra.','#d8f6ff');
   saveSafe(); return true;
 }
 function enemyLevel(base,stageIndex,bonus=0){ return base+stageIndex*5+bonus; }
 function spawnStage(index){
   if(!run) return; const plan=run.dun.stages[index]; if(!plan) return;
   run.stage=index; run.delay=0; run.nextStage=index+1; run.finished=false;
   const diff=DIFFS[run.diff], center=run.arena;
   let n=0;
   plan.spawns.forEach(sp=>{
     for(let i=0;i<(sp.count||1);i++){
       const lvl=enemyLevel(diff.lvl,index,sp.bonusLvl||0);
       const e=typeof mk==='function'?mk(sp.key,Math.max(1,lvl-(gw||0)*3),sp.tier||0):{t:'mob',k:sp.key,lvl:lvl,tier:sp.tier||0,hp:100,mhp:100,dmg:10,sp:1,sz:1,cd:0,hit:0,spawn:0,zc:140};
       const sprite=SPRITES[sp.key]||SPRITES.infernal_warrior;
       e.t='mob'; e.k=sp.key; e.lvl=lvl; e.tier=sp.tier||0; e.sex='h'; e.n332Encounter=true; e.n332Set=sprite.set; e.n332Def=sp.key;
       e.newen332Stage=index; e.n332Boss=sp.tier>0; e.spawn=50+n*7; e.cd=35; e.zc=160; e.x=center.cx+rnd(-240,240); e.y=center.cy-260+rnd(-25,25);
       e.sz=(sp.tier===2?1.55:sp.tier===1?1.30:1.05)*(sprite.scale||1); e.sp=(sprite.speed||1)*(sp.tier===2?.95:1);
       e.mhp=Math.round((Number(e.mhp)||90)*(diff.hp||1)*(sp.hp||1)); e.hp=e.mhp;
       e.dmg=(Number(e.dmg)||8)*(diff.dmg||1)*(sp.dmg||1);
       ent.push(e); n++;
     }
   });
   stageHUD.textContent=run.dun.name+' · '+DIFFS[run.diff].name+' · '+(index+1)+'/'+run.dun.stages.length;stageHUD.title=plan.name;stageHUD.hidden=false;
   saySafe('⚔ '+plan.name,'#ffd6a2');
 }
 function makeWeapon(theme){
   const R=root.Newen27Rules; if(R&&P){
     const id=(R.identity&&R.identity(P))||P.k||'m', allowed=(R.profiles?.[id]?.[5]||['espada']);
     const preferred=theme.set.includes('abyss_king')?['baston','cetro']:theme.set.includes('infernal_warrior')?['hacha','mandoble','espada']:['espada','mandoble','espada_corta','daga'];const kind=preferred.find(k=>allowed.includes(k))||allowed[0];
     const it=R.make(id,'w',kind,4,1);
     return {...it,n:`Arma mítica ${theme.weapon}`,g:4,lvl:1,b:Math.round((Number(it.b)||12)*1.1+DIFFS[run.diff].lvl*.65),n332Weapon:theme.set,origin:'mazmorra',element:run?.key==='submundo'?'fuego':'sombra'};
   }
   return {n:`Arma mítica ${theme.weapon}`,s:'w',k:'espada',b:30,g:4,lvl:1,type:'weapon',origin:'mazmorra'};
 }
 function rewardItem(setId){
   const theme=Object.values(SPRITES).find(v=>v.set===setId)||SPRITES.infernal_warrior;
   const list=[
     {n:`Skin de ${theme.name}`,s:'b',k:'peto',b:Math.round(9+DIFFS[run.diff].lvl*.28),g:4,lvl:1,type:'armor',origin:'mazmorra',n332Skin:setId},
     {n:`Espalda mítica de ${theme.name}`,s:'a',k:theme.back||'capa',b:Math.round(5+DIFFS[run.diff].lvl*.19),g:4,lvl:1,type:'back',origin:'mazmorra',n332Aura:theme.aura,n332Back:setId},
     makeWeapon(theme)
   ];
   return pick(list);
 }
 function rewardKill(e){ if(!run||!e?.n332Boss||e.n332Rewarded) return; e.n332Rewarded=true; const it=rewardItem(e.n332Set); store(it); saySafe('✦ Botín de mazmorra: '+it.n+' (1 de 3 al azar)','#ffe4aa'); run.granted=(run.granted||0)+1; }
 function tickDungeon(){
   refreshPortals();
   const p=nearbyPortal(), ex=nearbyExit();
   if(p){ actionBtn.hidden=false; actionBtn.textContent='🌀 Entrar a '+DUNGEONS[p.n332Key].name; }
   else if(ex||run&&state==='play'){ actionBtn.hidden=false; actionBtn.textContent='↩ Salir';actionBtn.setAttribute('aria-label','Salir de la mazmorra'); }
   else actionBtn.hidden=true;
   stageHUD.hidden=!(run&&state==='play');if(!run||p)actionBtn.setAttribute('aria-label',actionBtn.textContent);
   if(!run||!P||state!=='play') return;
   P.x=clamp(P.x,run.arena.cx-run.arena.rx+40,run.arena.cx+run.arena.rx-40);
   P.y=clamp(P.y,run.arena.cy-run.arena.ry+120,run.arena.cy+run.arena.ry-30);
   const ux=(P.x-run.arena.cx)/(run.arena.rx-45),uy=(P.y-run.arena.cy)/(run.arena.ry-55),r=Math.hypot(ux,uy);if(r>1){P.x=run.arena.cx+ux/r*(run.arena.rx-45);P.y=run.arena.cy+uy/r*(run.arena.ry-55);}
   const alive=ent.filter(e=>e.t==='mob'&&e.n332Encounter&&!e.dead&&e.hp>0);
   if(!alive.length){
     if(run.stage<run.dun.stages.length-1){ if(!run.delay){ run.delay=90; saySafe('Oleada despejada. Se acerca el siguiente grupo...','#d2ecff'); } else if(--run.delay<=0) spawnStage(run.stage+1); }
     else if(!run.finished){ run.finished=true; if(run.cross)root.Newen18261Crossover?.complete(run.key);else{P.n332Clears=P.n332Clears||{};const clearKey=run.key+':'+run.diff;P.n332Clears[clearKey]=(P.n332Clears[clearKey]||0)+1;} bannerSafe('a','¡Mazmorra completada!',`${run.dun.name} · ${DIFFS[run.diff].name}`); saySafe('🏆 Completaste '+run.dun.name+' en '+DIFFS[run.diff].name,'#ffe08c'); leaveDungeon('win'); }
   }
 }
 const oldUpdate=typeof update==='function'?update:null;
 if(oldUpdate) update=function(){ const r=oldUpdate.apply(this,arguments); tickDungeon(); return r; };
 const oldKill=typeof onKill==='function'?onKill:null;
 if(oldKill) onKill=function(e){ if(!run||!e?.n332Encounter)return oldKill.apply(this,arguments);if(e.n332Handled)return;e.n332Handled=true;e.dead=1; kills++;if(e.tier===2)P.bossesDefeated=(P.bossesDefeated||0)+1;else if(e.tier===1)P.minibossesDefeated=(P.minibossesDefeated||0)+1;rewardKill(e);P.cu=(P.cu||0)+Math.round(e.lvl*(e.tier===2?8:e.tier===1?3:1));gainXp(Math.round((6+e.lvl*1.5)*[1,7,18][e.tier]),'combat');saveSafe(); };
 const oldArena=root.newen227PaintArena;root.newen227PaintArena=function(){if(!run)return oldArena.apply(this,arguments);return root.newen321Caves.paint(x,run.key==='submundo'?'volcanic':'night',run.arena.cx,run.arena.cy,run.arena.rx,run.arena.ry,332,true);};
 const baseDie=die;die=function(){if(!run)return baseDie.apply(this,arguments);P.hp=maxHp();leaveDungeon('defeat');saySafe('Derrota. Puedes volver a intentar la mazmorra.','#ff9c83');};
 const baseArea=newenCombatAreaAt;newenCombatAreaAt=function(){return run?null:baseArea.apply(this,arguments);};
 const baseHorde=newenHordeStep;newenHordeStep=function(){if(!run)return baseHorde.apply(this,arguments);};
 const baseVillage=newenVillageInside;newenVillageInside=function(){return run?false:baseVillage.apply(this,arguments);};
 const baseMountain=newen189MountainStep;newen189MountainStep=function(){if(!run)return baseMountain.apply(this,arguments);};
 const baseDefense=newenVillageDefense;newenVillageDefense=function(){if(!run)return baseDefense.apply(this,arguments);};
 const baseTower=towerStep;towerStep=function(){if(!run)return baseTower.apply(this,arguments);};
 function label(ctx,text,px,py,c='#fff3cf'){ ctx.save(); ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='#0d1520'; ctx.strokeText(text,px,py); ctx.fillStyle=c; ctx.fillText(text,px,py); ctx.restore(); }
 const portalImgs={};for(const k of ['crystal','lava']){const im=new Image();im.src='assets/newen332_portal_'+k+'.webp';portalImgs[k]=im;}
 function drawPortalArt(e,k){const im=portalImgs[k];if(!im?.complete||!im.naturalWidth)return false;const ctx=x,px=e.x-cam.x,py=e.y-cam.y,h=k==='crystal'?164:146,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,px-w/2,py-h+9,w,h);if(!root.newen253Capture)label(ctx,DUNGEONS[e.n332Key].name,px,py-h-3,'#ffe2aa');return true;}
 function drawCrystalPortal(e){if(drawPortalArt(e,'crystal'))return; const ctx=x,px=e.x-cam.x,py=e.y-cam.y; ctx.save(); ctx.translate(px,py);
   ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0,14,72,16,0,0,TAU); ctx.fill();
   for(let i=0;i<10;i++){ const x=-72+i*15; ctx.fillStyle=i%2?'#2f3948':'#1e2731'; ctx.fillRect(x,20+Math.abs(i-5)*2,15,10); }
   ctx.fillStyle='#4f627a'; ctx.beginPath(); ctx.moveTo(-90,14); ctx.lineTo(-30,-130); ctx.lineTo(0,-205); ctx.lineTo(40,-140); ctx.lineTo(95,14); ctx.lineTo(40,18); ctx.lineTo(0,-74); ctx.lineTo(-42,18); ctx.closePath(); ctx.fill();
   ctx.fillStyle='#7095b7'; ctx.beginPath(); ctx.moveTo(-14,-194); ctx.lineTo(0,-220); ctx.lineTo(15,-194); ctx.lineTo(0,-172); ctx.closePath(); ctx.fill();
   const g=ctx.createRadialGradient(0,-5,16,0,-5,72); g.addColorStop(0,'#ffdcb8'); g.addColorStop(.42,'#f7a3ba'); g.addColorStop(1,'rgba(247,163,186,0)');
   ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-5,72,0,TAU); ctx.fill();
   ctx.strokeStyle='#ffd2c7'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,-5,66,0,TAU); ctx.stroke();
   ctx.fillStyle='#a42e5d'; ctx.beginPath(); ctx.arc(-88,18,6,0,TAU); ctx.arc(88,18,6,0,TAU); ctx.fill();
   ctx.restore(); label(ctx,DUNGEONS[e.n332Key].name,px,py-142,'#ffe6bb'); }
 function drawLavaPortal(e){if(drawPortalArt(e,'lava'))return; const ctx=x,px=e.x-cam.x,py=e.y-cam.y; ctx.save(); ctx.translate(px,py);
   ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0,18,78,18,0,0,TAU); ctx.fill();
   ctx.fillStyle='#28211e'; ctx.beginPath(); ctx.moveTo(-95,20); ctx.lineTo(-48,-92); ctx.lineTo(0,-112); ctx.lineTo(48,-92); ctx.lineTo(95,20); ctx.lineTo(70,24); ctx.lineTo(0,-68); ctx.lineTo(-70,24); ctx.closePath(); ctx.fill();
   ctx.lineWidth=12; ctx.strokeStyle='#5f524a'; ctx.beginPath(); ctx.arc(0,-18,70,.2,TAU-.2); ctx.stroke();
   const g=ctx.createRadialGradient(0,-18,18,0,-18,70); g.addColorStop(0,'#fff7bf'); g.addColorStop(.25,'#ffb448'); g.addColorStop(.7,'#ff6a00'); g.addColorStop(1,'rgba(255,106,0,0)');
   ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-18,62,0,TAU); ctx.fill();
   ctx.strokeStyle='#ff8d2e'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(0,-18,58,0,TAU); ctx.stroke();
   ctx.strokeStyle='#ff6117'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-65,24); ctx.lineTo(-28,24); ctx.lineTo(0,12); ctx.lineTo(28,24); ctx.lineTo(65,24); ctx.stroke();
   ctx.restore(); label(ctx,DUNGEONS[e.n332Key].name,px,py-130,'#ffe1a6'); }
 function drawExit(e){ const ctx=x,px=e.x-cam.x,py=e.y-cam.y; ctx.save(); ctx.translate(px,py); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0,14,44,12,0,0,TAU); ctx.fill(); ctx.strokeStyle='#8fd4ff'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,-8,34,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(130,220,255,.28)'; ctx.beginPath(); ctx.arc(0,-8,30,0,TAU); ctx.fill(); ctx.restore(); label(ctx,'Salida',px,py-56,'#d7f7ff'); }
 function mobPose(e){ const g=e.tier?root.Newen18209Boss?.travel(e,T):null;if(e.dead||e.hp<=0) return ['dead',1]; if(e.hit>0) return ['hurt',clamp(1-(e.hit/20),0,1)]; if(T-(e.n332CastAt??-1e9)<38)return ['skill',clamp((T-e.n332CastAt)/38,0,1)];if(T-(e.n332AttackAt??-1e9)<28)return ['attack',clamp((T-e.n332AttackAt)/28,0,1)]; if(g)return [g.moving?'walk':'idle',g.moving?(g.distance/38)%1:(T%96)/96];const moving=(Math.abs(e.vx||0)+Math.abs(e.vy||0)+Math.abs(e.dx||0)+Math.abs(e.dy||0))>.04||dist(e,P)>70;const cycle=moving?44:96,offset=Math.abs(Math.round((e.x||0)*.17+(e.y||0)*.11))%cycle;return [moving?'walk':'idle',((T+offset)%cycle)/cycle]; }
 function drawCustomMob(e){ const ctx=x, view=cam, d=SPRITES[e.k]; if(!ctx||!view||!d) return false; const px=e.x-view.x,py=e.y-view.y; if(!root.newen253Capture&&(px<-220||px>W+220||py<-220||py>H+220)) return true; const face=(P&&P.x<e.x)?-1:1, size=e.tier===2?194:e.tier===1?142:105; ctx.save(); ctx.translate(px,py); ctx.fillStyle='rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(0,6,size*.22,size*.08,0,0,TAU); ctx.fill(); const [pose,phase]=mobPose(e); if(!drawSheetFrame(ctx,e.k,pose,phase,size,face,1)){ ctx.fillStyle=d.aura; ctx.beginPath(); ctx.arc(0,-size*.3,size*.16,0,TAU); ctx.fill(); } if(e.hit>0){ ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-size*.3,18,0,TAU); ctx.stroke(); } if(!root.newen253Capture){ ctx.fillStyle='#141c22'; ctx.fillRect(-50,-size*.86-10,100,7); ctx.fillStyle=e.tier===2?'#ff8e49':e.tier===1?'#a68cff':'#79dbff'; ctx.fillRect(-49,-size*.86-9,98*clamp(e.hp/e.mhp,0,1),5); label(ctx,d.name,0,-size*.92-13,e.tier===2?'#ffcc9a':e.tier===1?'#e2d0ff':'#d4efff'); } ctx.restore(); return true; }
 const baseStrike=newen188Attack;newen188Attack=function(e){if(e?.n332Encounter)e.n332AttackAt=T;return baseStrike.apply(this,arguments);};const baseSkill=bossSkill;bossSkill=function(e){if(e?.n332Encounter)e.n332CastAt=T;return baseSkill.apply(this,arguments);};
 const oldDrawEnt=drawEnt;
 drawEnt=function(e){ if(e?.t==='n332Portal'){ if(DUNGEONS[e.n332Key]?.portalStyle==='lava') drawLavaPortal(e); else drawCrystalPortal(e); return; } if(e?.t==='n332Exit'){ drawExit(e); return; } if(e?.t==='mob'&&SPRITES[e.k]){ drawCustomMob(e); return; } return oldDrawEnt.apply(this,arguments); };
 function patchCustomSkins(){
   const Atlas=root.Newen32Atlas; if(!Atlas||Atlas.n332Patched||typeof Atlas.draw!=='function') return; const base=Atlas.draw;const oldWeapon=Atlas.artWeapon;Atlas.artWeapon=function(c,id,it,hand,theta,phase){if(it?.n332Weapon&&!root.Newen18110Skins?.suppress()){const im=rewardArt(it.n332Weapon,'w');if(im.complete&&im.naturalWidth){c.save();c.translate(hand[0],hand[1]);c.rotate(theta-.65);c.drawImage(im,-19,-68,76,76);c.restore();return true;}}return oldWeapon.apply(this,arguments);};
   const drawSkin=function(c,id,sex,pose,phase,gear={},localPlayer=false,riding=false,preview=false){
     if(root.Newen18110Skins?.suppress()||riding||pose==='ride')return base.apply(this,arguments); const skinKey=gear?.b?.n332Skin; if((localPlayer||preview)&&gear?.a?.n332Back&&pose!=='dead'){const im=rewardArt(gear.a.n332Back,'a');if(im.complete&&im.naturalWidth){c.save();c.globalAlpha*=.9;c.drawImage(im,-78,-108,156,133);c.restore();}} if((localPlayer||preview)&&skinKey&&SPRITES[skinKey]&&ready(skinKey)){
       c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
       if(riding||pose==='ride') c.translate(0,6);
       drawSheetFrame(c,skinKey,pose==='ride'?'idle':pose,phase,176,1,1);
       c.restore(); return true;
     }
     return base.apply(this,arguments);
   };
   Atlas.draw=drawSkin; Atlas.n332Patched=true; if(root.Newen43) root.Newen43.draw=drawSkin;
 }
 const originalPortrait=itemPortrait;itemPortrait=function(it){const key=it?.n332Skin||it?.n332Back||it?.n332Weapon;if(key&&SPRITES[key])return 'assets/newen332_icon_'+key+'_'+(it.s==='b'?'b':it.s==='a'?'a':'w')+'.webp';return originalPortrait.apply(this,arguments);};
 patchCustomSkins();
 setTimeout(patchCustomSkins,1200);
 root.newen332Dungeons={refreshPortals,enterDungeon,leaveDungeon,patchCustomSkins,
 quickList:()=>Object.entries(DUNGEONS).flatMap(([key,dun])=>Object.entries(DIFFS).map(([diff,v])=>({key,diff,name:dun.name,difficulty:v.name,ready:!!(P&&state==='play'&&!room&&!run&&!root.newen227Dungeon&&!root.newen234CaveState?.inside&&!root.Newen1875Subsoil?.active?.()&&gw===dun.world&&(!root.Newen18261Crossover||root.Newen18261Crossover.home('native',P))&&P.lvl>=v.lvl&&P.n332Clears?.[key+':'+diff]>0)}))),
 quickEnter:(key,diff)=>enterDungeon(key,diff,true),arena:()=>run?.arena||null,version:332};
})(window);

/* 18.77 — hidden rider rewards, three-star pet, mount, and lava equipment. */
(function(root){'use strict';if(root.Newen1877)return;
const key='cerberus',mountKey='cerberus_mount',base='assets/cerberus1877/',levels=[50,85,105,120],grades=[1,2,3,4],damage=[20,32,44,62],names=['I','II','III','Mítico'];
const images={};for(const k of ['mount','whip1','whip2','whip3','whip4','wings','halo']){const im=new Image();im.src=base+k+'.webp';images[k]=im;}const ready=i=>i?.complete&&i.naturalWidth>0;
function whip(w){return {n:'Látigo de Lava '+names[w],s:'w',k:'latigo',g:grades[w],b:damage[w],rg:100+w*12,lvl:1,type:'weapon',origin:'cerberus',element:'fuego',n377Art:'whip'+(w+1)};}
function back(w){return {n:w===2?'Alas de Lava':'Aro de Lava',s:'a',k:w===2?'alas':'aro',g:w===2?3:4,b:w===2?18:25,lvl:1,type:'back',origin:'cerberus',element:'fuego',n377Art:w===2?'wings':'halo'};}
function reward(w){if(!P||w<0||w>3||!Number.isInteger(w))return false;P.n377=P.n377||{};P.n377.clears=P.n377.clears||{};if(P.n377.clears[w])return false;
 if(w===0){P.pets=P.pets||[];if(!P.pets.includes(key))P.pets.push(key);P.petStars=P.petStars||{};P.petStars[key]=3;P.pa=P.pa||key;}
 if(w===1){P.world2Mounts=P.world2Mounts||{};P.world2Mounts[mountKey]=true;}
 if(w>=2)addStack(back(w),false);addStack(whip(w),false);P.n377.clears[w]=true;
 const d=root.Newen1875Subsoil?.profile?.();if(d){d.gems+=5+w*4;d.ore[w]+=8+w*4;d.rep[w]+=6;}P.cu=(P.cu||0)+levels[w]*12;P.bossesDefeated=(P.bossesDefeated||0)+1;
 say('🔥 '+['Cerberus mascota','Cerberus montura','Alas de Lava','Aro de Lava'][w]+' + '+whip(w).n,'#ffc070');if(typeof banner==='function')banner('a','JINETE DE CERBERUS DERROTADA',whip(w).n);save();return true;}
PETS[key]={n:'Cerberus',cost:0,skills:['Mordida triple','Aliento de fuego','Aura protectora']};PET_STAR_BASE[key]=3;PET_PORTRAITS[key]=['#351714','🐺'];
const stock0=genStock;genStock=function(){const r=stock0.apply(this,arguments);stock=stock.filter(v=>v.pet!==key);return r;};
const configs=root.Newen65Mounts?.configs;if(configs){configs[mountKey]={name:'Aliento de fuego',icon:'🔥',range:250,arc:.65,mult:1.85,level:.65,push:14,color:'#ff812b',style:'jet',cooldown:480};if(!root.Newen65Mounts.ids.includes(mountKey))root.Newen65Mounts.ids.push(mountKey);}
if(!NEWEN180_MOUNTS.includes(mountKey))NEWEN180_MOUNTS.push(mountKey);
const pose0=newen180MountPose;newen180MountPose=function(a=P,moving=!!mv){if(a?.tribeMount!==mountKey)return pose0.apply(this,arguments);const phase=T*.17,bob=Math.sin(phase*2)*(moving?1.8:.4);return {phase,moving:moving?1:0,flight:false,bob,lean:0,riderY:-63+bob,lunge:0};};
const mount0=newen180DrawMount;newen180DrawMount=function(a=P,moving=!!mv){if(a?.tribeMount!==mountKey||!ready(images.mount))return mount0.apply(this,arguments);const attack=a.mountAttackAnim>0,row=attack?(a.mountAttackAnim>34?2:3):moving?1:0,col=attack?Math.min(3,Math.floor((48-a.mountAttackAnim)/12)):Math.floor(T/(moving?8:20))%4;const p=newen180MountPose(a,moving);x.save();x.translate(0,8+p.bob);x.scale((a.fx||1)<0?-1:1,1);x.drawImage(window.Newen18135Actors?.source(images.mount)||images.mount,col*256,row*256,256,256,-116,-224,232,232);x.restore();return true;};
const icon0=itemPortrait;itemPortrait=function(it){return it?.n377Art&&images[it.n377Art]?base+it.n377Art+'.webp':icon0.apply(this,arguments);};
// The whip is a class-independent special reward, using the normal weapon slot and stats.
const R=root.Newen27Rules;if(R){const allowed=R.allowed;R.allowed=function(p,it){return it?.origin==='cerberus'&&it.k==='latigo'?!!p:allowed.apply(this,arguments);};}
const attack0=attack;attack=function(au){if(!P||aw()?.k!=='latigo'||aw()?.origin!=='cerberus')return attack0.apply(this,arguments);if(state!=='play'||newenMenuPaused()||P.cd>0||P.hp<=0)return;
 if(!au)root.__newenTutorialAction?.('attack');if(harvestNear()){P.cd=acd();P.at=16;return;}
 const w=aw(),angle=Math.atan2(P.fy||0,P.fx||1),reach=w.rg||100;P.cd=acd();P.at=18;playSound('attack_melee');fxs.push({k:'ring',x:P.x+Math.cos(angle)*reach*.42,y:P.y+Math.sin(angle)*reach*.42-12,t:0,m:18,r:reach*.63,c:'#ff6f18',lw:6});
 for(const e of ent.slice()){if(e.t!=='mob'||e.dead||e.hp<=0||e.spawn>0||e.k==='llama'||e.newen314Shrine)continue;const d=D(P,e);if(d>reach+(e.sz||1)*10||Math.cos(Math.atan2(e.y-P.y,e.x-P.x)-angle)<-.15&&d>24)continue;const crit=rollCritical(),dm=Math.max(1,Math.round(atkV()*(crit?critDamage():1)-(e.armor||0)));e.hp-=dm;e.hit=12;fxs.push({k:'burst',x:e.x,y:e.y-16,t:0,m:18,n:8,r:35,c:'#ff8a36'});fl.push({x:e.x,y:e.y-40,s:(crit?'¡CRIT! ':'')+dm,c:'#ffbe68',t:40});if(e.hp<=0){e.dead=1;onKill(e);}}
};
const A=root.Newen32Atlas;if(A){const weapon0=A.artWeapon;if(weapon0)A.artWeapon=function(c,id,it,hand,theta,q){if(it?.k==='latigo'&&it.origin==='cerberus'&&ready(images[it.n377Art])){c.save();c.translate(...hand);c.rotate(theta-.6);c.drawImage(images[it.n377Art],-19,-75,88,88);c.restore();return true;}return weapon0.apply(this,arguments);};const draw=A.draw;A.draw=function(c,id,sex,pose,phase,gear={},local=false,riding=false,preview=false){const art=gear.a?.n377Art,im=images[art],special=(local||preview)&&['wings','halo'].includes(art)&&ready(im);if(special&&art==='wings'){c.save();c.globalAlpha=.92;c.drawImage(im,-87,-140,174,174);c.restore();}const ret=draw.call(this,c,id,sex,pose,phase,special?{...gear,a:null}:gear,local,riding,preview);if(special&&art==='halo'){c.save();c.drawImage(im,-53,-165+Math.sin(T*.07)*2,106,106);c.restore();}return ret;};}
root.Newen1877={version:'317.18.77',levels,whip,back,reward,mountKey};
})(window);

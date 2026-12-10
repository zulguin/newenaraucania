/* Newen 18.267 experimental: siege of the Crown. Single-player instance. */
(function(g){'use strict';
if(g.Newen18267Siege)return;
const site={x:3300,y:1120,ax:3300,ay:1120,rx:300,ry:240},mode='n267-siege';
const defs=[
 ['alarico','Alarico del Bastión','fan','Corte de la alabarda','steel','Alabarda del Bastión','alabarda'],
 ['azrak','Azrak del Velo','lane','Filo de la Penumbra','water','Cimitarra del Velo','espada'],
 ['wulfar','Wulfar Tormenta Roja','disc','Furia del Coloso','fire','Hacha de la Tormenta','hacha'],
 ['gwydion','Galdren del Bosque','ring','Círculo Arcano','ice','Espada del Bosque','espada'],
 ['urien','Urdan del Trueno','fork','Truenos Gemelos','ice','Espada del Trueno','espada'],
 ['jacques','Jarek del Sello Carmesí','fan','Contraataque del Sello','steel','Escudo del Sello','escudo'],
 ['heinrich','Hendrik Rompedragones','lane','Estocada del Cazador','wind','Alabarda Rompedragones','alabarda'],
 ['naotora','Nayara del Hierro Negro','disc','Martillo de la Tierra','fire','Martillo del Hierro','maza'],
 ['solcorona','Aldar de la Corona Rota','ring','Juicio de la Corona','fire','Espada de la Corona Rota','espada']
];
const diff={normal:{lv:60,g:2,h:1,d:1,title:'Defensor de la Corona'},dificil:{lv:80,g:3,h:1.65,d:1.3,title:'Corona Inquebrantable'},infierno:{lv:100,g:4,h:2.25,d:1.6,title:'Victoria del Castillo'}};
const im={};for(const id of [...defs.map(a=>a[0]),'rey','reina','corcel','victoria']){const i=new Image();i.decoding='async';i.src=id==='victoria'?'assets/princesa18212.webp?v=18212':'assets/castillo18267/'+id+'.webp';im[id]=i;}
const ready=id=>im[id]?.complete&&im[id].naturalWidth>0;
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2;
let run=null;const stats={entered:0,clears:0,kills:0,grants:0};
const button=document.createElement('button'),hud=document.createElement('div'),panel=document.createElement('div');
button.id='n267Siege';button.type='button';button.hidden=true;
button.style.cssText='position:fixed;z-index:51;left:50%;bottom:180px;transform:translateX(-50%);padding:10px 14px;border:1px solid #e6b965;border-radius:9px;background:#4a2326;color:#ffe6ac;font:700 13px system-ui;touch-action:manipulation';
hud.hidden=true;hud.style.cssText='position:fixed;z-index:40;left:50%;top:100px;transform:translateX(-50%);max-width:88vw;text-align:center;background:#251c25ed;color:#ffedc5;border:1px solid #b38d50;border-radius:8px;padding:7px 11px;font:600 12px system-ui;pointer-events:none';
panel.id='n267SiegePanel';panel.hidden=true;panel.style.cssText='position:fixed;inset:0;z-index:2147482700;display:grid;place-items:center;background:#131522db;color:#fff1d0;padding:12px;font:14px/1.45 system-ui';
const css=document.createElement('style');css.textContent='#n267Siege[hidden],#n267SiegePanel[hidden]{display:none!important}#n267SiegePanel button{padding:9px 12px;margin:4px;min-height:44px;border:1px solid #c69a5c;border-radius:7px;background:#56323a;color:#fff2cf}#n267SiegePanel button:disabled{opacity:.45}';document.head.append(css);document.body.append(button,hud,panel);
const live=()=>P&&state==='play'&&ov.hidden&&!newenMenuPaused()&&!room&&!g.__newenTutorialPractice;
const surface=()=>gw===5&&g.Newen18254MarchaMap?.surface()&&!g.newen227Dungeon;
const european=()=>!!g.Newen18213Europe?.faction(P);
const near=()=>live()&&surface()&&european()&&dist(P,site)<150;
const progress=()=>P.n267Royal??={wins:{},loot:{},quests:{},blessUntil:0};
const blessing=a=>Number(a?.n267Royal?.blessUntil)>Date.now();
function camera(){cam.x=clamp(P.x-W/2,0,Math.max(0,WW-W));cam.y=clamp(P.y-H/2,0,Math.max(0,WH-H));}
function reset(){want=0;joy.x=joy.y=0;for(const k of Object.keys(keys))keys[k]=false;auto=false;}
function close(){panel.hidden=true;if(state===mode)state='play';}
function open(){if(!near())return false;const q=progress();state=mode;auto=false;panel.hidden=false;
 panel.innerHTML='<section role="dialog" aria-modal="true" style="max-width:520px;width:92%;max-height:85dvh;overflow:auto;padding:16px;background:#342530;border:1px solid #bd975b;border-radius:12px"><small>LA MARCA DEL PACTO · REINO DE ESPAÑA</small><h2>Invasión al Castillo</h2><p><b>Rey de España:</b> Recupera el bastión de los nueve invasores.</p><p><b>Reina de España:</b> Protege a los aventureros y restaura los sellos de la corona.</p><p>Victoria entregará su bendición al terminar el asedio.</p>'+Object.entries(diff).map(([k,v])=>'<button data-act="'+k+'" '+(P.lvl<v.lv?'disabled':'')+'>'+k.toUpperCase()+' · Nv '+v.lv+'</button>').join('')+(q.wins?.infierno?'<button data-act="horse">Equipar Corcel de la Corona</button>':'')+'<label style="display:block;margin-top:12px">Apariencia de armadura del castillo <select id="n268Appearance" style="max-width:100%;padding:8px"><option value="">Usar equipo/skin habitual</option>'+Object.keys(q.loot||{}).filter(k=>q.loot[k]&&/^(normal|dificil|infierno):[a-z]+$/.test(k)).map(k=>{const [d,b]=k.split(':');const name=defs.find(v=>v[0]===b)?.[1];return name?'<option value="'+k+'" '+(q.appearance===k?'selected':'')+'>'+name+' · '+d+'</option>':'';}).join('')+'</select></label><button data-act="close">Cerrar</button></section>';
 return true;
}
panel.addEventListener('change',e=>{if(e.target.id!=='n268Appearance')return;const q=progress(),k=e.target.value;if(!k||q.loot?.[k]){q.appearance=k;save();}});
panel.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(!a&&e.target!==panel)return;close();if(a==='horse'&&progress().wins.infierno){P.tribeMount='n267RoyalHorse';P.mountRiding=true;newenMountButtons();save();}else if(diff[a])begin(a);});
g.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopImmediatePropagation();close();}},true);
function spawn(){const d=defs[run.index],cfg=diff[run.diff],hp=Math.round((700+run.index*120)*cfg.h);
 const e={t:'mob',k:'n267_'+d[0],n267Boss:true,name:d[1],x:site.ax,y:site.ay-70,hp,mhp:hp,lvl:cfg.lv,tier:0,dmg:Math.round((30+run.index*5)*cfg.d),armor:2,sz:1.2,sp:0,cd:1e8,hit:0,spawn:0,face:1,at:0,next:55,turn:0};
 ent.push(e);run.e=e;run.phase='battle';say(d[1]+' · '+d[3],'#ffd89d');
}
function begin(choice){if(run||!near()||!diff[choice]||P.lvl<diff[choice].lv||!g.Newen18255MarchaCombat)return false;
 run={owner:P,world:gw,diff:choice,index:0,phase:'battle',clock:0,wait:0,warning:null,bursts:[],e:null,from:{x:P.x,y:P.y,fx:P.fx,fy:P.fy,mountRiding:P.mountRiding},old:{ent,drops,projectiles,zaps,pet,fxs,fl,terrainFx,sp,shots:enemyShots.slice()}};
 g.newen227Dungeon={n267Siege:true};ent=[];drops=[];projectiles=[];zaps=[];pet=null;fxs=[];fl=[];terrainFx=null;enemyShots.length=0;
 Object.assign(P,{x:site.ax,y:site.ay+155,fx:0,fy:-1,mountRiding:false});reset();camera();stats.entered++;spawn();refresh();return true;
}
function leave(reason='exit'){if(!run)return false;const r=run;run=null;g.newen227Dungeon=null;({ent,drops,projectiles,zaps,pet,fxs,fl,terrainFx,sp}=r.old);enemyShots.length=0;enemyShots.push(...r.old.shots);
 if(P===r.owner&&gw===r.world){Object.assign(P,r.from);if(reason==='death')P.hp=maxHp();camera();if(reason==='exit')save();}
 reset();refresh();return true;
}
function loot(d){const q=progress(),k=run.diff+':'+d[0];if(q.loot[k])return;
 const cfg=diff[run.diff],R=g.Newen27Rules,own=R?.identity(P),allowed=R?.profiles?.[own]?.[5]||[];
 const kinds={alabarda:['alabarda','lanza','tridente','hacha'],maza:['maza','martillo','macana'],escudo:['escudo'],hacha:['hacha','hacha_grande'],espada:['espada','espada_corta','mandoble','machete','daga']};
 const shape=(kinds[d[6]]||[]).find(v=>allowed.includes(v))||allowed[0],model=shape&&R?.make(own,'w',shape,cfg.g,1);
 if(model&&R.allowed(P,model)){addStack({...model,n:d[5]+(shape===d[6]?'':' · '+shape),b:Math.max(model.b||0,10+cfg.g*6),origin:'n267:'+k,n27Set:undefined,n267Grade:cfg.g},false);}
 const armor={n:'Vestimenta del '+d[1]+' · '+run.diff,k:'peto',s:'b',type:'armor',g:cfg.g,lvl:1,b:10+cfg.g*5,rg:0,qty:1,origin:'n267:'+k,n267Grade:cfg.g};
 addStack(armor,false);q.loot[k]=true;stats.grants++;say('Botín real obtenido · '+run.diff,'#ffe2a1');save();
}
function killed(e){if(!run||e!==run.e)return false;if(run.phase!=='battle')return true;
 e.dead=1;run.warning=null;run.bursts.length=0;loot(defs[run.index]);stats.kills++;
 if(run.index+1<defs.length){run.phase='pause';run.wait=55;}else{run.phase='victoria';say('Victoria: «Gracias por devolver la paz al castillo».','#ffe0a0');}refresh();return true;
}
function claim(){if(!run||run.phase!=='victoria'||!live()||dist(P,{x:site.ax,y:site.ay-145})>105)return false;
 const q=progress(),cfg=diff[run.diff];q.wins[run.diff]=true;q.quests.rey=true;q.quests.reina=true;q.blessUntil=Date.now()+3600000;
 P.tl=Array.isArray(P.tl)?P.tl:[];if(!P.tl.includes(cfg.title))P.tl.push(cfg.title);
 if(run.diff==='infierno'&&!q.horse){q.horse=true;say('Montura desbloqueada: Corcel de la Corona','#ffdc87');}
 run.phase='done';stats.clears++;save();say('Bendición de Victoria: fuerza +10%, EXP +20% durante 1 hora.','#ffe39b');refresh();return true;
}
function refresh(){if(!run){button.hidden=!near();button.textContent='Invasión al Castillo · Nv 60+';hud.hidden=!(live()&&blessing(P));if(!hud.hidden)hud.textContent='Bendición de Victoria · '+Math.ceil((P.n267Royal.blessUntil-Date.now())/60000)+' min';return;}
 button.hidden=!live()||!(run.phase==='victoria'||run.phase==='done'||dist(P,{x:site.ax,y:site.ay+185})<80);
 button.textContent=run.phase==='victoria'?'Recibir bendición de Victoria':run.phase==='done'?'Salir del castillo':'Abandonar asedio';
 hud.hidden=!live();hud.textContent=run.diff.toUpperCase()+' · '+(run.phase==='victoria'?'Acércate a la princesa Victoria':run.phase==='done'?'Castillo liberado':(run.index+1)+'/9 · '+defs[run.index][1]);
}
button.addEventListener('click',()=>{if(!run)open();else if(run.phase==='victoria'){if(!claim())say('Acércate a Victoria, junto al trono.');}else leave();});
function choose(e){const d=defs[run.index],a=Math.atan2(P.y-e.y,P.x-e.x),kind=e.turn++%2===0?d[2]:'fan',hard=diff[run.diff].h;
 const base={kind,x:e.x,y:e.y,a,theme:d[4],name:d[3],span:48};
 if(kind==='disc')return {...base,x:P.x,y:P.y,r:55+hard*7};
 if(kind==='ring')return {...base,r:130+hard*6,inner:52};
 if(kind==='lane')return {...base,length:215,width:20+hard*3};
 if(kind==='fork')return {...base,length:230,width:15,spread:37};
 return {...base,r:115+hard*10,half:.78};
}
const oldUpdate=update;update=function(){const r=oldUpdate.apply(this,arguments);
 if(!run){refresh();return r;}const s=run;if(P!==s.owner||gw!==s.world){leave('world');return r;}if(!live())return r;
 P.x=clamp(P.x,site.ax-site.rx+20,site.ax+site.rx-20);P.y=clamp(P.y,site.ay-site.ry+35,site.ay+site.ry-15);camera();s.clock++;
 const F=g.Newen18255MarchaCombat;F.tickList(s.bursts);
 // Royal aid: periodic heal and a limited damage strike, not a second uncontrolled enemy.
 if(s.phase==='battle'&&s.clock%180===0){P.hp=Math.min(maxHp(),P.hp+Math.ceil(maxHp()*.045));say('Reina: protección de la Corona','#d7f0ab');}
 if(s.phase==='battle'&&s.clock%240===0&&s.e.hp>1){s.e.hp=Math.max(1,s.e.hp-Math.max(1,Math.round(s.e.mhp*.023)));s.e.hit=10;s.royalFlash=24;}
 s.royalFlash=Math.max(0,(s.royalFlash||0)-1);
 if(s.phase==='pause'&&--s.wait<=0){s.index++;spawn();}
 if(s.phase==='battle'){const e=s.e;if(e.hp<=0){killed(e);return r;}const d=dist(P,e);
 if(s.warning){if(--s.warning.left<=0){const shape=s.warning.shape;F.strike(shape,P,e.dmg);if(run!==s)return r;F.burst(shape,s.bursts);s.warning=null;e.at=18;e.next=66;}}
 else{e.at=Math.max(0,e.at-1);e.next--;if(e.next<=0&&d<220){const shape=choose(e);s.warning={shape,left:shape.span};e.face=Math.sign(P.x-e.x)||1;}else if(d>78&&e.at<=0){e.x=clamp(e.x+(P.x-e.x)/d*.85,site.ax-270,site.ax+270);e.y=clamp(e.y+(P.y-e.y)/d*.85,site.ay-200,site.ay+200);e.face=Math.sign(P.x-e.x)||1;e.walk=true;}else e.walk=false;}}
 refresh();return r;};
const ko=onKill;onKill=function(e){if(killed(e))return;return ko.apply(this,arguments);};
const die0=die;die=function(){if(run){leave('death');return;}return die0.apply(this,arguments);};
const save0=save;save=function(){if(!run||P!==run.owner)return save0.apply(this,arguments);const a={x:P.x,y:P.y,fx:P.fx,fy:P.fy,mountRiding:P.mountRiding};Object.assign(P,run.from);try{return save0.apply(this,arguments);}finally{Object.assign(P,a);}};
const l0=loadGame;loadGame=function(){if(run)leave('load');close();return l0.apply(this,arguments);};
const s0=start;start=function(){if(run)leave('start');close();return s0.apply(this,arguments);};
const w0=worldGo;worldGo=function(){if(run)leave('world');close();return w0.apply(this,arguments);};
const v0=newenVillageInside;newenVillageInside=function(){return run?false:v0.apply(this,arguments);};
const vd0=newenVillageDefense;newenVillageDefense=function(){if(!run)return vd0.apply(this,arguments);};
function label(c,t,xx,yy,col='#ffe3ae'){c.save();c.font='700 12px system-ui';c.textAlign='center';c.strokeStyle='#17151e';c.lineWidth=3;c.strokeText(t,xx,yy);c.fillStyle=col;c.fillText(t,xx,yy);c.restore();}
function pic(c,id,xx,yy,h,face=1,bob=0,tilt=0){if(!ready(id))return false;const i=im[id],ww=h*i.naturalWidth/i.naturalHeight;c.save();c.translate(xx,yy);c.fillStyle='#16131b66';c.beginPath();c.ellipse(0,2,ww*.27,6,0,0,TAU);c.fill();c.scale(face,1);c.translate(0,bob);c.rotate(tilt);c.imageSmoothingEnabled=true;c.drawImage(i,-ww/2,-h,ww,h);c.restore();return true;}
let floor=null;
function bake(){const cv=document.createElement('canvas');cv.width=640;cv.height=520;const c=cv.getContext('2d');c.fillStyle='#30272c';c.fillRect(0,0,640,520);
 for(let y=0;y<520;y+=24)for(let i=-1;i<18;i++){let xx=i*39+((y/24)%2)*19;c.fillStyle=['#665b53','#74675a','#5e554d','#837362'][(i+40+y/24*3)%4];c.fillRect(xx,y,38,23);c.fillStyle='#b4a48b55';c.fillRect(xx,y,37,2);c.fillStyle='#211d2355';c.fillRect(xx,y+21,38,2);}
 c.fillStyle='#462b31';c.fillRect(230,55,180,405);c.fillStyle='#9a5d42';c.fillRect(232,55,3,405);c.fillRect(405,55,3,405);
 for(let i=0;i<9;i++){let xx=20+i*70;c.fillStyle='#40363a';c.fillRect(xx,0,51,58);c.fillStyle='#a48e72';c.fillRect(xx,0,51,5);c.fillStyle='#201c23';c.fillRect(xx+14,13,22,30);}
 for(const xx of [28,610])for(let y=60;y<470;y+=93){c.fillStyle='#342a2d';c.fillRect(xx-11,y-35,22,48);c.fillStyle='#a08767';c.fillRect(xx-12,y-36,24,5);}
 c.fillStyle='#72513e';c.fillRect(263,18,114,28);c.fillStyle='#bc8e54';c.fillRect(268,15,104,5);return cv;}
function chamber(){const c=x;c.save();c.fillStyle='#181621';c.fillRect(0,0,W,H);c.translate(site.ax-cam.x,site.ay-cam.y);if(!floor)floor=bake();c.drawImage(floor,-320,-260);
 for(const side of [-1,1])for(let j=0;j<4;j++){const xx=side*270,yy=-165+j*100,t=.87+.13*Math.sin(T*.11+j*2.7);const grad=c.createRadialGradient(xx,yy,1,xx,yy,44);grad.addColorStop(0,'rgba(255,174,64,'+(.32*t)+')');grad.addColorStop(1,'rgba(255,174,64,0)');c.fillStyle=grad;c.fillRect(xx-44,yy-44,88,88);c.fillStyle='#ffce80';c.beginPath();c.ellipse(xx,yy,3,7*t,0,0,TAU);c.fill();}
 c.restore();}
const pa0=g.newen227PaintArena;g.newen227PaintArena=function(){if(run){chamber();return;}return pa0?.apply(this,arguments);};
const de0=drawEnt;drawEnt=function(e){if(run&&e?.n267Boss){if(e.dead)return;const d=defs[run.index],px=e.x-cam.x,py=e.y-cam.y,wind=run.warning?1-run.warning.left/run.warning.shape.span:0;
 const bob=e.walk?-Math.abs(Math.sin(T*.22))*2:Math.sin(T*.07)*.5;
 if(!pic(x,d[0],px,py,126,e.face||1,bob,e.at>0?.045:-.04*wind)){x.fillStyle='#dcb36d';x.fillRect(px-10,py-70,20,70);}
 label(x,d[1],px,py-140);x.fillStyle='#251e28';x.fillRect(px-47,py-134,94,5);x.fillStyle='#e9a858';x.fillRect(px-47,py-134,94*clamp(e.hp/e.mhp,0,1),5);return;}
 return de0.apply(this,arguments);};
function victoria(c,xx,yy){const i=im.victoria;if(!ready('victoria')||i.naturalWidth!==768)return;const row=run?.phase==='done'&&i.naturalHeight>=576?2:0,col=Math.floor(T/17)%4;c.drawImage(i,col*192,row*192,192,192,xx-41,yy-77,82,82);}
const fx0=drawFx;drawFx=function(){const r=fx0.apply(this,arguments),c=x;
 if(run){const F=g.Newen18255MarchaCombat;if(run.warning)F.paintedTell(c,run.warning.shape,1-run.warning.left/run.warning.shape.span);F.renderList(c,run.bursts);
 const xx=site.ax-cam.x,yy=site.ay-cam.y;
 pic(c,'rey',xx-170,yy+115,96,1,Math.sin(T*.06)*.5,run.royalFlash?.05:0);label(c,'Rey de España',xx-170,yy+13);
 pic(c,'reina',xx+170,yy+115,96,-1);label(c,'Reina de España',xx+170,yy+13);
 if(run.phase==='victoria'||run.phase==='done'){victoria(c,xx,yy-145);label(c,'Princesa Victoria',xx,yy-233);if(run.phase==='done'){c.save();c.strokeStyle='#ffe2a0';c.globalAlpha=.45;c.beginPath();c.ellipse(xx,yy-143,24+Math.sin(T*.08)*5,9,0,0,TAU);c.stroke();c.restore();}}
 label(c,'Salida',xx,yy+188);return r;
 }
 if(surface()&&P&&dist(P,site)<420){const xx=site.x-cam.x,yy=site.y-cam.y;c.save();c.strokeStyle='#eac074';c.fillStyle='#eac07425';c.lineWidth=2;c.beginPath();c.ellipse(xx,yy,28,12,0,0,TAU);c.fill();c.stroke();c.restore();label(c,'Invasión al Castillo',xx,yy-24);}
 return r;};
 // Native renderer hooks for a distinct royal mount; keep existing mounts intact.
if(typeof NEWEN180_MOUNTS!=='undefined'&&!NEWEN180_MOUNTS.includes('n267RoyalHorse'))NEWEN180_MOUNTS.push('n267RoyalHorse');
const mp0=newen180MountPose;newen180MountPose=function(a=P,m=!!mv){const p=mp0.apply(this,arguments);if(a?.tribeMount==='n267RoyalHorse'){const art=g.Newen18260MountArt?.pose(a,m);if(art)return {...p,...art};p.riderY=-66+(m?Math.sin(T*.18)*1.8:0);p.bob=m?Math.sin(T*.18)*1.8:0;}return p;};
const md0=newen180DrawMount;newen180DrawMount=function(a=P,m=!!mv){if(a?.tribeMount!=='n267RoyalHorse'||!ready('corcel'))return md0.apply(this,arguments);if(g.Newen18260MountArt?.draw(x,a,m))return true;const t=m?Math.sin(T*.19):0;pic(x,'corcel',0,8,105,a.fx<0?-1:1,-Math.abs(t)*1.6,t*.012);return true;};
if(g.Newen65Mounts?.configs)g.Newen65Mounts.configs.n267RoyalHorse={name:'Carga de la Corona',icon:'♞',range:155,arc:.25,mult:1.7,push:24,color:'#ffcf75',style:'stomp',cooldown:480};
g.Newen18267Siege={site:()=>({...site}),begin,leave,claim,active:()=>!!run,info:()=>run&&({phase:run.phase,index:run.index,difficulty:run.diff}),blessing,stats:()=>({...stats})};
})(window);

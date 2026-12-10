/* Newen 18.254 · La Marca del Pacto. Fictional PvE factions and optional folklore. */
(function(root){'use strict';
const M=root.Newen18254MarchaMap,E=root.Newen18213Europe;
if(!M||!E||root.Newen18254MarchaStory)return;
const WLD=M.world,K='n254Historia',DIALOG='marcha-history';
const step=[
 {title:'El pacto de las caravanas',who:'safiya',lv:40,end:42,coins:130,goals:[['visit:li',1],['guard',3]],line:'Soy Safiya. Los Custodios del Sello Roto cerraron el paso. Visita al enviado Li Wen y vuelve cuando hayas despejado el camino.',handoff:'La escolta del puerto aceptó abrir su puesto de socorro. Entrega esta carta a Li Wen.'},
 {title:'Dos puertos, un juramento',who:'li',lv:42,end:44,coins:165,goals:[['visit:nura',1],['guard',4]],line:'El agua de las caravanas depende de un aljibe. Habla con Nura, su cartógrafa, y despeja el sendero de los Custodios.',handoff:'Ya tenemos marcado el camino al aljibe. Que nadie se quede atrás.'},
 {title:'El Aljibe de la Media Luna',who:'nura',lv:44,end:48,coins:230,goals:[['dungeon:aljibe',1]],line:'El capitán del Sello Roto tomó el aljibe para quedarse con sus provisiones. Recupera el acceso para las dos caravanas.',handoff:'Corren otra vez los canales. La orden se retiró a la Ciudadela del Viento.'},
 {title:'El viento no lleva cadenas',who:'safiya',lv:48,end:52,coins:310,goals:[['dungeon:ciudadela',1]],line:'En la Ciudadela guardan la orden que cerró las rutas. Enfrenta a su comandante y trae de vuelta el acuerdo de paso.',handoff:'Las caravanas vuelven a viajar juntas. Llévale la noticia a Li Wen.'},
 {title:'Mercado sin fronteras',who:'li',lv:52,end:53,coins:180,goals:[['visit:safiya',1]],line:'Acuerden con Safiya el primer mercado conjunto. La ruta queda abierta por el pacto de sus vecinos, no por conquista.',handoff:'La Marca reconoce tu ayuda. Que las rutas pertenezcan a quienes las andan.'}
];
const myths={
 hunt:{title:'El cortejo de la Cacería Salvaje',voice:'safiya',line:'Dicen que en las noches de tormenta cruza una cabalgata que nadie debe seguir. Aquí dejamos el camino libre y una linterna en la ventana.',note:'Relato de fantasía inspirado en la Cacería Salvaje de la tradición europea.'},
 water:{title:'Melusina y el juramento del agua',voice:'li',line:'En los relatos del puerto, Melusina protege el manantial mientras se respete la promesa. Los relatos cambian; lo que no cambia es que el agua se comparte.',note:'Adaptación libre de la leyenda de Melusina.'},
 king:{title:'El rey dormido bajo la montaña',voice:'nura',line:'Bajo las galerías, cuenta la tradición que un rey espera un llamado. En La Marca llaman Tigernas a ese recuerdo. Los Topo dicen otra cosa: la piedra despierta cuando alguien promete cuidar la entrada.',note:'Inspirado en el motivo folclórico del rey dormido. No cambia el botín ni los jefes del Subsuelo.'}
};
const paintNames={safiya:['Safiya','Guía de la caravana','guide'],li:['Li Wen','Enviado de la caravana oriental','envoy'],nura:['Nura','Cartógrafa del Aljibe','guide'],lin:['Lin Mei','Guardia del puerto','envoyguard'],harun:['Harún','Mercader de la caravana','merchant'],zhao:['Zhao Lian','Cronista del puerto','scholar']};
const voices={safiya:{name:'Safiya',pitch:1.05,rate:.92},li:{name:'Li Wen',pitch:.89,rate:.9},nura:{name:'Nura',pitch:1.16,rate:1.0},lin:{name:'Lin Mei',pitch:1.09,rate:1.04},harun:{name:'Harún',pitch:.97,rate:1.02},zhao:{name:'Zhao Lian',pitch:1.02,rate:.86},boss1:{name:'Samira',pitch:.98,rate:.93},boss2:{name:'Idris',pitch:.82,rate:.9}};
const cast=()=>M.points();
const npcs=()=>{const p=cast();if(!p.camp||!p.envoy||!p.dungeon1)return [];
 return Object.entries({
  safiya:{x:p.camp.x+42,y:p.camp.y+20},li:{x:p.envoy.x-54,y:p.envoy.y+35},
  nura:{x:p.dungeon1.x-85,y:p.dungeon1.y+65},lin:{x:p.envoy.x+72,y:p.envoy.y+48},harun:{x:p.camp.x-58,y:p.camp.y+62},zhao:{x:p.envoy.x+112,y:p.envoy.y-42}
 }).map(([id,z])=>({...z,id,t:'n254Civil',n254Art:paintNames[id][2],name:paintNames[id][0],role:paintNames[id][1],fx:1}));
};
const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),validHero=()=>!!(P&&E.faction(P)&&!room&&!root.__newenTutorialPractice);
const surface=()=>validHero()&&M.surface()&&!root.Newen18254MarchaDungeons?.active?.();
const realm=()=>surface()||validHero()&&gw===4&&!E.excursion();
function progress(make=false){
 if(!P)return null;
 if(make&&!P[K])P[K]={step:0,on:false,counts:{},myths:{},dungeons:{},finished:false};
 return P[K]||null;
}
function task(q){return q?.finished?null:step[q?.step||0];}
const done=(q,s)=>!!(q?.on&&s&&s.goals.every(([k,n])=>(q.counts?.[k]||0)>=n));
function nearest(range=106){return npcs().map(n=>[n,dst(n,P)]).sort((a,b)=>a[1]-b[1]).find(v=>v[1]<range)?.[0];}
function mythAt(){
 if(!validHero())return null;
 if(surface()&&nearest(130)?.id==='li')return 'water';
 if(gw!==4||E.excursion())return null;
 if(root.Newen1875Subsoil.active()&&ent.some(e=>e.n375Ally&&dst(e,P)<140))return 'king';
 if(!root.Newen1875Subsoil.active()&&E.surface()&&!root.Newen18212Rose?.active?.()&&!root.Newen18218EuropeCaves?.active?.()){
  const n=root.Newen18218Story?.npcs?.().find(a=>a.id==='french');
  if(n&&dst(n,P)<120)return 'hunt';
 }
 return null;
}
function xpTo(target){
 if(target<=P.lvl)return;
 let sum=-Math.max(0,Number(P.xp)||0);
 for(let n=P.lvl;n<target;n++)sum+=need(n);
 const bonus=P.scrolls?.xp2?.t>0?2:1;
 gainXp(Math.max(0,Math.ceil(sum/(.75*bonus))),'mission');
}
function record(k){
 const q=progress(),s=task(q);if(!q?.on||!s)return false;
 const v=s.goals.find(g=>g[0]===k);if(!v)return false;
 q.counts??={};if((q.counts[k]||0)>=v[1])return false;
 q.counts[k]=(q.counts[k]||0)+1;save();return true;
}
addEventListener('newen:marcha-dungeon',e=>{
 if(!validHero()||gw!==WLD)return;
 const id=e.detail?.id;if(!['aljibe','ciudadela'].includes(id))return;
 const q=progress(true);q.dungeons??={};q.dungeons[id]=true;record('dungeon:'+id);save();
});
const layout=document.createElement('style');layout.textContent=`
#n254-talk,#n254-myth{position:fixed;z-index:54;left:50%;transform:translateX(-50%);background:#233a40;color:#fff0c7;border:1px solid #bb8a59;border-radius:9px;padding:8px 13px;min-height:40px;white-space:nowrap;font:700 13px system-ui;touch-action:manipulation}
#n254-talk{bottom:max(212px,25dvh)}#n254-myth{bottom:max(258px,31dvh);background:#354338}
#n254-story[hidden],#n254-talk[hidden],#n254-myth[hidden]{display:none!important}
#n254-story{position:fixed;inset:0;z-index:2147482705;display:grid;place-items:center;background:#102027b5;padding:13px;color:#f9eddb;font:14px/1.42 system-ui}
#n254-story section{width:min(508px,100%);box-sizing:border-box;max-height:calc(100dvh - 30px);overflow:auto;padding:15px;background:#26393c;border:1px solid #b38c62;border-radius:12px}
#n254-story h2{font-size:22px;margin:6px 0}#n254-story p{margin:8px 0}#n254-story small{color:#edcf9a}
#n254-story footer{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}#n254-story button{min-height:42px;border-radius:8px;padding:7px 11px;color:#fff0ce;background:#35484a;border:1px solid #a88b65;touch-action:manipulation}
@media(max-height:490px){#n254-talk{bottom:85px}#n254-myth{bottom:132px}}
`;document.head.append(layout);
const btn=(id,text)=>{const b=document.createElement('button');b.id=id;b.type='button';b.hidden=true;b.textContent=text;document.body.append(b);return b;};
const talk=btn('n254-talk','Hablar'),lore=btn('n254-myth','Escuchar relato');
const panel=document.createElement('div');panel.id='n254-story';panel.hidden=true;document.body.append(panel);
let session=null;
function sayVoice(text,id){
 const s=root.speechSynthesis,U=root.SpeechSynthesisUtterance;if(!s||!U)return false;
 const spanish=s.getVoices().filter(v=>v.localService&&/^es([-_]|$)/i.test(v.lang));
 if(!spanish.length)return false;
 const vo=voices[id]||voices.safiya,style=Object.keys(voices).indexOf(id);
 const msg=new U(text);msg.voice=spanish[Math.max(0,style)%spanish.length];msg.lang=msg.voice.lang;
 msg.pitch=vo.pitch;msg.rate=vo.rate;s.cancel();s.speak(msg);return true;
}
function close(){panel.hidden=true;session=null;if(state===DIALOG)state='play';root.speechSynthesis?.cancel?.();}
function render(note=''){
 if(!session)return;
 const q=progress(),s=task(q),n=session.n,m=myths[session.m];
 let body='',a='',text='',voice=n?.id||'safiya',title='';
 if(m){
  title=m.title;text=m.line;voice=m.voice;body='<p>'+m.line+'</p><small>'+m.note+'</small>';
  if(!q?.myths?.[session.m])a='<button data-act="note">Anotar en el diario</button>';
  else body+='<p>✓ Relato anotado.</p>';
 }else{
  title=s?.title||'Rutas abiertas';text=(n.id===s?.who?s.line:null)||(n.id==='lin'?'La guardia del puerto protege a los viajeros de cualquier origen.':n.id==='harun'?'Abrimos este mercado cuando las rutas eran seguras. No dejaremos que el Sello Roto lo cierre.':n.id==='zhao'?'Guardo las versiones que trae cada caravana. Una historia compartida no tiene por qué contarse igual.':'El siguiente paso es conversar con '+(s?paintNames[s.who][0]:'la gente de los campamentos')+'.');
  body='<p>'+text+'</p>';
  if(s){
   const list=s.goals.map(([k,v])=>{
    const who=paintNames[k.split(':')[1]]?.[0];
    const names={guard:'Custodios del Sello Roto', 'dungeon:aljibe':'Jefe del Aljibe de la Media Luna','dungeon:ciudadela':'Jefa de la Ciudadela del Viento'};
    return '<li>'+(names[k]||'Hablar con '+who)+' · '+(q?.counts?.[k]||0)+'/'+v+'</li>';
   }).join('');
   body+='<ul>'+list+'</ul>';
   if(n.id===s.who&&!q?.on)a=P.lvl>=s.lv?'<button data-act="accept">Aceptar misión</button>':'<small>Requiere nivel '+s.lv+'</small>';
   if(n.id===s.who&&done(q,s))a='<button data-act="claim">Entregar misión</button>';
  }
 }
 session.voice=voice;session.text=text;
 panel.innerHTML='<section role="dialog" aria-modal="true"><small>'+(n?n.name+' · '+n.role:'RELATOS DE LOS CAMINOS')+'</small><h2>'+title+'</h2>'+body+'<p role="status">'+note+'</p><footer>'+a+'<button data-act="voice">▶ Escuchar voz</button><button data-act="close">Volver</button></footer></section>';
}
function open(n,m){
 if(state!=='play'||!ov.hidden||newenMenuPaused()||(!m&&!n))return false;
 auto=false;state=DIALOG;session={n,m};
 if(n)record('visit:'+n.id);
 render();panel.hidden=false;return true;
}
talk.onclick=()=>{if(surface())open(nearest(),null);};
lore.onclick=()=>{const m=mythAt();if(m)open(null,m);};
panel.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-act]')?.dataset.act;
 if(e.target===panel||cmd==='close'){close();return;}
 if(!session||state!==DIALOG)return;
 if(cmd==='voice'){if(!sayVoice(session.text,session.voice))render('Este dispositivo no tiene una voz española instalada. El texto sigue disponible.');return;}
 if(cmd==='note'&&myths[session.m]){
  const q=progress(true);q.myths??={};q.myths[session.m]=true;save();render();return;
 }
 if(!surface()&&!(validHero()&&gw===WLD&&!root.Newen18254MarchaDungeons?.active?.()))return;
 const q=progress(true),s=task(q);
 if(!s||session.n?.id!==s.who)return;
 if(cmd==='accept'&&!q.on&&P.lvl>=s.lv){
  q.on=true;q.counts={};
  for(const [k] of s.goals){const id=k.split(':')[1];if(k.startsWith('dungeon:')&&q.dungeons?.[id])q.counts[k]=1;}
  save();render();
 }else if(cmd==='claim'&&done(q,s)){
  q.step++;q.on=false;q.counts={};q.finished=q.step>=step.length;
  P.cu=(P.cu||0)+s.coins;xpTo(s.end);
  if(q.finished){P.tl??=[];if(!P.tl.includes('Guardián de las Caravanas'))P.tl.push('Guardián de las Caravanas');}
  save();render('✓ '+s.handoff);
 }
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopImmediatePropagation();close();}},true);
function fill(){
 if(!surface())return;
 if(!ent.some(e=>e.t==='n254Civil'))ent.push(...npcs());
 if(!ent.some(e=>e.n254Field)){
  const p=cast().field;if(!p)return;
  for(const [dx,dy,bolt] of [[-180,-90,0],[-80,170,1],[135,-122,0],[205,90,1],[355,-16,0],[435,134,1]]){
   const e=mk('indio',26,0);Object.assign(e,{x:p.x+dx,y:p.y+dy,n254Field:true,n254Art:'guard',n255Role:bolt?'bolt':'knife',n255Home:{x:p.x+dx,y:p.y+dy},n255Cool:31,wind:0,lvl:bolt?43:41,sex:'h',spawn:0,hp:bolt?350:405,mhp:bolt?350:405,dmg:bolt?36:42,armor:bolt?8:11,sp:0,cd:1e8});e.n254Label=bolt?'Vigía del Sello Roto':'Custodio del Sello Roto';ent.push(e);
  }
 }
 for(const e of ent)if(e.n254Field&&e.dead&&Number.isFinite(e.n254Respawn)&&T>=e.n254Respawn&&dst(e,P)>175){
  Object.assign(e,e.n255Home,{n254Respawn:null,dead:false,hp:e.mhp,wind:0,warn:null,n255Cool:32,cd:1e8,spawn:0,n254Paid:false});
 }
}
const origKill=onKill;onKill=function(e){
 if(!e?.n254Field)return origKill.apply(this,arguments);
 if(!surface()||e.n254Paid)return;e.n254Paid=true;e.dead=true;e.n254Respawn=T+1680;
 kills++;gainXp(260,'combat');P.cu=(P.cu||0)+(e.n255Role==='bolt'?19:15);if(e.n255Role==='bolt')inv.hueso=(inv.hueso||0)+1;else inv.cuero=(inv.cuero||0)+1;
 record('guard');save();
};
const oldUpdate=update;update=function(){
 const r=oldUpdate.apply(this,arguments);
 if(state==='play'){if(surface())fill();if(!panel.hidden)close();}root.Newen18255MarchaCombat?.fieldStep();
 const n=state==='play'&&ov.hidden&&!newenMenuPaused()&&surface()?nearest():null;
 const m=state==='play'&&ov.hidden&&!newenMenuPaused()?mythAt():null;
 talk.hidden=!n;lore.hidden=!m;
 if(n)talk.textContent='Hablar · '+n.name;
 if(m)lore.textContent='Relato · '+myths[m].title;
 return r;
};
root.Newen18254MarchaStory={npcs,chapters:step.map(s=>s.title),progress:()=>JSON.parse(JSON.stringify(progress()||{})),mythAt,sayVoice};
})(window);

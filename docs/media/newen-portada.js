(() => {
'use strict';
const base=new URL('fondos/',document.currentScript.src), hero=document.getElementById('inicio'),trailer=document.getElementById('trailer');
if(!hero||!trailer)return;
const items=[['batalla-newen.webp','La batalla del mundo Newen','Las facciones en el campo de batalla.'],['guardianes-elementales.webp','El choque de los guardianes','Cai Cai, Antu y Quetzalcóatl.'],['guardianes-paisaje.webp','El horizonte ancestral','La batalla elemental sobre la cordillera.']];
const img=new Image();img.alt='Newen Survival: batalla fantástica de las facciones';img.width=1672;img.height=941;img.decoding='async';img.fetchPriority='high';
img.onload=()=>{
if(document.getElementById('ns-battle-stage'))return;
const style=document.createElement('style');
style.textContent=`
body.ns-battle-ready{background:linear-gradient(#141418de,#141418f5),var(--ns-battle-art) center top/cover fixed}
.ns-battle-ready #inicio{padding:0;min-height:0;overflow:hidden}
.ns-battle-ready #inicio .stars,.ns-battle-ready #inicio .ns-hero-art,.ns-battle-ready #inicio .official-logo{display:none}
.ns-battle-ready #inicio .ns-hero-content{display:block;padding:20px;text-align:center}
.ns-battle-ready #inicio .ns-hero-copy{max-width:none}
.ns-battle-ready #inicio h1{font-size:clamp(24px,4vw,42px);margin:4px auto}
.ns-battle-ready #inicio h1 br{display:none}
.ns-battle-ready #inicio .actions,.ns-battle-ready #inicio .ns108-facts,.ns-battle-ready #inicio .ns-download-quick>div{justify-content:center}
.ns-battle-stage{position:relative;isolation:isolate;overflow:hidden;background:#18151d;aspect-ratio:1672/941}
.ns-battle-stage img{width:100%;height:100%;display:block;object-fit:contain}
.ns-battle-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen}
.ns-battle-fx .bolt{fill:none;stroke-linecap:round;stroke-width:8;stroke-dasharray:100;stroke-dashoffset:100;opacity:0;animation:nsBolt 9s linear infinite}
.ns-battle-fx .bolt.core{stroke-width:3}
.ns-battle-fx .glow{transform-box:fill-box;transform-origin:center;opacity:0;animation:nsGlow 9s ease-in-out infinite}
.ns-battle-stage.ns-paused .ns-battle-fx *,.ns-battle-stage.ns-away .ns-battle-fx *{animation-play-state:paused!important}
.ns-battle-stage.ns-paused .ns-battle-fx{visibility:hidden}
.ns-battle-controls{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 14px;background:#201b25;border-top:1px solid #927346}
.ns-battle-controls button{border:1px solid #ac8a55;border-radius:8px;background:#3a2d3c;color:#ffe6b6;padding:8px 12px;min-height:44px}
.ns-wall-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px;margin-bottom:14px}
.ns-wall-card{overflow:hidden;padding:0!important}
.ns-wall-card[hidden],#trailer[hidden]{display:none!important}
.ns-wall-card img{display:block;width:100%;aspect-ratio:1672/941;object-fit:cover}
.ns-wall-card>div{padding:14px}
@keyframes nsBolt{0%,6%{stroke-dashoffset:100;opacity:0}10%{opacity:.85}19%{stroke-dashoffset:0;opacity:.85}28%,100%{stroke-dashoffset:-100;opacity:0}}
@keyframes nsGlow{0%,7%{opacity:0;transform:scale(.65)}14%{opacity:.65;transform:scale(1.05)}23%,100%{opacity:0;transform:scale(1.45)}}
@media(max-width:650px){body.ns-battle-ready{background:#18151c}.ns-battle-ready #inicio .ns-hero-content{padding:14px}.ns-battle-controls{font-size:12px}}
@media(prefers-reduced-motion:reduce){.ns-battle-fx{display:none!important}.ns-battle-fx *{animation:none!important}.ns-battle-controls button{display:none}}
`;
document.head.append(style);document.body.classList.add('ns-battle-ready');document.body.style.setProperty('--ns-battle-art','url("'+img.src+'")');
const stage=document.createElement('div');stage.className='ns-battle-stage';stage.id='ns-battle-stage';stage.append(img);
const attacks=[['#27c9ff','M490 600 Q640 485 920 596',.3],['#ffb535','M1350 567 Q1175 492 920 596',1.35],['#69ff86','M470 451 Q666 450 920 596',2.4],['#c570ff','M775 529 Q900 485 1150 605',4.1]];
const glows=[[176,223,90,'#32b6ff',0],[739,84,112,'#ff9f20',1.35],[1192,218,85,'#21ff75',2.4],[920,596,95,'#ffbe50',3.15],[1150,605,75,'#b33aff',4.9]];
stage.insertAdjacentHTML('beforeend','<svg class="ns-battle-fx" viewBox="0 0 1672 941" aria-hidden="true" focusable="false"><defs>'+glows.map((g,i)=>'<radialGradient id="ns-g'+i+'"><stop stop-color="'+g[3]+'" stop-opacity=".9"/><stop offset="1" stop-color="'+g[3]+'" stop-opacity="0"/></radialGradient>').join('')+'</defs>'+glows.map((g,i)=>'<circle class="glow" cx="'+g[0]+'" cy="'+g[1]+'" r="'+g[2]+'" fill="url(#ns-g'+i+')" style="animation-delay:'+g[4]+'s"/>').join('')+attacks.map(g=>'<path class="bolt" pathLength="100" stroke="'+g[0]+'" d="'+g[1]+'" style="animation-delay:'+g[2]+'s"/><path class="bolt core" pathLength="100" stroke="#fff8e2" d="'+g[1]+'" style="animation-delay:'+g[2]+'s"/>').join('')+'</svg>');
const controls=document.createElement('div');controls.className='ns-battle-controls';controls.innerHTML='<span>✦ Ilustración promocional animada</span><a href="#fondos">Descargar fondos HD</a><button type="button" aria-pressed="false">Pausar animación</button>';
const toggle=controls.querySelector('button');toggle.onclick=()=>{const p=stage.classList.toggle('ns-paused');toggle.setAttribute('aria-pressed',String(p));toggle.textContent=p?'Reanudar animación':'Pausar animación'};
hero.prepend(controls);hero.prepend(stage);
let visible=true;const sync=()=>stage.classList.toggle('ns-away',document.hidden||!visible);
if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(stage);
document.addEventListener('visibilitychange',sync);
const actions=hero.querySelector('.actions');if(actions){const a=document.createElement('a');a.className='btn primary';a.href='jugar/';a.textContent='Jugar ahora';actions.prepend(a)}
const gallery=document.createElement('section');gallery.className='section';gallery.id='fondos';gallery.innerHTML='<span class="eyebrow">✦ Arte oficial</span><h2>Fondos de pantalla</h2><p>Descarga gratis las ilustraciones promocionales para tu escritorio, sin barra de carga.</p><div class="ns-wall-grid"></div><p class="note">Arte promocional conceptual, no capturas del juego.</p>';
const grid=gallery.querySelector('.ns-wall-grid');
for(const [file,title,desc] of items){const im=new Image();im.alt=title;im.width=1672;im.height=941;im.decoding='async';const card=document.createElement('article');card.className='card ns-wall-card';card.hidden=true;const box=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('a');h.textContent=title;p.textContent=desc;a.className='btn';a.textContent='Descargar fondo';a.href=new URL(file,base).href;a.download='Newen-Survival-'+file;box.append(h,p,a);card.append(im,box);grid.append(card);im.onload=()=>card.hidden=false;im.onerror=()=>card.remove();im.src=a.href}
trailer.before(gallery);trailer.hidden=true;trailer.querySelector('video')?.pause();
const more=document.createElement('button');more.className='btn';more.type='button';more.setAttribute('aria-expanded','false');more.textContent='Ver tráiler anterior';more.onclick=()=>{trailer.hidden=!trailer.hidden;more.setAttribute('aria-expanded',String(!trailer.hidden));more.textContent=trailer.hidden?'Ver tráiler anterior':'Ocultar tráiler';if(trailer.hidden)trailer.querySelector('video')?.pause()};gallery.append(more);
const nav=document.getElementById('ns-navlinks');if(nav){const a=document.createElement('a');a.href='#fondos';a.textContent='Fondos HD';nav.append(a)}
};
fetch(new URL('manifest.json',base),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(m=>{if(m?.enabled===true)img.src=new URL(items[0][0],base).href}).catch(()=>{});
})();
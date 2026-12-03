(() => {
'use strict';
const base=new URL('gallery-hd/',document.currentScript.src);
fetch(new URL('manifest.json',base),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(data=>{
if(!data?.entries?.length)return;
const skins=document.getElementById('skins'), bestiary=document.getElementById('leyendas');
if(!bestiary)return;
const groups=[['skins','Skins HD'],['bosses','Jefes y fases'],['pets','Mascotas'],['npcs','Guardianes'],['art','Diseños alternativos']];
const labels={idle:'Reposo',walk:'Movimiento',attack:'Ataque',skill:'Poder',support:'Apoyo',ultimate:'Definitiva',antu_idle:'Antu · Reposo',antu_walk:'Antu · Movimiento',antu_skill:'Antu · Poder'};
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x};
const css=el('style');css.textContent=`
#galeria-hd{scroll-margin-top:95px}
.ns-hd-tabs,.ns-hd-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.ns-hd-tabs button,.ns-hd-actions button,.ns-hd-pause{padding:10px 14px;border:1px solid #9a7a4e;background:#221c29;color:#f5dfbf;border-radius:8px;font:inherit;min-height:44px;cursor:pointer}
.ns-hd-tabs button[aria-pressed=true],.ns-hd-actions button[aria-pressed=true]{background:#573b64;border-color:#e6c27a;color:#fff1c7}
.ns-hd-layout{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;padding:16px}
.ns-hd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;align-content:start;max-height:520px;overflow:auto;padding:4px}
.ns-hd-tile{background:#191923;border:1px solid #7b6650;border-radius:9px;color:#f3dfc5;padding:6px;min-width:0;cursor:pointer;font:inherit;line-height:1.2;font-size:12px}
.ns-hd-tile[aria-pressed=true]{border-color:#f4d58d;box-shadow:0 0 0 2px #ab7ce055;background:#38243c}
.ns-hd-tile img{display:block;width:100%;aspect-ratio:1;object-fit:contain}
.ns-hd-view{min-width:0;text-align:center;align-self:start}
.ns-hd-stage{background:radial-gradient(ellipse at 50% 72%,#51405b,#20232f 52%,#17171e);border:1px solid #8c704c;border-radius:12px;overflow:hidden}
.ns-hd-stage img{display:block;width:min(100%,360px);aspect-ratio:1;object-fit:contain;margin:auto}
.ns-hd-view h3{margin:10px 0 3px}.ns-hd-view p{margin:4px 0}.ns-hd-actions{justify-content:center}
@media(max-width:650px){.ns-hd-layout{grid-template-columns:1fr;padding:10px}.ns-hd-view{grid-row:1}.ns-hd-stage img{width:min(100%,240px)}.ns-hd-grid{max-height:265px;grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}.ns-hd-tabs button,.ns-hd-actions button{font-size:12px;padding:8px 10px}}
`;document.head.append(css);
const sec=el('section','section');sec.id='galeria-hd';sec.append(el('span','eyebrow','✦ Colección actualizada · '+data.version),el('h2','','Galería HD-2D'),el('p','','Explora los sprites reales de Newen Survival. Selecciona un diseño y sus fotogramas de movimiento, ataque o habilidad. Los efectos de combate y rituales completos se ejecutan en el juego.'));
const tabs=el('div','ns-hd-tabs'),layout=el('div','frame ns-hd-layout'),grid=el('div','ns-hd-grid'),view=el('div','ns-hd-view'),stage=el('div','ns-hd-stage'),preview=el('img'),title=el('h3'),note=el('p','note'),actions=el('div','ns-hd-actions'),pause=el('button','ns-hd-pause');
preview.width=320;preview.height=320;stage.append(preview);pause.type='button';view.append(stage,title,note,actions,pause);layout.append(grid,view);sec.append(tabs,layout);
let group='skins',selected=null,action='idle',paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const url=n=>new URL(n,base).href;
function paint(){if(!selected)return;const a=selected.actions[action];if(!a)return;preview.src=url(paused?a.still:a.image);preview.alt=selected.title+' · '+(labels[action]||action);title.textContent=selected.title;note.textContent=selected.note;pause.hidden=a.frames<2;pause.textContent=paused?'Reproducir animación':'Pausar animación';pause.setAttribute('aria-pressed',String(paused));for(const b of actions.children)b.setAttribute('aria-pressed',String(b.dataset.action===action))}
function select(entry){selected=entry;action=Object.hasOwn(entry.actions,'idle')?'idle':Object.keys(entry.actions)[0];actions.replaceChildren();for(const a of Object.keys(entry.actions)){const b=el('button','',labels[a]||a);b.type='button';b.dataset.action=a;b.onclick=()=>{action=a;paint()};actions.append(b)}for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.id===entry.id));paint()}
function show(g){group=g;grid.replaceChildren();const rows=data.entries.filter(e=>e.group===g);for(const e of rows){const b=el('button','ns-hd-tile');b.type='button';b.dataset.id=e.id;const im=el('img');im.alt='';im.loading='lazy';im.width=320;im.height=320;im.src=url((e.actions.idle||Object.values(e.actions)[0]).still);b.append(im,el('span','',e.title));b.onclick=()=>select(e);grid.append(b)}for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.group===g));if(rows.length)select(rows[0])}
for(const [g,label] of groups){if(!data.entries.some(e=>e.group===g))continue;const b=el('button','',label);b.type='button';b.dataset.group=g;b.onclick=()=>show(g);tabs.append(b)}
pause.onclick=()=>{paused=!paused;paint()};
bestiary.before(sec);const nav=document.getElementById('ns-navlinks');if(nav){const a=el('a','','Galería HD');a.href='#galeria-hd';nav.append(a)}
if(skins){const link=el('a','btn primary','Ver los 29 atlas cosméticos HD');link.href='#galeria-hd';skins.prepend(link);const p=skins.querySelector('p');if(p)p.textContent='La galería HD usa los recursos cosméticos de la versión publicada. Desde 18.163 muestra las nuevas capas modulares sobre Cacu, sin arma. Para combinar personajes, armas y alas utiliza el probador de equipamiento.'}
show(group);
}).catch(e=>console.warn('Galería HD no disponible',e));
})();
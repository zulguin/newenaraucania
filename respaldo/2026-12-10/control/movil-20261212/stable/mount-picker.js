// UI only: use the existing roster, ownership and selectMount guard.
const newenEstabloRetratos = new Map();
const newenEstabloObservadores = new WeakMap();
const newenEstabloCola = [];
let newenEstabloCargando = 0;
function newenEstabloCargar(){
  while(newenEstabloCargando < 2 && newenEstabloCola.length) {
    const tile = newenEstabloCola.shift();
    if(!tile.isConnected) continue;
    newenEstabloCargando++;
    newenEstabloRetrato(tile).finally(()=>{
      newenEstabloCargando--;
      newenEstabloCargar();
    });
  }
}
async function newenEstabloDibujar(id){
  const cfg=Fi.find(m=>m.id===id);
  if(!cfg) throw Error('Montura desconocida');
  const source=(await Lg(cfg.skin)).image;
  const cols=Math.max(1,cfg.cols|0),rows=Math.max(1,cfg.rows|0);
  const iw=source.naturalWidth||source.width,ih=source.naturalHeight||source.height;
  const row=Math.max(0,Math.min(rows-1,cfg.idle|0));
  const cw=Math.floor(iw/cols),ch=Math.floor(ih/rows);
  if(!cw||!ch) throw Error('Atlas de montura vacío');
  const sample=document.createElement('canvas');
  sample.width=Math.max(1,Math.round(cw*Math.min(1,320/Math.max(cw,ch))));
  sample.height=Math.max(1,Math.round(ch*Math.min(1,320/Math.max(cw,ch))));
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,0,row*ch,cw,ch,0,0,sample.width,sample.height);
  let x0=0,y0=0,x1=sample.width,y1=sample.height;
  try {
    const {data}=ctx.getImageData(0,0,sample.width,sample.height);
    let l=x1,t=y1,r=-1,b=-1;
    for(let y=0;y<sample.height;y++)for(let x=0;x<sample.width;x++){
      if(data[(y*sample.width+x)*4+3]<30) continue;
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    }
    if(r>=l&&b>=t) {x0=l;y0=t;x1=r+1;y1=b+1;}
    else throw Error('Pose de montura vacía');
  } catch(err) {
    if(err?.name!=='SecurityError') throw err;
  }
  const out=document.createElement('canvas');
  out.width=216;out.height=116;
  const w=x1-x0,h=y1-y0,k=Math.min(196/w,104/h);
  const g=out.getContext('2d');
  g.imageSmoothingQuality='high';
  g.drawImage(sample,x0,y0,w,h,(216-w*k)/2,(116-h*k)/2,w*k,h*k);
  return out;
}
async function newenEstabloRetrato(canvas){
  const id=canvas.dataset.mount;
  if(!newenEstabloRetratos.has(id)) {
    newenEstabloRetratos.set(id,newenEstabloDibujar(id).catch(err=>{
      newenEstabloRetratos.delete(id);
      throw err;
    }));
  }
  try {
    const art=await newenEstabloRetratos.get(id);
    if(!canvas.isConnected) return;
    canvas.getContext('2d').drawImage(art,0,0);
    canvas.dataset.ready='true';
  } catch(_) {
    if(!canvas.isConnected) return;
    canvas.hidden=true;
    canvas.parentElement.querySelector('.establoSinFoto').hidden=false;
  }
}
function newenEstabloVisual(host,mounts,select,refresh){
  newenEstabloObservadores.get(host)?.();
  const mk=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e};
  host.append(mk('h2','skinHeading','Monturas'));
  const caption=mk('p','establoIntro','Elige por su imagen. Solo puedes seleccionar monturas disponibles y estando a pie.');
  host.append(caption);
  const owned=mounts.filter(m=>!m.locked).sort((a,b)=>Number(b.active)-Number(a.active));
  const locked=mounts.filter(m=>m.locked);
  const status=mk('p','establoEstado');
  status.setAttribute('role','status');
  host.append(status);
  let observer=null;
  if(typeof IntersectionObserver==='function') {
    observer=new IntersectionObserver(entries=>{
      if(!host.querySelector('.establoGrid')) {observer.disconnect();return;}
      for(const e of entries) if(e.isIntersecting||!e.target.isConnected) {
        observer.unobserve(e.target);
        if(e.target.isConnected){newenEstabloCola.push(e.target);newenEstabloCargar();}
      }
    },{rootMargin:'36px'});
  }
  const grid=mk('ul','establoGrid');
  grid.setAttribute('aria-label','Monturas disponibles');
  host.append(grid);
  const dialog=host.closest('#heroPanel');
  const watcher=new MutationObserver(()=>{
    if(!grid.isConnected||host.hidden||dialog?.hidden) disconnect();
  });
  function disconnect(){observer?.disconnect();watcher.disconnect();newenEstabloObservadores.delete(host);}
  watcher.observe(host,{childList:true,attributes:true,attributeFilter:['hidden']});
  if(dialog) watcher.observe(dialog,{attributes:true,attributeFilter:['hidden']});
  newenEstabloObservadores.set(host,disconnect);
  if(!owned.length)grid.append(mk('li',null,'Aún no tienes monturas disponibles para este personaje.'));
  let choosing=false;
  for(const mount of owned) {
    const card=mk('li','establoFicha'+(mount.active?' establoActiva':''));
    const frame=mk('div','establoMarco');
    const img=mk('canvas','establoRetrato');
    img.width=216;img.height=116;img.dataset.mount=mount.id;
    img.setAttribute('role','img');
    img.setAttribute('aria-label','Retrato de '+mount.name);
    const fallback=mk('span','establoSinFoto','Retrato no disponible');
    fallback.hidden=true;
    frame.append(img,fallback);
    const name=mk('strong','establoNombre',mount.name);
    const state=mk('span','establoEtiqueta',mount.active?'En uso':'Disponible');
    const button=mk('button','establoElegir',mount.active?'Seleccionada':'Elegir');
    button.type='button';
    button.disabled=!!mount.active;
    button.setAttribute('aria-label',(mount.active?'Seleccionada: ':'Elegir ')+mount.name);
    if(mount.active)card.dataset.active='true';
    card.append(frame,name,state,button);
    grid.append(card);
    if(observer) observer.observe(img);
    else {newenEstabloCola.push(img);newenEstabloCargar();}
    button.onclick=async()=>{
      if(choosing||mount.active||mount.locked) return;
      choosing=true;
      button.disabled=true;
      try {
        if(await select(mount.id)) {
          if(grid.isConnected&&!host.hidden&&!dialog?.hidden) {
            disconnect(); refresh();
            const current=host.querySelector('.establoEstado');
            if(current) current.textContent='Montura seleccionada: '+mount.name;
          }
          return;
        }
        status.textContent='No se pudo cambiar la montura. Desmonta primero y vuelve a intentarlo.';
      } catch(_) {
        status.textContent='No se pudo cargar la montura. Intenta nuevamente.';
      } finally {
        choosing=false;
        button.disabled=false;
      }
    };
  }
  if(locked.length) {
    const details=mk('details','establoBloqueadas');
    const heading=mk('summary',null,'Por desbloquear ('+locked.length+')');
    const list=mk('ul','skinRows');
    for(const m of locked){
      const row=mk('li');
      row.append(mk('strong',null,m.name),mk('span',null,'Bloqueada'));
      list.append(row);
    }
    details.append(heading,list);host.append(details);
  }
}

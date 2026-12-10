// Clasificación diaria de Newen clásico, solo lectura. No publica puntajes de 2.5D.
(function installNewenDailyRanking(){
 const q=id=>document.getElementById(id);
 const panel=q('newenDailyBoard');
 if(!panel)return;
 const status=q('newenDailyStatus'), results=q('newenDailyResults'), connect=q('newenDailyConnect'), reload=q('newenDailyReload');
 const authapi='AIzaSyBT9H2BCQRaNLRs_pkBLqlfxivjsCEiTMc'; // Existing public Firebase client identifier; server rules still govern access.
 const db='https://newenranking-default-rtdb.firebaseio.com/enviosDiarios.json';
 const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
 let serial=0, pending=null;
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
 function day(){
  const t=Object.fromEntries(zone.formatToParts(new Date()).map(x=>[x.type,x.value]));
  const date=new Date(Date.UTC(+t.year,+t.month-1,+t.day-(Number(t.hour)<6?1:0)));
  return date.toISOString().slice(0,10);
 }
 function rank(raw,jornada){
  const n=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
  return Object.values(raw&&typeof raw==='object'?raw:{}).filter(r=>r&&typeof r==='object'&&(!jornada||r.day===jornada)).map(r=>({
   name:String(r.n??r.name??r.nombre??'').trim().slice(0,40), score:n(r.s??r.score??r.puntos),
   world:n(r.w??r.world??r.mundo), level:n(r.l??r.level??r.nivel), title:String(r.t??r.title??r.titulo??'').slice(0,60)
  })).filter(r=>r.name&&!['null','undefined'].includes(r.name)&&Number.isSafeInteger(r.score)).sort((a,b)=>b.score-a.score||b.level-a.level||a.name.localeCompare(b.name,'es')).slice(0,30);
 }
 async function getJSON(url,options={}){
  const rx=new AbortController(),timer=setTimeout(()=>rx.abort(),6500);
  try{
   const r=await fetch(url,{...options,signal:rx.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Object.assign(new Error('No se pudo conectar'),{status:r.status});
   const data=await r.json();
   if(data?.error)throw new Error('Respuesta no disponible');
   return data;
  }finally{clearTimeout(timer)}
 }
 async function token(anonymous){
  const cached=read('newen_fb_auth');
  if(cached?.idToken&&cached.expiresAt>Date.now()+60000)return cached.idToken;
  if(!cached?.refreshToken&&!anonymous)return null;
  if(pending)return pending;
  pending=(async()=>{
   const refresh=!!cached?.refreshToken;
   const out=await getJSON(refresh
    ?'https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(authapi)
    :'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+encodeURIComponent(authapi),{
    method:'POST',
    headers:{'Content-Type':refresh?'application/x-www-form-urlencoded':'application/json'},
    body:refresh?new URLSearchParams({grant_type:'refresh_token',refresh_token:cached.refreshToken}).toString():JSON.stringify({returnSecureToken:true})
   });
   const idToken=out?.idToken??out?.id_token;
   if(typeof idToken!=='string'||!idToken)throw new Error('Sesión no disponible');
   const expires=Number(out.expiresIn??out.expires_in??3600);
   write('newen_fb_auth',{idToken,refreshToken:out.refreshToken??out.refresh_token??cached?.refreshToken,expiresAt:Date.now()+Math.max(60,Number.isFinite(expires)?expires:3600)*1000});
   return idToken;
  })();
  try{return await pending}finally{pending=null}
 }
 function show(rows,empty){
  results.replaceChildren();
  if(!rows.length){
   const p=document.createElement('p');p.textContent=empty;results.append(p);return;
  }
  const items=document.createElement('ol');
  for(const r of rows){
   const li=document.createElement('li'), info=document.createElement('span'), name=document.createElement('b'), caption=document.createElement('small'), score=document.createElement('strong');
   name.textContent=r.name;caption.textContent=[r.title,r.level&&('Nv. '+r.level),r.world&&('Mundo '+r.world)].filter(Boolean).join(' · ');
   score.textContent=r.score.toLocaleString('es-CL');info.append(name,caption);li.append(info,score);items.append(li);
  }
  results.append(items);
 }
 function fallback(jornada){
  const cache=read('newen_25d_rank_daily_cache_v1');
  if(cache?.day===jornada&&Array.isArray(cache.rows)){
   status.textContent='Sin conexión al servidor · última consulta de hoy';
   return show(cache.rows,'La última consulta no tenía registros.');
  }
  const rows=rank(read('newen_rank'));
  status.textContent=rows.length?'Sin conexión al servidor · historial local del clásico':'Sin conexión al servidor';
  show(rows,'No hay una clasificación guardada en este dispositivo.');
 }
 async function load(anonymous=false){
  const turn=++serial,jornada=day();
  status.textContent='Consultando la jornada '+jornada+'…';
  connect.hidden=true;reload.disabled=true;results.replaceChildren();
  try{
   let key=await token(false).catch(()=>null),rows;
   if(anonymous&&!key)key=await token(true);
   try{rows=await getJSON(key?db+'?auth='+encodeURIComponent(key):db);}
   catch(e){
    if(e.status!==401&&e.status!==403)throw e;
    if(turn!==serial)return;
    fallback(jornada);
    status.textContent=key?'El servidor no autorizó la lectura de esta sesión.':'El servidor pide una sesión anónima para ver el ranking.';
    connect.hidden=!!key;return;
   }
   if(turn!==serial)return;
   const list=rank(rows,jornada);
   write('newen_25d_rank_daily_cache_v1',{day:jornada,rows:list});
   status.textContent='Servidor de Newen · jornada '+jornada;
   show(list,'Todavía no hay registros en esta jornada.');
  }catch{
   if(turn!==serial)return;
   fallback(jornada);
  }finally{if(turn===serial)reload.disabled=false}
 }
 for(const id of ['newenDailyEntry','newenDailyMaps'])q(id)?.addEventListener('click',()=>{
  if(!panel.open){window.dispatchEvent(new Event('blur'));panel.showModal();q('newenDailyClose').focus();}
  void load();
 });
 q('newenDailyClose').addEventListener('click',()=>panel.close());
 reload.addEventListener('click',()=>void load());
 connect.addEventListener('click',()=>void load(true));
 panel.addEventListener('keydown',e=>e.stopPropagation());
 panel.addEventListener('keyup',e=>e.stopPropagation());
 panel.addEventListener('close',()=>{++serial;reload.disabled=false;});
})();

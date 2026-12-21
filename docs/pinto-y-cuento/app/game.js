const $=id=>document.getElementById(id),app=$('main'),native=!!window.Voz
if(native){$('library').href='https://zulguin.github.io/newenaraucania/pinto-y-cuento/';$('how').remove()}
else if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
addEventListener('beforeinstallprompt',e=>{e.preventDefault();let b=$('install');b.hidden=false;b.style.display='inline-flex';b.onclick=()=>{e.prompt();b.style.display='none'}})
let promptText='',answers=[],good='',retry='',G,P
const mix=a=>{a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const go=s=>location.hash=s
function talk(t){
 if(native)return Voz.say(t)
 if(!window.speechSynthesis)return feedback('Lee en compañía. No se encontró una voz.',false)
 speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='es-CL';u.rate=.85;u.voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('es')&&v.localService)||null;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))feedback('Puedes leer la consigna en compañía.',false)};speechSynthesis.speak(u)
}
function feedback(s,a=true){if($('msg'))$('msg').textContent=s;if(a)talk(s)}
function choose(v){let s=answers.includes(v)?good:retry;feedback(s.replace('@',names[v]||v))}
function tile(i,fn='choose',label=true){return `<button class="tile" aria-label="${names[i]}" onclick="${fn}(${i})">${picture(i)}${label?names[i]:''}</button>`}
function colorIt(i){go('pintar/'+i)}
function home(){let sub=['Elige entre dos dibujos','Escucha y reconoce','Arriba, abajo y al lado','Descubre qué pasó','Letras y sílabas','Cuenta del 0 al 10','Busca el color','Encuentra al animal','32 dibujos para pintar']
 app.innerHTML=`<h1 style="font-size:36px">¿A qué jugamos?</h1><a class="btn" style="margin-bottom:20px;background:#88416c" href="#taller">✎ Taller de pintura</a><div class="grid">${titles.map((t,i)=>`<a class="card" href="#juego/${i}/0">${paper(i)}<div class="inside"><h3>${t}</h3><small>${sub[i]}</small></div></a>`).join('')}</div>`
}
function game(g,p){
 G=g;P=p
 let n=games[g].length,d=games[g][p],q='',body='',hint='',paint=-1,extra='',audio=''
 retry='¡Inténtalo otra vez!';good='¡Muy bien!'
 const options=(items)=>'<div class="center">'+mix(items).map(v=>`<button onclick='choose(${JSON.stringify(v)})'><b>${v}</b></button>`).join('')+'</div>'
 if(g===0){let [a,b,t,h]=d;q=t;answers=[a,b];good='Elegiste @. '+h;body=tile(a)+tile(b);extra=[a,b].map(i=>`<button class="light" onclick="colorIt(${i})">Pintar ${names[i]}</button>`).join('')}
 if(g===1){let [i,s,v,h]=d;paint=i;q='¿Quién hace «'+s+'»?';answers=[i];good=v+' '+h;retry='Escucha de nuevo. '+s;body=mix([i,games[1][(p+3)%n][0],games[1][(p+6)%n][0]]).map(j=>tile(j)).join('')}
 if(g===2){let [a,b,pos]=d;paint=a;q='¿Dónde está '+(['mariposa','pelota','manzana','luna'].includes(names[a])?'la ':'el ')+names[a]+'?';let side=pos.startsWith('al');answers=[side?'Al lado':pos.startsWith('encima')?'Encima':'Debajo'];good='¡Sí! Está '+pos+'.';body='<div style="width:100%" class="scene '+(side?'':'vertical')+'">'+(answers[0]==='Debajo'?[b,a]:[a,b]).map(picture).join('')+'</div>'+options(['Encima','Debajo','Al lado'])}
 if(g===3){let [t,ids,s,h]=d;q=t;hint=h;audio=s.split('|').join(' ')+ ' '+h;body=ids.map((i,j)=>`<div class="story">${tile(i,'readStory',false)}<p>${s.split('|')[j]}</p></div>`).join('');extra='<button onclick="readStory(-1)">Escuchar cuento</button>';paint=ids[0]}
 if(g===4){let [l,i]=d;paint=i;q='Busca la letra '+l;hint=names[i]+'  ·  '+sy[i].replaceAll('-',' · ');answers=[l];good='¡Sí! '+l+' de '+names[i]+'.';body='<div style="width:100%">'+tile(i,'colorIt',false)+'</div>'+options([l,...mix([... 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.replace(l,'')]).slice(0,2)]);let row=l==='G'?'ga gue gui go gu':l==='C'?'ca que qui co cu':'AEIOU'.includes(l)?'a e i o u':[...'aeiou'].map(x=>l.toLowerCase()+x).join(' ');extra=row.split(' ').map(v=>`<button class="light" onclick="talk('${v}')">${v}</button>`).join('')}
 if(g===5){let i=[0,24,8,16,20,19,2,26,0,9,3][p];q='¿Cuántos dibujos hay?';paint=p?i:-1;answers=[p];good='¡Sí! '+d.replaceAll('-','')+'.';body='<div class="tiles" style="width:100%;min-height:110px;border:2px dashed #a8c4c2;border-radius:14px;padding:8px">'+Array.from({length:p},(_,j)=>`<button class="tile" onclick="countOne(this)">${picture(i)}</button>`).join('')+'</div>'+options([p,(p+1)%11,(p+10)%11]);hint='Toca cada dibujo para contarlo.'}
 if(g===6){let [s,col,i,part]=d;paint=i;q='Busca el color '+s.replaceAll('-','');answers=[p];good='¡Sí! Ahora puedes pintar '+part+'.';body=mix([p,(p+2)%n,(p+5)%n]).map(j=>`<button aria-label="${games[g][j][0].replaceAll('-','')}" style="width:min(22vw,120px);aspect-ratio:1;border-radius:50%;border:2px solid #556677;background:#${games[g][j][1]}" onclick="choose(${j})"></button>`).join('')}
 if(g===7){paint=p;q='Encuentra este animal';audio='Busca '+names[p];hint=names[p].toUpperCase()+' · '+d;answers=[p];good='¡Sí! '+names[p]+'. '+d;body=mix([p,(p+5)%n,(p+9)%n]).map(i=>tile(i,'choose',false)).join('');extra=`<button class="light" onclick="talk('${sy[p].replaceAll('-',', ')}')">${sy[p].replaceAll('-',' · ')}</button>`}
 promptText=audio||q
 app.innerHTML=`<div id="stage"><div class="row"><a class="btn light" href="#inicio">‹ Juegos</a><span>${p+1} de ${n}</span><button onclick="talk(promptText)">▷ Escuchar</button></div><div class="play"><h1>${q}</h1><p>${hint}</p><div class="center">${body}</div><div id="msg" role="status"></div><div class="center">${extra}${paint<0?'':`<button onclick="colorIt(${paint})">✎ Pintar</button>`}</div></div><div class="row"><button class="light" ${p?'':'disabled'} onclick="go('juego/${g}/${p-1}')">‹ Anterior</button><button onclick="go('${p+1===n?'inicio':'juego/'+g+'/'+(p+1)}')">${p+1===n?'Terminar':'Siguiente ›'}</button></div></div>`
}
function countOne(el){el.disabled=true;el.style.background='#a2edd1';feedback(String(document.querySelectorAll('.tiles button:disabled').length))}
function readStory(i){let d=games[3][P];talk(i<0?promptText:d[2].split('|')[d[1].indexOf(i)])}
function route(){
 if(native)Voz.stop();else window.speechSynthesis?.cancel()
 let [r,g,p]=location.hash.slice(1).split('/');g=Number(g);p=Number(p)
 if(r==='inicio'||r==='taller')G=null; if(r==='juego'&&games[g]?.[p]!==undefined)game(g,p)
 else if(r==='taller')app.innerHTML='<a class="btn light" href="#inicio">‹ Juegos</a><h1 style="margin-top:16px">¿Qué quieres pintar?</h1><div class="tiles">'+names.map((v,i)=>tile(i,'colorIt')).join('')+'</div>'
 else if(r==='pintar'&&names[g])paintPage(g)
 else home()
 drawAll();scrollTo(0,0)
}
addEventListener('hashchange',route)
function paintPage(i){
 const key='pinto-v1-'+i
 app.innerHTML=`<div id="stage"><div class="row"><a class="btn light" href="#${G==null?'taller':'juego/'+G+'/'+P}">‹ Volver</a><strong>${names[i]}</strong><a href="#taller" onclick="G=null">Dibujos</a></div><div class="center palette">${games[6].map(([s,col],j)=>`<button aria-label="${s.replaceAll('-','')}" data-color="#${col}" class="dot ${j?'':'selected'}" style="background:#${col}"></button>`).join('')}</div><div class="center tools"><button id="bucket">Rellenar</button><button id="pen" class="light">Pincel</button><button id="undo" class="light">Deshacer</button></div><canvas width="384" height="384" id="paint" class="paint" aria-label="Dibujo para pintar"></canvas><div class="center tools"><button id="clear" class="light">Limpiar</button><button id="say">Escuchar</button>${native?'':'<button id="save">Descargar</button>'}</div><div id="msg" role="status">Elige un color y toca una zona.</div></div>`
 const el=$('paint'),c=el.getContext('2d',{willReadFrequently:true}),w=el.width,stack=[]
 let color='#e62e33',pen=false,down=false,mask,active=false
 function snap(){return c.getImageData(0,0,w,w)}
 function remember(){stack.push(snap());if(stack.length>10)stack.shift()}
 function persist(){try{localStorage.setItem(key,el.toDataURL());feedback('Dibujo guardado en este dispositivo.',false)}catch{feedback('No queda espacio para guardar este dibujo.',false)}}
 ready.then(async()=>{draw(el,i);mask=snap().data;try{let url=localStorage.getItem(key);if(url){let image=new Image();image.src=url;await image.decode();c.drawImage(image,0,0)}}catch{}active=true})
 document.querySelectorAll('.dot').forEach(b=>b.onclick=()=>{document.querySelector('.selected').classList.remove('selected');b.classList.add('selected');color=b.dataset.color;feedback(b.ariaLabel||b.getAttribute('aria-label'))})
 function mode(v){pen=v;$('bucket').className=v?'light':'';$('pen').className=v?'':'light';feedback(v?'Desliza el dedo para pintar.':'Toca una zona para rellenarla.',false)}
 $('pen').onclick=()=>mode(true);$('bucket').onclick=()=>mode(false)
 $('clear').onclick=()=>{if(active){remember();draw(el,i);persist()}}
 $('undo').onclick=()=>{if(stack.length){c.putImageData(stack.pop(),0,0);persist()}else feedback('Sin cambios para deshacer.',false)}
 $('say').onclick=()=>talk(names[i]+'. '+sy[i].replaceAll('-',', '))
 if($('save'))$('save').onclick=()=>{let a=document.createElement('a');a.href=el.toDataURL();a.download=names[i]+'.png';a.click()}
 function point(e){let r=el.getBoundingClientRect();return [Math.floor((e.clientX-r.left)*w/r.width),Math.floor((e.clientY-r.top)*w/r.height)]}
 function fill(x,y){
 let im=snap(),d=im.data,seen=new Uint8Array(w*w),q=[x+y*w],rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16))
 while(q.length){let t=q.pop(),m=t*4;if(t<0||t>=w*w||seen[t]||mask[m]<170)continue;seen[t]=1;d.set(rgb,m);if(t%w)q.push(t-1);if(t%w<w-1)q.push(t+1);q.push(t-w,t+w)}
 c.putImageData(im,0,0)
 }
 el.onpointerdown=e=>{if(!active||!e.isPrimary)return;remember();let [x,y]=point(e);if(!pen){fill(x,y);persist();return}
 down=true;el.setPointerCapture(e.pointerId);c.strokeStyle=color;c.lineCap='round';c.lineWidth=13;c.beginPath();c.moveTo(x,y);c.lineTo(x+.01,y);c.stroke()}
 el.onpointermove=e=>{if(down&&e.isPrimary){c.lineTo(...point(e));c.stroke()}}
 el.onpointerup=el.onpointercancel=e=>{if(down&&e.isPrimary){down=false;let im=snap();for(let t=0;t<mask.length;t+=4)if(mask[t]<170)im.data.set(mask.subarray(t,t+3),t);c.putImageData(im,0,0);persist()}}
}
route()

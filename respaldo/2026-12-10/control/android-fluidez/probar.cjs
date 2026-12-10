const {execFileSync}=require('node:child_process'), assert=require('node:assert/strict'),fs=require('node:fs');
const variant=process.argv[2];assert.ok(['base','opt'].includes(variant));
const app='cl.zulguin.newenaraucania';
const adb=(...args)=>execFileSync('adb',args,{encoding:'utf-8',timeout:45000}).trim();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,message,attempts=90,gap=200){
 let error;for(let i=0;i<attempts;i++){try{const x=await fn();if(x)return x}catch(e){error=e}await wait(gap)}
 throw Error(message+(error?' '+error.message:''));
}
(async()=>{
 assert.equal(adb('shell','getprop','sys.boot_completed'),'1');
 assert.ok(['ro.kernel.qemu','ro.boot.qemu'].some(k=>adb('shell','getprop',k)==='1'));
 adb('shell','am','start','-W','-n',app+'/.MainActivity');
 const pid=await until(()=>adb('shell','pidof',app).split(/\s+/)[0],'Sin PID');
 const sock='webview_devtools_remote_'+pid;
 await until(()=>adb('shell','cat','/proc/net/unix').includes(sock),'Sin WebView');
 const port=adb('forward','tcp:0','localabstract:'+sock);
 const tab=await until(async()=>{const x=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return x.find(i=>i.type==='page'&&i.url.includes('localhost'))},'Sin pestaña local');
 const ws=new WebSocket(tab.webSocketDebuggerUrl);let id=0;const pending=new Map(),jsErrors=[];
 try{
  ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id)pending.get(m.id)?.(m);else if(m.method==='Runtime.exceptionThrown')jsErrors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text)};
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  const rpc=(method,params={})=>new Promise((resolve,reject)=>{
   const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error(method+' sin respuesta'))},65000);
   pending.set(n,m=>{clearTimeout(timer);pending.delete(n);m.error?reject(Error(m.error.message)):resolve(m.result)});
   ws.send(JSON.stringify({id:n,method,params}));
  });
  const e=async expression=>{
   const p=await rpc('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
   if(p.exceptionDetails)throw Error(p.exceptionDetails.exception?.description??p.exceptionDetails.text);
   return p.result.value;
  };
  await rpc('Runtime.enable');await rpc('Page.enable');
  const ua=await e('navigator.userAgent');
  assert.match(ua,/Android/);assert.match(ua,/; wv\)/);
  const url='https://localhost/modo-25d/index.html?test';
  console.log('WebView PID',pid,'URL',tab.url);
  if(!tab.url.endsWith('?test'))await until(()=>e('location.search==="?test"'),'No redirigió al arranque QA',80,250);
  await until(()=>e('location.search==="?test"&&!!window.NewenWorldTour'),'El modo de pruebas no cargó',110,300);
  assert.equal(await e('document.querySelector("meta[name=newen-build]").content'),'newen-prueba-fx-claros');
  const k=q=>e('NewenWorldTour.'+q), boss=()=>k('testVitralAndroid()');
  console.log('Motor listo',ua);
  await k('testLegacyProfile(100,0,"",0,0)');
  await e('document.getElementById("entryPlay").click()');
  await wait(700);await e('document.getElementById("cineSkip")?.click()');
  await until(()=>e('document.getElementById("newenEntry")?.hidden'),'No cerró entrada');
  const rectangle=id=>e(`(()=>{const b=document.getElementById("${id}");if(!b||b.hidden)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2};})()`);
  const touch=(type,x,y)=>rpc('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:4,radiusY:4,id:1}]});
  const tap=async id=>{const b=await rectangle(id);assert.ok(b?.r>0,id);await touch('touchStart',b.x,b.y);await touch('touchEnd')};
  async function position(hero,side){
   await e('window.runNewen=false');await k('open("subsoil-4")');
   await until(()=>e('NewenWorldTour.state().key==="subsoil-4"&&document.getElementById("curtain").hidden'),'Sin galería');
   assert.ok(await e(`(async()=>{
     const h=document.getElementById("heroChoice"),w=NewenWorldTour;h.value="${hero}";await h.onchange();
     if(!w.state().appearance.skin) document.getElementById("hero-skin").click();
     if(!w.state().appearance.slots.weapon) document.getElementById("hero-weapon").click();
     w.testWardrobeCosmetics({k:"armor",id:"ancestral"});w.testWardrobeCosmetics({k:"back",id:"ancestral"});
     return w.state().appearance.id==="${hero}";
   })()`));
   assert.ok(await k('testShowEnemy("jefe")'));
   assert.ok(await k(`testRumboAtaque("jefe",${side},.25)`));
   await k('testTopoVitals(100,0)');
  }
  const start=()=>e(`(()=>{window.runNewen=true;window.intervals=[];let p=performance.now();requestAnimationFrame(function frame(t){if(!window.runNewen)return;const dt=t-p;p=t;if(dt>0)window.intervals.push(dt);NewenWorldTour.tick(Math.max(0,Math.min(.045,dt/1000)),true);requestAnimationFrame(frame);});return true})()`);
  const tick=(n)=>e(`(()=>{for(let i=0;i<${n};i++)NewenWorldTour.tick(1/60,i===${n}-1);return true})()`);
  const swipe=async (dx,dz,n)=>{
   const b=await rectangle('joystick');assert.ok(b?.r>=20,JSON.stringify(b));
   await e('window.qaJoy=[];for(const k of ["pointerdown","pointermove","pointerup"]){const o=document.getElementById("joystick");o.addEventListener(k,e=>window.qaJoy.push([k,e.pointerType,e.clientX,e.clientY]),{once:true});}true');
   await touch('touchStart',b.x,b.y);
   await touch('touchMove',b.x+dx*38,b.y+dz*38);
   await until(()=>e('document.querySelector("#joystick > div").style.transform.length>0'), 'No llegó el gesto al joystick',20,50);
   try {for(let j=0;j<n;j+=5)await tick(Math.min(5,n-j));return await boss();}
   finally {await touch('touchEnd');}
  };
  const out=[];
  for(const [hero,side] of [['b_f',2.3],['english_f',-2.3]]){
   console.log(hero,'entra en la pelea');
   await position(hero,side);await start();
   const first=await until(async()=>{const b=await boss();return b?.inside&&b.shape==='fan'?b:null},'No abrió el aviso de barrido');
   const initial=first.life;
   const aim=await k('testCaraACara("jefe")'),screenSide=Math.sign(aim.foe.x-aim.hero.x);
   assert.equal(aim.hero.side,screenSide);assert.equal(aim.foe.side,-screenSide);
   assert.match(await e('document.getElementById("bossTell").textContent'),/Esquiva a un lado/);
   await tap('power2');
   await until(async()=>{const b=await boss();return b.life<initial},'El botón táctil no dañó al jefe');
   console.log(hero,'giro, aviso y ataque táctil verificados');
   await wait(4800);
   const f=await boss(),fx=(await k('testSkillFx()'))?.claridad,m=(await k('testEnemyFx()'))?.claridad;
   await e('window.intervals=[]');
   await until(()=>e('window.intervals.length>=64'),'Muestra de 64 cuadros incompleta',70,250);
   const a=await e('intervals.slice(4,64).filter(n=>Number.isFinite(n)&&n>0)');
   const canvas=await k('testFluidezAndroid()');assert.equal(canvas.antialias,variant==='base');
   assert.ok(a.length>15,'Muestra insuficiente');a.sort((x,y)=>x-y);
   out.push({hero,canvas,hit:initial-f.life,screenSide,frames:{samples:a.length,p50Ms:a[Math.floor(a.length*.5)],p95Ms:a[Math.floor(a.length*.95)],long34:a.filter(x=>x>34).length},fx,enemyFx:m});
   console.log('cuadros medidos',JSON.stringify(out.at(-1)));
   // Separate clean trial: start within the cone, then leave it with a real touch gesture.
   let dodged=false;const attempts=[];
   for(const sign of [1,-1]){
    console.log(hero,'inicia esquiva por',sign);
    await position(hero,side);
    await tick(3);
    const warning=await boss();
    assert.ok(warning?.inside&&warning.shape==='fan',JSON.stringify(warning));
    const end=await swipe(warning.perp[0]*sign,warning.perp[1]*sign,35);
    const distance=Math.hypot(end.x-warning.x,end.z-warning.z);
    const pointer=await e('window.qaJoy');
    await tick(39);
    const clear=await boss();
    const attempt={sign,distance,before:warning,end,clear,pointer};attempts.push(attempt);
    console.log(JSON.stringify({hero,attempt}));
    if(distance>.7&&end.shape==='fan'&&!end.inside&&!clear.shape&&clear.hp===warning.hp&&pointer.some(x=>x[0]==='pointermove'&&x[1]==='touch')){
      dodged=true;out.at(-1).dodge={distance,hp:clear.hp};break;
    }
   }
   assert.ok(dodged,'No se pudo validar la esquiva táctil de '+hero+' '+JSON.stringify(attempts));
  }
  await e('window.runNewen=false');
  assert.deepEqual(jsErrors,[]);
  fs.writeFileSync('out-vitral/informe-'+variant+'.json',JSON.stringify({platform:'WebView instalado en emulador, no dispositivo físico',android:adb('shell','getprop','ro.build.version.release'),ua,out},null,2));
  console.log(fs.readFileSync('out-vitral/informe-'+variant+'.json','utf8'));
 } finally {ws.close();try{adb('forward','--remove','tcp:'+port)}catch(e){console.warn('No se pudo cerrar el túnel del emulador:',e.message);}}
})().catch(e=>{console.error(e);process.exitCode=1});


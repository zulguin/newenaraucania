const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-biobio-qa-"));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn){for(let i=0;i<100;i++){try{const r=await fn();if(r)return r}catch{}await sleep(200)}throw Error('Timeout')}
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url?.startsWith('/?test')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(html).pipe(res);}else res.writeHead(404).end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let sock;
 try{
  const port=await eventually(()=>fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json')).json();
  sock=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise((r,j)=>{sock.onopen=r;sock.onerror=j});
  let id=0, wait={}, errors=[];
  sock.onmessage=({data})=>{const p=JSON.parse(data);if(p.id){wait[p.id]?.(p);delete wait[p.id];}if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails.exception?.description??p.params.exceptionDetails.text);};
  const call=(method,params={})=>new Promise(r=>{wait[++id]=r;sock.send(JSON.stringify({id,method,params}));});
  const e=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.result?.value;
  await call('Runtime.enable'); await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*','http://newen*']});
  const url='http://127.0.0.1:'+server.address().port+'/?test';
  const side=process.argv[4]||"originarios";
  const other=side==="originarios"?"colonos":"originarios";
  const hero=side==="originarios"?"m_h":"spanish_h";
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await eventually(()=>e('document.querySelector("#newenEntry").hidden && document.querySelector("#curtain").hidden'));
  const result=await e(`(async()=>{
   const w=NewenWorldTour,side=${JSON.stringify(side)},other=${JSON.stringify(other)},hero=${JSON.stringify(hero)};
   const expect=(x,msg)=>{if(!x)throw Error(msg)};
   const place=id=>expect(w.testPlace(id),"No existe "+id);
   const step=(n)=>{for(let i=0;i<n;i++)w.tick(1/30,false)};
   const sel=document.querySelector("#heroChoice");sel.value=hero;await sel.onchange();
   expect(w.state().appearance.id===hero,"personaje");
   w.testLegacyProfile(100,0,"",0,0);
   expect(await w.open("umbral-biobio")===false,"Acceso directo");
   expect(await w.open("frontier"),"Mundo cuatro");
   place("umbral-entrada-"+side);w.travel();expect(w.state().key==="frontier"&&!w.testBioRun(),"Entró sin vencer");
   place("vigilia-"+side);expect(w.interact(),"No abre la Vigilia");
   const counts=[];
   for(let i=0;i<5;i++){
    step(108);
    const active=w.testBioEnemies().filter(a=>a.hp>0);
    expect(active.length===[3,4,5,5,1][i],"Oleada "+i+": "+JSON.stringify(w.state().siege));
    counts.push(active.length);
    for(const e of active){for(let j=0;j<e.hp;j++)expect(w.testBioHit(e.id),"Vigilia: impacto bloqueado");}
   }
   step(4);
   expect(w.testBioVictory()?.side===side,"Vigilia sin ganador");
   place("umbral-entrada-"+other); w.travel();expect(w.state().key==="frontier"&&!w.testBioRun(),"Otro portal permitió acceso");
   place("umbral-entrada-"+side);expect(w.travel(),"no entra desde el portal");
   for(let i=0;i<80&&w.state().key!=="umbral-biobio";i++)await new Promise(r=>setTimeout(r,75));
   expect(w.state().key==="umbral-biobio","No cargó Biobío");
   expect(w.testBioEnemies().length===9,"Faltan jefes");
   expect(w.testBioHit("umbral-"+side+"-1")===false,"Se saltó la secuencia");
   const drops=[];
   for(let i=0;i<9;i++){
    const id="umbral-"+side+"-"+i, item="umbral-mitico-"+side+"-"+i;
    const active=w.testBioEnemies().find(a=>a.id===id);
    expect(active?.eligible&&active.hp>0,id+" inaccesible");
    if(i===0){expect(w.testShowEnemy(id),"primer jefe no visible");expect(w.strike(0),"no lanza habilidad");step(37);
      expect(w.testBioEnemies().find(a=>a.id===id).hp<active.hp,"la habilidad no golpea");}
    for(let j=0;j<30&&w.testBioEnemies().find(a=>a.id===id).hp>0;j++)expect(w.testBioHit(id),"golpe bloqueado");
    expect(w.testBioRun().next===i+1&&w.state().events.loot[item],id+" no entregó botín");drops.push(item);
   }
   const own=side==="originarios"?"biobio-puma":"biobio-corcel",otherMount=side==="originarios"?"biobio-corcel":"biobio-puma";
   expect(w.state().events.loot[own]&&!w.state().events.loot[otherMount],"premio de montura incorrecto");
   place("umbral-salida");expect(w.travel(),"No vuelve al vado");
   for(let i=0;i<80&&w.state().key!=="frontier";i++)await new Promise(r=>setTimeout(r,75));
   expect(w.state().key==="frontier","Volvió al mundo equivocado");
   const gate=w.nodes().find(n=>n.id==="umbral-entrada-"+side);
   expect(gate&&Math.abs(w.state().x-gate.x)<2,"Punto de retorno incorrecto");
   expect(await w.selectMount(otherMount)===false,"equipo del otro bando");
   expect(await w.selectMount(own),"No se pudo equipar montura premiada");
   expect(w.mount(),"No se pudo montar el premio");step(52);
   expect(w.state().mounted,"No subió a la montura");
   const art=w.testBioArt();
   expect(art.skin===("newen_umbral_"+(side==="originarios"?"puma":"corcel")),"cargó arte anterior");
   expect(art.anchor?.slice(0,2).every(Number.isFinite),"asiento no tiene ancla");
   const still=w.testBioFrame();
   const mountTurn=()=>{
    const initial=w.state();w.goto(initial.x+7,initial.z);step(16);const right=w.state();
    w.stop();w.goto(right.x-6,right.z);step(17);const left=w.state();w.stop();
    const leftArt=w.testBioArt();
    w.goto(left.x+7,left.z);step(19);
    const rightArt=w.testBioArt();w.stop();
    if(side==="originarios"&&right.turnHeading!==left.turnHeading) {
     expect(leftArt.flip!==rightArt.flip,"el puma no cambió de cara");
     for(const x of [leftArt,rightArt])expect(-x.tilt*x.flip>.075,"la inclinación no acompaña la dirección");
     expect(JSON.stringify(leftArt.anchor)===JSON.stringify(rightArt.anchor),"el asiento cambia al girar");
    }
    return right.turnHeading!==left.turnHeading;
   };
   let turned=mountTurn();
   if(!turned){
    expect(w.mount(),"No desmonta fuera del portal");step(52);
    expect(await w.open("america"),"Pista para girar");
    const village=w.nodes().find(n=>n.kind==="village");place(village.id);
    expect(await w.selectMount(own)&&w.mount(),"No monta en el camino despejado");
    step(52);turned=mountTurn();
   }
   expect(turned,"No gira en camino despejado");
   const rightFrame=w.testBioFrame();
   expect(w.mountPower(),"No se pudo usar el poder de la montura");step(52);
   expect(w.state().mountCueEvents.some(e=>e.phase==="impacto"),"No sale el poder de la montura");
   expect(w.mount(),"no desmonta el premio");step(52);
   const fit=[];
   for(let i=0;i<9;i++){
    const equippedHero=side==="colonos"&&i===3?"french_f":hero;
    sel.value=equippedHero;await sel.onchange();
    expect(w.state().appearance.id===equippedHero,"no cambió de clase");
    const item=drops[i],slot=["weapon","armor","back"][i%3];
    const frame=(mounted)=>w.testWardrobeFrame(mounted,1,slot==="weapon"?2:0,true,.21);
    const tests=[];
    document.querySelector("#wardrobe").click();
    let button=document.querySelector('[data-bio-loot="'+item+'"]');
    expect(button&&!button.disabled,"no aparece equipable "+item);
    const before=[frame(false),frame(true)];
    await button.onclick();
    expect(w.state().appearance.bioGear[slot]===item,"no se equipó "+item);
    const after=[frame(false),frame(true)];
    for(let m=0;m<2;m++){
     expect(before[m]?.hash!==after[m]?.hash,"no cambió el sprite "+item+" "+m);
     expect(after[m].left+after[m].right<15,"equipo al borde de la textura "+item);
    }
    if(i===1){
     sel.value=side==="originarios"?"m_f":"spanish_f";await sel.onchange();
     expect(!w.state().appearance.bioGear.armor,"la armadura pasó a otro personaje");
     sel.value=equippedHero;await sel.onchange();
     expect(w.state().appearance.bioGear.armor===item,"no restauró la armadura guardada");
    }
    button=document.querySelector('[data-bio-loot="'+item+'"]');await button.onclick();
    expect(!w.state().appearance.bioGear[slot],"no quitó "+item);
    document.querySelector("#closeHero").click();
    fit.push(item);
   }
   return {side,waves:counts,bosses:drops.length,equipment:fit.length,characterSave:true,reward:own,skin:art.skin,anchor:art.anchor,turned:true,mountPower:true,returnGate:gate.id,frames:[still,rightFrame]};
  })().catch(err=>({error:err.stack}))`);
  assert.ok(result&&!result.error,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  for(const [i,frame] of result.frames.entries())fs.writeFileSync(path.join(__dirname,side+"-"+i+".jpg"),Buffer.from(frame.split(",")[1],"base64"));
  delete result.frames;console.log(JSON.stringify(result));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

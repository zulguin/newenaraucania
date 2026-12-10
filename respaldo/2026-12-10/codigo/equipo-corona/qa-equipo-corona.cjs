const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-pacha-qa-"));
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
  await call('Page.navigate',{url});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  await e('document.querySelector("#entryPlay").click()');await sleep(700);
  await e('document.querySelector("#cineSkip")?.click()');
  await eventually(()=>e('document.querySelector("#newenEntry").hidden'));
  const w='NewenWorldTour.';
  const k=async key=>e(w+key);
  const track=async id=>eventually(()=>e('NewenWorldTour.state().key==="'+id+'" && document.querySelector("#curtain").hidden'));
  const move=async id=>assert.ok(await k('testPachaApproach('+JSON.stringify(id)+')'),id);
  const pick=async id=>await e(`(async()=>{const s=document.querySelector("#heroChoice");s.value="${id}";await s.onchange();return NewenWorldTour.state().appearance.id})()`);
  const tick=async count=>e(`for(let i=0;i<${count};i++) NewenWorldTour.tick(1/60,false);true`);
  assert.equal(await k('open("marcha")'),true);await track('marcha');await move('porton-castillo');
  assert.equal(await pick('m_h'),'m_h');assert.equal(await k('travel()'),false);
  assert.equal(await pick('spanish_h'),'spanish_h');assert.equal(await k('open("castillo-corona")'),false);
  assert.equal(await k('selectMount("n267RoyalHorse")'),false);
  const T=()=>k('testCastle()');
  const ids=['alarico','azrak','wulfar','gwydion','urien','jacques','heinrich','naotora','solcorona'].map(id=>'castillo-'+id);
  for(const [lv,checks] of [[59,[true,true,true]],[60,[false,true,true]],[79,[false,true,true]],[80,[false,false,true]],[99,[false,false,true]],[100,[false,false,false]]]){
    await k('testLegacyProfile('+lv+',0,"",0,0)');await move('porton-castillo');assert.ok(await k('travel()'));
    assert.deepEqual(await e('[...document.querySelectorAll("#castleDifficulty [data-diff]")].map(x=>x.disabled)'),checks,'nivel '+lv);
    await e('document.querySelector("#castleDifficulty").close()');await sleep(90);
  }
  const clear=async(diff,level,expectedHorse)=>{
    await k('testLegacyProfile('+level+',0,"",0,0)');await move('porton-castillo');assert.ok(await k('travel()'));
    await e(`document.querySelector('#castleDifficulty [data-diff="${diff}"]').click()`);await track('castillo-corona');
    assert.equal((await T()).decor,true);assert.equal((await T()).id,diff);
    await move('castillo-victoria');assert.ok(await k('interact()'));assert.equal((await T()).claimed,false);
    assert.equal(await k('testCastleImpact("castillo-solcorona")'),false);
    await move(ids[0]);assert.ok(await k('testShowEnemy("castillo-alarico")'));
    const before=(await T()).actors[0].max;
    assert.ok(await k('strike(0)'));await tick(58);const first=(await T()).actors[0];
    assert.ok(first.hp<before);assert.equal(first.asset,'castle_alarico');
    for(const [i,id] of ids.entries()){
      await move(id);assert.equal((await T()).stage,i);
      const died=await e(`(()=>{for(let j=0;j<100;j++){const a=NewenWorldTour.testCastle().actors.find(a=>a.id==="${id}");if(a.hp===0)return true;if(!NewenWorldTour.testCastleImpact("${id}"))return false;}return false})()`);
      assert.ok(died,id);
      const inv=(await k('state()')).events,loot={...inv.loot,...inv.pendingBackpackLoot};
      assert.ok(loot['castillo-'+diff+'-'+i+'-arma']&&loot['castillo-'+diff+'-'+i+'-equipo']);
    }
    await move('castillo-victoria');assert.ok(await k('interact()'));assert.equal((await T()).claimed,true);
    const done=(await k('state()')).events;
    assert.ok(done.loot['castillo-titulo-'+diff]);assert.equal(!!done.loot.n267RoyalHorse,expectedHorse);
    assert.ok(done.castleBlessUntil>Date.now()+3590000);
    await k('interact()');assert.equal((await k('state()')).events.castleBlessUntil,done.castleBlessUntil);
    await move('castillo-salida');assert.ok(await k('travel()'));await track('marcha');
    assert.ok(Math.abs((await k('state()')).x-(await k('nodes()')).find(x=>x.id==='porton-castillo').x)<2);
    return before;
  };
  const normal=await clear('normal',60,false);
  assert.equal(await k('selectMount("n267RoyalHorse")'),false);
  const fitted=await e(`(async()=>{
    const w=NewenWorldTour, expect=(v,msg)=>{if(!v)throw Error(msg)},sel=document.querySelector("#heroChoice");
    const pick=async id=>{sel.value=id;await sel.onchange()};
    const item=(id)=>document.querySelector('[data-bio-loot="'+id+'"]');
    const poses=(row)=>[false,true].map(m=>[1,-1].map(side=>w.testWardrobeFrame(m,side,row,true,.21)).map(x=>x?.hash));
    document.querySelector("#wardrobe").click();
    const found=[];
    for(let i=0;i<9;i++)for(const kind of ["arma","equipo"]){
      const id="castillo-normal-"+i+"-"+kind,slot=kind==="equipo"?"armor":i===5?"offhand":"weapon";
      await pick("spanish_h");let b=item(id);
      expect(b&&!b.disabled,"Falta "+id);
      const before=poses(kind==="arma"?2:0);
      expect(await b.onclick(), "No equipó "+id);
      expect(w.state().appearance.bioGear[slot]===id,"Ranura incorrecta "+id);
      const after=poses(kind==="arma"?2:0);
      expect(before.flat().every((v,j)=>v&&after.flat()[j]&&after.flat()[j]!==v),"No cambió el sprite "+id+" "+JSON.stringify({before,after}));
      if(i===0&&kind==="equipo"){
        await pick("spanish_f");expect(!w.state().appearance.bioGear.armor,"Copió la armadura al otro personaje");
        expect(await item(id).onclick(),"No equipó en mujer");
        expect(w.state().appearance.bioGear.armor===id,"No apareció en mujer");
        await item(id).onclick();
        await pick("spanish_h");expect(w.state().appearance.bioGear.armor===id,"Perdió equipo al volver");
      }
      expect(await item(id).onclick(),"No quitó "+id);
      expect(!w.state().appearance.bioGear[slot],"Sigue equipado "+id);
      found.push(id);
    }
    await pick("m_h");expect(item("castillo-normal-0-equipo").disabled,"Equipó otro bando");
    await pick("spanish_h");document.querySelector("#closeHero").click();
    return found;
  })().catch(e=>({error:e.stack}))`);
  assert.equal(fitted?.length,18,JSON.stringify(fitted));
  const difficult=await clear('dificil',80,false);
  const hard=await clear('infierno',100,true);
  assert.ok(hard>difficult&&difficult>normal);assert.equal(await k('selectMount("n267RoyalHorse")'),true);
  assert.ok(await k('mount()'));await tick(100);assert.equal((await k('state()')).mounted,true);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,levelGates:[59,60,79,80,99,100],difficulties:['normal','dificil','infierno'],visualGear:fitted.length,dificilHp:difficult,bossesPerClear:9,lootPerClear:18,showedClassicArt:true,normalHp:normal,infiernoHp:hard,infiernoMount:true,blessingDuration:true,secondClaimNoExtension:true,returnedToPorton:true,androidInstalled:false}));
 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

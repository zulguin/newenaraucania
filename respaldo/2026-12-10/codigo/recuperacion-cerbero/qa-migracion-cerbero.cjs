const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict'); const os=require('node:os'), pathUtil=require('node:path');
const [baselineDir,candidateDir,chrome]=process.argv.slice(2);
if(!baselineDir||!candidateDir||!chrome){console.error('Uso: node prueba-guardado-web.cjs <carpeta-web-360> <carpeta-web-362> <ejecutable-chromium>');process.exit(2);}
const profile=fs.mkdtempSync(pathUtil.join(os.tmpdir(),'newen-qa-web-'));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn){for(let i=0;i<100;i++){try{const r=await fn();if(r)return r}catch{}await sleep(200)}throw Error('Timeout')}
(async()=>{
 let candidate=false;
 const server=http.createServer((req,res)=>{
  const root=pathUtil.resolve(candidate?candidateDir:baselineDir);
  const path=req.url==='/'?'/index.html':req.url;
  if(!/^\/(index\.html|newen-media\/[a-f0-9]+\.(webp|mp3))$/.test(path)||!fs.existsSync(root+path)){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':path.endsWith('.html')?'text/html; charset=utf-8':path.endsWith('.webp')?'image/webp':'audio/mpeg','Cache-Control':'no-store'});fs.createReadStream(root+path).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let sock;
 try{
  const port=await eventually(()=>fs.readFileSync(pathUtil.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json')).json();
  sock=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise((r,j)=>{sock.onopen=r;sock.onerror=j});
  let id=0, wait={}, errors=[];
  sock.onmessage=({data})=>{const p=JSON.parse(data);if(p.id){wait[p.id]?.(p);delete wait[p.id];}if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails.exception?.description??p.params.exceptionDetails.text);};
  const call=(method,params={})=>new Promise(r=>{wait[++id]=r;sock.send(JSON.stringify({id,method,params}));});
  const e=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true})).result?.result?.value;
  await call('Runtime.enable'); await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*','http://newen*']});
  const url='http://127.0.0.1:'+server.address().port+'/';
  const enter=async()=>{
   await eventually(()=>e('document.readyState==="complete" && !!document.querySelector("#entryPlay")'));
   await e('document.querySelector("#entryPlay").click()');
   await sleep(700);
   await e('document.querySelector("#cineSkip")?.click()');
   await eventually(()=>e('document.querySelector("#menu").getBoundingClientRect().width>0 && document.querySelector("#newenEntry").hidden'));
  };
  await call('Page.navigate',{url}); await enter();
  const k='newen-25d-rutas-eventos-20261208-v1';
  const first={P:{name:'Héroe de test',lvl:27,xp:87,cu:364,k:'m',sex:'h',
    tl:['MOCHILERO'],pets:['cerberus'],world2Mounts:{cerberus_mount:true},n377:{clears:{0:true,1:true}},
    eq:{weapon:{origin:'cerberus',n377Art:'whip1'}},
    newen244:{defeated:2,encounters:3,achievement:true},
    newen243Bags:[{type:'backpack',bagTier:'camping',origin:'chalo-qa',slots:30}],
    bag:[{type:'backpack',bagTier:'viajera',origin:'viajera-qa',slots:10},{n:'Arma no compatible',qty:1}],
    newen243Inbox:[{type:'backpack',bagTier:'morral',origin:'morral-qa',slots:6}]},
    inv:{madera:42,piedra:7,maqui:4,cuero:8},zone:4,quests:{prueba:true}};
  const second={P:{name:'Aventurera de test',lvl:42,xp:29,k:'m',sex:'f',newen326Faction:'french'},inv:[]};
  const bad={P:{name:'Clase sin equivalencia',lvl:11,xp:9,k:'no-map'}};
  const records={
   newen_survival_v7:JSON.stringify(first),
   newen_characters_v1:JSON.stringify({version:1,active:'h_primero',entries:[{id:'h_primero'},{id:'h_segundo'},{id:'h_sindisponible'}]}),
   newen_character_v1_h_primero:JSON.stringify(first),
   newen_character_v1_h_segundo:JSON.stringify(second),
   newen_character_v1_h_sindisponible:JSON.stringify(bad),
   [k]:JSON.stringify({seed:123456,level:19,xp:35,loot:{'fixture-item':{id:'fixture-item',name:'Guardado 2.5D',kind:'material'}},wins:{'fixture-win':1},story:2})
  };
  await e(`(()=>{for(const [k,v] of Object.entries(${JSON.stringify(records)}))localStorage.setItem(k,v);return true})()`);
  const goto=async()=>{
   await call('Page.navigate',{url:'about:blank'});await eventually(()=>e('location.href==="about:blank"'));
   await call('Page.navigate',{url});
   await eventually(()=>e('document.readyState==="complete" && !!document.querySelector("#classicHero")'));
  };
  candidate=true;await goto();
  const select=async id=>await e(`(()=>{const s=document.querySelector('#classicHero');s.value=${JSON.stringify(id)};s.dispatchEvent(new Event('change'));return !document.querySelector('#classicRecoveryPlay').disabled})()`);
  const title=()=>e("document.querySelector('#newenClassicRecovery summary')?.textContent");
  assert.match(await title(),/Recuperar partida clásica/);
  assert.equal(await e('document.querySelector("#classicHero").options.length'),3);
  assert.equal(await select('h_sindisponible'),false);
  const classic=async(id,klass,lv,expected)=>{
   assert.equal(await select(id),true);
   await e("document.querySelector('#classicRecoveryPlay').click()");
   await eventually(async()=>(await title())?.includes(expected));
   assert.equal(await e('document.querySelector("#entryHero").value'),klass);
   await enter();
   const level=await e('document.querySelector("#hudLevel").textContent.trim()');
   assert.equal(level,"Nv. "+lv);
   return level;
  };
  const a=await classic('h_primero','m_h',27,'Héroe de test');
  const raw=await e('JSON.parse(localStorage.getItem("newen-25d-recuperado-v1/h_primero/base"))');
  assert.equal(raw.raw,records.newen_character_v1_h_primero);
  assert.equal(raw.events.xp,87);
  assert.equal(raw.events.loot.cerberus.stars,3);
  assert.equal(raw.events.loot.cerbero.kind,"montura");
  assert.equal(raw.events.loot["cerbero-latigo-1"].kind,"arma");
  assert.equal(raw.events.loot["cerbero-latigo-2"],undefined);
  assert.equal(raw.events.wins["cerbero-etapa-1"],1);
  assert.equal(raw.events.wins["cerbero-etapa-2"],1);
  assert.equal(raw.events.wins["cerbero-etapa-3"],undefined);
  assert.deepEqual(raw.events.harvest,{madera:42,piedra:7,maqui:4});
  assert.equal(raw.events.chalo.wins,2);
  assert.equal(raw.events.backpackWallet.gold,364);
  assert.equal(raw.events.bagSlots[0].id,"backpack:camping");
  assert.equal(raw.events.loot.camping_bag.name,"MOCHILERO");
  assert.equal(Object.values(raw.events.pendingBackpackLoot)[0].bagTier,"morral");
  assert.match(await e('document.querySelector("#shopBalance").textContent'),/364 monedas/);
  await e(`document.querySelector("#wardrobe").click();document.querySelector('[data-page="loot"]')?.click()`);
  await eventually(()=>e('document.querySelector("#heroPanel").textContent.includes("Mochila Camping")'));
  assert.equal(await e(`(()=>{const row=[...document.querySelectorAll('#heroPanel .skinRows li')].find(x=>x.textContent.includes("Ranura 1 · Mochila Camping"));const b=row?.querySelector('button');if(!b)return false;b.click();return true})()`),true);
  await eventually(()=>e('document.querySelector("#heroPanel").textContent.includes("Ranura 1 · Libre")'));
  assert.equal(await e(`(()=>{const row=[...document.querySelectorAll('#heroPanel .skinRows li')].find(x=>x.textContent.includes("Mochila Camping"));const b=row?.querySelector('button');if(!b)return false;b.click();return true})()`),true);
  await eventually(()=>e('document.querySelector("#heroPanel").textContent.includes("Ranura 1 · Mochila Camping")'));

  await goto();
  await enter();
  assert.equal(await e('document.querySelector("#hudLevel").textContent.trim()'),a);
  await goto();
  const b=await classic('h_segundo','french_f',42,'Aventurera de test');
  await goto();
  await e("document.querySelector('#classicRecoveryReturn').click()");
  await eventually(async()=>(await title())==='Recuperar partida clásica');
  await enter();
  assert.equal(await e('document.querySelector("#hudLevel").textContent.trim()'),"Nv. 19");
  const after=await e('({...localStorage})');
  for(const old of Object.keys(records))assert.equal(after[old],records[old],old);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,classicLevels:[a,b],restoredRegular:"Nv. 19",originalsByteExact:true,archiveByteExact:true,persistsOnReload:true,unknownClassBlocked:true,coins:364,materials:{madera:42,piedra:7,maqui:4},campingEquipUnequip:true,chaloWins:2,classicCerberoThreeStars:true,classicCerberoMount:true,preservedClears:[1,2],didNotRestoreMissingWeapon:true,androidInstalled:false}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})


/* QA only: operates on our disposable emulator's generated test save, never a user's device. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const DELAY=t=>new Promise(r=>setTimeout(r,t));
const origin='https://localhost';
const classic=["newen25d-entry-v1","newen-25d-rutas-eventos-20261208-v1","newen_characters_v1","newen_character_v1_h_prueba_castilla","newen-25d-recuperado-v1/h_prueba_castilla/base","newen-25d-perfil-principal-v1","newenaraucania.survival3d.browser-save.v1.f0.h08"];
const keys={"hero":"newenaraucania.survival3d.browser-save.v1.f1.h12","done":"newenaraucania.survival3d.browser-save.v1.classic378.done.h_prueba_castilla","archive":"newenaraucania.survival3d.browser-save.v1.classic378.archive.","modern":"newenaraucania.survival3d.browser-save.v1.f0.h08"};
const digest=x=>createHash('sha256').update(x??'').digest('hex');
async function connect(){
 let page;
 for(let i=0;i<25&&!page;i++){
  try{page=(await (await fetch('http://127.0.0.1:9227/json/list',{signal:AbortSignal.timeout(1000)})).json()).find(p=>p.type==='page'&&p.webSocketDebuggerUrl&&p.url.startsWith(origin+'/'))}catch{}
  if(!page)await DELAY(600);
 }
 assert.ok(page,'disposable emulator Android WebView CDP target missing');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',()=>reject(Error('CDP connect')),{once:true})});
 const pending=new Map();let n=0;
 ws.addEventListener('message',ev=>{const x=JSON.parse(ev.data),f=pending.get(x.id);if(f){pending.delete(x.id);f(x)}});
 const cmd=(method,params)=>new Promise((resolve,reject)=>{
  const id=++n;
  const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'))},28000);
  pending.set(id,x=>{clearTimeout(timer);x.error?reject(Error(x.error.message)):resolve(x.result)});
  ws.send(JSON.stringify({id,method,params}));
 });
 const eval_=async expression=>{
  const r=await cmd('Runtime.evaluate',{expression,returnByValue:true});
  if(r.exceptionDetails)throw Error('QA expression errored: '+r.exceptionDetails.text);
  return r.result.value;
 };
 return {ws,eval_,cmd};
}
async function wait(eval_,expr,max=45){
 const until=Date.now()+Math.max(40000,max*1700); while(Date.now()<until){try{if(await eval_(expr))return}catch{}await DELAY(1100);}
 throw Error('Condition not reached: '+expr);
}
(async()=>{
 const {eval_,cmd,ws}=await connect();
 try{
  await wait(eval_,`location.origin===${JSON.stringify(origin)} && typeof window.Capacitor==='object'`);
  const click=async selector=>{
   const b=await eval_(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||!e.getClientRects().length)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
   if(!b)return false;
   for(const type of ['mousePressed','mouseReleased'])await cmd('Input.dispatchMouseEvent',{type,x:b[0],y:b[1],button:'left',clickCount:1});
   return true;
  };
  const action=process.argv[2];
  console.log('QA: attached exact native Capacitor origin for '+action);
  if(action==='classic'){
   // This fixture was previously produced by normal Playwright-controlled clicks
   // through the exact immutable APK's original .378 starter, not hand authored.
   // Seed only this disposable emulator verified by the outer script.
   const originalUiFixture={"newen25d-entry-v1":"{\"hero\":\"b_h\",\"music\":true,\"nickname\":\"Prueba migración\"}","newen-25d-rutas-eventos-20261208-v1":"{\"level\":1,\"xp\":0,\"xpWins\":{},\"story\":0,\"chapter\":\"\",\"tickets\":{\"mini\":0,\"boss\":0},\"loot\":{\"arma-inicial-v1:b_h\":{\"id\":\"arma-inicial-v1:b_h\",\"hero\":\"b_h\",\"name\":\"Rama del sendero\",\"family\":\"bastón\",\"kind\":\"arma\",\"slot\":\"weapon\",\"grade\":0,\"damage\":2,\"bound\":true}},\"wins\":{},\"after\":{},\"active\":{},\"lake\":{\"site\":5,\"active\":null,\"nextAt\":0},\"seed\":279949,\"harvest\":{},\"starters\":{},\"millalobo\":{\"step\":0,\"accepted\":false,\"kills\":0,\"shore\":false},\"pendingBackpackLoot\":{},\"bagSlots\":[null,null,null,null,null,null],\"chalo\":{\"encounters\":0,\"wins\":0},\"equipoInicial\":{\"schema\":1,\"hero\":\"b_h\",\"id\":\"arma-inicial-v1:b_h\",\"slots\":{\"weapon\":true,\"armor\":false,\"back\":false,\"skin\":false}}}","newen_characters_v1":"{\"entries\":[{\"id\":\"h_prueba_castilla\"}]}","newen_character_v1_h_prueba_castilla":"{\"P\":{\"newen324Faction\":\"spanish\",\"sex\":\"h\",\"lvl\":7,\"xp\":53,\"cu\":123,\"name\":\"Prueba Castilla\"}}","newen-25d-recuperado-v1/h_prueba_castilla/base":"{\"schema\":1,\"raw\":\"{\\\"P\\\":{\\\"newen324Faction\\\":\\\"spanish\\\",\\\"sex\\\":\\\"h\\\",\\\"lvl\\\":7,\\\"xp\\\":53,\\\"cu\\\":123,\\\"name\\\":\\\"Prueba Castilla\\\"}}\",\"events\":{\"seed\":5729,\"level\":7,\"xp\":53,\"backpackWallet\":{\"gold\":123,\"tonics\":0},\"bagSlots\":[null,null,null,null,null,null],\"loot\":{},\"pendingBackpackLoot\":{},\"harvest\":{},\"classicEconomyVersion\":1,\"wins\":{},\"classicCerberoVersion\":1},\"entry\":{\"hero\":\"spanish_h\",\"music\":true}}","newen-25d-perfil-principal-v1":"h_prueba_castilla","newenaraucania.survival3d.browser-save.v1.f0.h08":"{\"world\":0,\"point\":0,\"hero\":8,\"tree\":[0,0,0,0,0,0,0,0,0],\"mount\":5,\"xp\":475,\"nick\":\"CacuModernQA\",\"coins\":222,\"_newen_web_revision\":1797700000000}"};
   await wait(eval_,"document.readyState==='complete' && !!document.body && window.Capacitor?.isNativePlatform?.()===true",55);
   const seed=async()=>await eval_(`(()=>{const r=${JSON.stringify(originalUiFixture)}; if(location.origin!=='https://localhost'||Capacitor.getPlatform()!=='android'||!Capacitor.isNativePlatform())return false;for(const [k,v] of Object.entries(r))localStorage.setItem(k,v);return Object.entries(r).every(([k,v])=>localStorage.getItem(k)===v)})()`);
   let keysOk=false;
   try{keysOk=await seed();}catch(e){
    if(!String(e?.message).includes('Runtime.evaluate timed out'))throw e;
    console.log('QA: seed reply timed out; retrying only readback to verify whether it executed.');
   }
   assert.ok(keysOk===true||keysOk===false);
   await wait(eval_,`(()=>{const f=${JSON.stringify(originalUiFixture)};return Object.entries(f).every(([k,v])=>localStorage.getItem(k)===v)})()`,65);
   const original=await eval_(`${JSON.stringify(classic)}.map(k=>localStorage.getItem(k))`);
   aeq(original,classic.map(k=>digest(originalUiFixture[k])));
   const e=JSON.parse(original[0]),s=JSON.parse(original[1]);
   assert.equal(e.hero,'b_h');assert.equal(s.equipoInicial.hero,'b_h');
   fs.writeFileSync('qa-baseline.json',JSON.stringify({proof:original.map(digest),proofKeys:classic,modern:digest(originalUiFixture[keys.modern]),nick:'Prueba Castilla',sourceHero:'spanish_h',level:7}));
   console.log('PASS: actual .378 native origin seeded with prior UI Cacu, authentic recovery-constructed synthetic Spanish profile, and validated-shape existing 3D Cacu slot.');
  }else{
   const proof=JSON.parse(fs.readFileSync('qa-baseline.json','utf8'));
   await wait(eval_,"window.NewenClassicUpgrade?.is_android_upgrade_shell()===true");
   const before=await eval_(`${JSON.stringify(classic)}.map(k=>localStorage.getItem(k))`);
   aeq(before,proof.proof);
   const listed=JSON.parse(await eval_("NewenClassicUpgrade.list_json()"));
   assert.deepEqual(listed.map(p=>[p.id,p.hero,p.shared]),[['2.5d','b_h',false],['h_prueba_castilla','spanish_h',false]]);
   const portable=JSON.parse(await eval_("NewenClassicUpgrade.read_json('h_prueba_castilla','spanish_h')"));
   const cacu=JSON.parse(await eval_("NewenClassicUpgrade.read_json('2.5d','b_h')"));
   assert.equal(cacu.entries[0].coins,30);
   assert.equal(portable.entries[0].coins,123);
   assert.equal(portable.entries[0].level,7);
   assert.equal(await eval_("NewenClassicUpgrade.active_id()"),"h_prueba_castilla");
   assert.equal(portable.entries.length,1);
   assert.equal(portable.entries[0].nickname,proof.nick);
   await wait(eval_,`!!localStorage.getItem(${JSON.stringify(keys.hero)}) && !!localStorage.getItem(${JSON.stringify(keys.done)})`,70);
   const result=await eval_(`(()=>({archives:Object.keys(localStorage).filter(k=>k.startsWith(${JSON.stringify(keys.archive)})).length,s:localStorage.getItem(${JSON.stringify(keys.hero)}),processed:localStorage.getItem(${JSON.stringify(keys.done)})}))()`);
   assert.equal(result.archives,1,'exactly one source archive for test character');
   const s=JSON.parse(result.s);
   // The Godot save path determines side + hero, and its object retains the nickname.
   assert.equal(s.hero,12);
   assert.equal(s.coins,123);
   assert.ok(JSON.stringify(s).includes(proof.nick));
   const modernRaw=await eval_(`localStorage.getItem(${JSON.stringify(keys.modern)})`);
   assert.equal(digest(modernRaw),proof.modern,'pre-existing modern Cacu changed');
   assert.equal(JSON.parse(modernRaw).nick,'CacuModernQA');
   if(action==='migrated')fs.writeFileSync('qa-native-proof.json',JSON.stringify({save:digest(result.s),receipt:digest(result.processed)}));
   else{
    const x=JSON.parse(fs.readFileSync('qa-native-proof.json','utf8'));
    assert.deepEqual(x,{save:digest(result.s),receipt:digest(result.processed)},'relaunch changed imported save or migration receipt before any player action');
   }
   const after=await eval_(`${JSON.stringify(classic)}.map(k=>localStorage.getItem(k))`);
   aeq(after,proof.proof);
   console.log('PASS: same native origin, untouched classic storage bytes, independent Cacu + Español attested; Español auto-imported as active, existing 3D Cacu unchanged, exactly one archive and receipt.');
  }
 }finally{ws.close()}
})().catch(e=>{console.error(e);process.exit(1)});
function aeq(v,p){assert.deepEqual(v.map(digest),p,'old classic storage keys changed');}

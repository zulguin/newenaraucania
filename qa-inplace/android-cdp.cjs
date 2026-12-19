/* QA only: operates on our disposable emulator's generated test save, never a user's device. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const DELAY=t=>new Promise(r=>setTimeout(r,t));
const origin='https://localhost';
const classic=['newen25d-entry-v1','newen-25d-rutas-eventos-20261208-v1'];
const keys={hero:'newenaraucania.survival3d.browser-save.v1.f0.h08',done:'newenaraucania.survival3d.browser-save.v1.classic378.done.2.5d',archive:'newenaraucania.survival3d.browser-save.v1.classic378.archive.'};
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
   const originalUiFixture={"newen25d-entry-v1":"{\"hero\":\"b_h\",\"music\":true,\"nickname\":\"Prueba migración\"}","newen-25d-rutas-eventos-20261208-v1":"{\"level\":1,\"xp\":0,\"xpWins\":{},\"story\":0,\"chapter\":\"\",\"tickets\":{\"mini\":0,\"boss\":0},\"loot\":{\"arma-inicial-v1:b_h\":{\"id\":\"arma-inicial-v1:b_h\",\"hero\":\"b_h\",\"name\":\"Rama del sendero\",\"family\":\"bastón\",\"kind\":\"arma\",\"slot\":\"weapon\",\"grade\":0,\"damage\":2,\"bound\":true}},\"wins\":{},\"after\":{},\"active\":{},\"lake\":{\"site\":5,\"active\":null,\"nextAt\":0},\"seed\":279949,\"harvest\":{},\"starters\":{},\"millalobo\":{\"step\":0,\"accepted\":false,\"kills\":0,\"shore\":false},\"pendingBackpackLoot\":{},\"bagSlots\":[null,null,null,null,null,null],\"chalo\":{\"encounters\":0,\"wins\":0},\"equipoInicial\":{\"schema\":1,\"hero\":\"b_h\",\"id\":\"arma-inicial-v1:b_h\",\"slots\":{\"weapon\":true,\"armor\":false,\"back\":false,\"skin\":false}}}"};
   const keysOk=await eval_(`(()=>{const r=${JSON.stringify(originalUiFixture)}; if(location.origin!=='https://localhost'||Capacitor.getPlatform()!=='android'||!Capacitor.isNativePlatform())return false;for(const [k,v] of Object.entries(r))localStorage.setItem(k,v);return Object.entries(r).every(([k,v])=>localStorage.getItem(k)===v)})()`);
   assert.equal(keysOk,true);
   const original=await eval_(`${JSON.stringify(classic)}.map(k=>localStorage.getItem(k))`);
   aeq(original,classic.map(k=>digest(originalUiFixture[k])));
   const e=JSON.parse(original[0]),s=JSON.parse(original[1]);
   assert.equal(e.hero,'b_h');assert.equal(s.equipoInicial.hero,'b_h');
   fs.writeFileSync('qa-baseline.json',JSON.stringify({proof:original.map(digest),nick:e.nickname,sourceHero:e.hero,level:s.level}));
   console.log('PASS: exact .378 on native Capacitor HTTPS; seeded only prior .378 UI-generated fictional Cacu fixture.');
  }else{
   const proof=JSON.parse(fs.readFileSync('qa-baseline.json','utf8'));
   await wait(eval_,"window.NewenClassicUpgrade?.is_android_upgrade_shell()===true");
   const before=await eval_(`${JSON.stringify(classic)}.map(k=>localStorage.getItem(k))`);
   aeq(before,proof.proof);
   const portable=JSON.parse(await eval_("NewenClassicUpgrade.read_json('2.5d','b_h')"));
   assert.equal(portable.entries.length,1);
   assert.equal(portable.entries[0].nickname,proof.nick);
   await wait(eval_,`!!localStorage.getItem(${JSON.stringify(keys.hero)}) && !!localStorage.getItem(${JSON.stringify(keys.done)})`,70);
   const result=await eval_(`(()=>({archives:Object.keys(localStorage).filter(k=>k.startsWith(${JSON.stringify(keys.archive)})).length,s:localStorage.getItem(${JSON.stringify(keys.hero)}),processed:localStorage.getItem(${JSON.stringify(keys.done)})}))()`);
   assert.equal(result.archives,1,'exactly one source archive for test character');
   const s=JSON.parse(result.s);
   // The Godot save path determines side + hero, and its object retains the nickname.
   assert.ok(JSON.stringify(s).includes(proof.nick));
   if(action==='migrated')fs.writeFileSync('qa-native-proof.json',JSON.stringify({save:digest(result.s),receipt:digest(result.processed)}));
   else{
    const x=JSON.parse(fs.readFileSync('qa-native-proof.json','utf8'));
    assert.deepEqual(x,{save:digest(result.s),receipt:digest(result.processed)},'relaunch changed imported save or migration receipt before any player action');
   }
   const after=await eval_(`${JSON.stringify(classic)}.map(k=>localStorage.getItem(k))`);
   aeq(after,proof.proof);
   console.log('PASS: same native origin, untouched classic storage bytes, fictional Cacu advanced into isolated 3D save + one archive, receipt present.');
  }
 }finally{ws.close()}
})().catch(e=>{console.error(e);process.exit(1)});
function aeq(v,p){assert.deepEqual(v.map(digest),p,'old classic storage keys changed');}

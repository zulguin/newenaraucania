/* Disposable GitHub runner emulator only. Never a real user's device or data. */
const A=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const key='newenaraucania.survival3d.browser-save.v1.f0.h00',presentation='newenaraucania.survival3d.browser-save.v1.presentation';
const origin='https://localhost',pkg='cl.zulguin.newenaraucania';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const fixture=JSON.parse(fs.readFileSync('qa-android-over420/fixture.json','utf8'));
const fields=['hero','nick','xp','coins','gear','skin','weapon','forge','mount','monturas_ganadas','errantes','tree','relics','fish','tonics','herbs','kills'];
function same(a,b){for(let k of fields)A.deepEqual(a[k],b[k],k);for(let k of ['hair','paint','ring'])A.deepEqual(a.paths.m_h[k],b.paths.m_h[k],k)}
function adb(...args){return cp.execFileSync('adb',args,{encoding:'utf8',timeout:35000}).trim()}
async function connect(){
 let page;
 for(let i=0;i<90&&!page;i++){
  try{
   let pid=adb('shell','pidof',pkg).split(/\s+/)[0];A.match(pid,/^\d+$/);
   adb('forward','tcp:9227','localabstract:webview_devtools_remote_'+pid);
   let pages=await (await fetch('http://127.0.0.1:9227/json/list',{signal:AbortSignal.timeout(1500)})).json();
   page=pages.find(x=>x.type==='page'&&x.webSocketDebuggerUrl&&x.url.startsWith(origin+'/'));
  }catch{}
  if(!page)await sleep(1000)
 }
 A.ok(page,'native WebView target missing');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 let next=0,waiters=new Map();
 ws.addEventListener('message',e=>{let x=JSON.parse(e.data),p=waiters.get(x.id);if(p){waiters.delete(x.id);clearTimeout(p.timer);x.error?p.reject(Error(x.error.message)):p.resolve(x.result)}})
 const cmd=(method,params={})=>new Promise((resolve,reject)=>{let id=++next;let timer=setTimeout(()=>{waiters.delete(id);reject(Error(method+' timeout'))},20000);waiters.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
 const eval_=async expression=>{let r=await cmd('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error('expression error '+r.exceptionDetails.text);return r.result.value};
 return {ws,cmd,eval_};
}
async function wait(c,expr,secs=120){let end=Date.now()+secs*1000;while(Date.now()<end){try{let r=await c.eval_(expr);if(r)return r}catch{}await sleep(1000)}throw Error('Condition timed out: '+expr)}
async function boot(c){
 await wait(c,'location.origin==="https://localhost" && !!window.Capacitor && !!window.NewenSaveMirror',120);
 await wait(c,'!!document.querySelector("canvas") && (!document.getElementById("status") || document.getElementById("status").style.display==="none" || getComputedStyle(document.getElementById("status")).display==="none")',180);
}
async function tap(c,x,y){
 let r=await c.eval_('(()=>{let r=document.querySelector("canvas").getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()');
 const X=r[0]+x*r[2]/1152,Y=r[1]+y*r[3]/648;
 for(const type of ['mousePressed','mouseReleased'])await c.cmd('Input.dispatchMouseEvent',{type,x:X,y:Y,button:'left',clickCount:1});
}
const get=c=>c.eval_('localStorage.getItem('+JSON.stringify(key)+')');
async function checkpoint(c,before){
 for(let i=0;i<80;i++){let raw=await get(c);if(raw){let v=JSON.parse(raw);if(v._newen_web_revision>before._newen_web_revision)return v;}await sleep(1000)}
 throw Error('Continue did not create new save revision through game runtime')
}
async function go(){
 let mode=process.argv[2],c=await connect();
 try{
  if(mode==='seed'){
   await wait(c,'location.origin==="https://localhost" && !!window.Capacitor && !!window.NewenSaveMirror');
   // Only on disposable app .393. Real source fixture from the verified web QA.
   let data=JSON.stringify(fixture);const storageId={securityOrigin:origin,isLocalStorage:true};
   await c.cmd('DOMStorage.enable');
   await c.cmd('DOMStorage.setDOMStorageItem',{storageId,key,value:data});
   await c.cmd('DOMStorage.setDOMStorageItem',{storageId,key:presentation,value:'{"age":1,"lang":0}'});
   A.equal(await get(c),data);console.log('PASS seed .393 native origin');
  }else if(mode==='before'){
   await boot(c);let before=JSON.parse(await get(c));same(before,fixture);
   await sleep(2500);await tap(c,800,200);let v=await checkpoint(c,before);same(v,fixture);
   fs.writeFileSync('report/android393-verified.json',JSON.stringify(v));
   console.log('PASS exact .393 accepted advanced synthetic character and wrote new revision',v.nick,v.xp,v.coins,sha(JSON.stringify(v)));
  }else if(mode==='after'){
   await boot(c);let before=JSON.parse(fs.readFileSync('report/android393-verified.json','utf8'));let old=JSON.parse(await get(c));same(old,before);
   await sleep(2500);await tap(c,800,200);let upgraded=await checkpoint(c,old);same(upgraded,before);
   A.equal(upgraded.mount_schema,1);A.ok(upgraded.mount_archived.includes(5));A.equal(upgraded.equipment_ledger,undefined);
   fs.writeFileSync('report/android420-verified.json',JSON.stringify(upgraded));
   console.log('PASS adb install -r exact .420 continued and saved all fields',upgraded.nick,upgraded.xp,upgraded.coins,sha(JSON.stringify(upgraded)));
  }else if(mode==='reopen'){
   await boot(c);let old=JSON.parse(fs.readFileSync('report/android420-verified.json','utf8'));let v=JSON.parse(await get(c));same(v,old);A.equal(v.mount_schema,1);A.ok(v.mount_archived.includes(5));
   console.log('ANDROID420_OVERINSTALL_PASS');
  }else throw Error('invalid mode');
 }finally{c.ws.close()}
}
go().catch(e=>{console.error(e.message);process.exitCode=1})

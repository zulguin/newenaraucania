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
  if(process.argv[5]==='--classic'){
   const k='newen_survival_v7';
   const fixture={P:{name:'Partida de prueba',lvl:27,xp:87,gold:364},inv:[{n:'Botín de prueba',qty:2}],zone:4,quests:{}};
   const raw=JSON.stringify(fixture);
   await e(`(()=>{localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(raw)});return true})()`);
   await call('Page.navigate',{url:'about:blank'});await eventually(()=>e('location.href==="about:blank"'));
   candidate=true;await call('Page.navigate',{url});await enter();
   const after=await e(`localStorage.getItem(${JSON.stringify(k)})`);
   const lvl=await e('document.querySelector("#hudLevel").textContent.trim()');
   assert.equal(after,raw,"El guardado clásico original se modificó");
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({test:'synthetic-classic-save-on-same-origin',candidate:'317.18.362-prepublicacion-biobio-jinete',classicDiskUntouched:true,oldLevel:27,hudLevel:lvl,classicProgressAvailable:/\b27\b/.test(lvl),androidInstalled:false}));
   return;
  }
  const k='newen-25d-rutas-eventos-20261208-v1';
  const fixture={seed:123456,level:27,xp:87,loot:{'qa-item':{id:'qa-item',name:'Tónico de prueba',kind:'material'}},wins:{'qa-route':1},story:2};
  await e(`(()=>{const k=${JSON.stringify(k)};localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)||'{}'),...${JSON.stringify(fixture)}}));return 1})()`);
  const before=await e('({...localStorage})');
  assert.ok(Object.keys(before).length>=2);assert.equal(JSON.parse(before[k]).level,27);
  await call('Page.navigate',{url:'about:blank'});await eventually(()=>e('location.href==="about:blank"'));
  candidate=true;await call('Page.navigate',{url}); await enter();
  const after=await e('({...localStorage})');
  for(const name of Object.keys(fixture))assert.deepEqual(JSON.parse(after[k])[name],fixture[name],name);
  const lvl=await e('document.querySelector("#hudLevel").textContent.trim()');
  assert.match(lvl,/\b27\b/);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,baseline:'317.18.360 web',candidate:'317.18.362-prepublicacion-biobio-jinete',sameOrigin:true,hudLevel:lvl,retained:['level','xp','loot','wins','story'],errors:[]}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})


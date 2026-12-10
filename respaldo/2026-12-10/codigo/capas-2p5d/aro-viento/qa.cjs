const fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');const path=require("node:path"), os=require("node:os");
const [html,chrome]=process.argv.slice(2);
if(!html||!chrome){console.error("Uso: node qa.cjs <index.html privado> <ejecutable-chromium>");process.exit(2);}
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"newen-viento-qa-"));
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
  const result=await e(`(async()=>{
   const w=NewenWorldTour, select=document.querySelector("#heroChoice");
   const ids=[...select.options].map(x=>x.value).filter(Boolean),colors=["river","ember","wind","moon"],tiles=[];
   const fail=(c,msg)=>{if(!c)throw Error(msg)};
   let cases=0;
   for(const id of ids){
    select.value=id;await select.onchange();
    fail(w.state().appearance.id===id,id+" no cargó");
    w.testWardrobeCosmetics({k:"armor",id:"ancestral"});
    for(const color of colors){
     w.testWardrobeCosmetics({k:"aura",id:color});
     for(const mounted of [false,true])for(const f of [-1,1]){
      const image=w.testWardrobeFrame(mounted,f,2,true,.45);
      const h=w.testAuraPlacement();
      fail(image?.opaque>100,id+" vacío");
      fail(h.color===color&&h.mounted===mounted,id+" perfil incorrecto");
      fail(Number.isFinite(h.x)&&Number.isFinite(h.y)&&Number.isFinite(h.shoulder),id+" anclaje inválido");
      fail((h.x-h.torsoX)*f>=-74&&(h.x-h.torsoX)*f<=-52,id+" aro delante o muy lejos");
      fail(Math.abs(h.y-h.shoulder)<25,id+" aro fuera del hombro");
      cases++;
     }
    }
   }
   for(const id of ["m_h","spanish_f"]){
    select.value=id;await select.onchange();
    for(const [i,color] of colors.entries()){
     w.testWardrobeCosmetics({k:"aura",id:color});
     for(const [j,s] of [[false,"game"],[true,"diagonal"],[true,"back"]].entries()){
      const png=w.testAuraSheet(.6,i===2?-1:1,0,s[0],s[1]);
      const h=w.testAuraPlacement();fail(h.angle===s[1],id+" ángulo");
      if(s[1]==="back")fail(Math.abs(h.x-h.torsoX)<1,id+" espalda descentrada");
      tiles.push({id,i,j,png});
     }
    }
   }
   return {characters:ids.length,cases,tiles};
  })().catch(err=>({error:err.stack}))`);
  assert.ok(result&&!result.error,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  assert.equal(result.cases,352);
  const inventory=await e(`(()=>{
   const q=s=>document.querySelector(s);
   q("#wardrobe").click();
   q('[data-filter="aura"]')?.click();
   const choices=[...document.querySelectorAll("#skinCards [data-card]")];
   const wind=choices.find(b=>b.textContent.includes("Aro de Viento"));
   const moon=choices.find(b=>b.textContent.includes("Luz de Küyen"));
   if(!wind||!moon)return {error:choices.map(b=>b.textContent)};
   wind.click();
   q("#skinEquip").click();
   q("#skinSave").click();
   const saved=JSON.parse(localStorage.getItem("newen25d-skin-appearance-v1")||"null");
   const equipped=NewenWorldTour.state().appearance.cosmetics;
   return {wind:!!wind,moon:!!moon,aura:equipped.aura,back:equipped.back,saved:saved?.cosmetics?.aura};
  })()`);
  assert.deepEqual(inventory,{wind:true,moon:true,aura:"wind",back:"none",saved:"wind"});
  await call("Page.reload",{ignoreCache:true});
  await eventually(()=>e('document.readyState==="complete" && !!window.NewenWorldTour'));
  assert.equal(await e('NewenWorldTour.state().appearance.cosmetics.aura'),"wind");
  for(const f of result.tiles)fs.writeFileSync(path.join(__dirname,f.id+"-"+f.i+"-"+f.j+".png"),Buffer.from(f.png.split(",")[1],"base64"));
  console.log(JSON.stringify({heroes:result.characters,shoulderAnchors:result.cases,anglesAndColors:result.tiles.length}));

 }finally{sock?.close();b.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1})

const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
(async()=>{
 const server=require("node:http").createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream('/tmp/newen-primeros-pasos.html').pipe(res);});
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+server.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve("../chromium-npm/chromium"),args:['--disable-dev-shm-usage']});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,reducedMotion:"reduce"}),err=[];p.on("pageerror",e=>{err.push(e.message);console.error(e.message)});
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.goto(url,{waitUntil:"domcontentloaded"});
  await p.locator("#entryPlay").tap({timeout:50000});
  await p.locator("#newenEntry").waitFor({state:"hidden",timeout:45000});
  const guide=p.locator("#newenGuide");await guide.waitFor({state:"visible",timeout:20000});
  assert.match(await guide.locator("strong").textContent(),/Camina/);
  for(const key of ['d','s','a','w']){
   await p.keyboard.down(key);await p.waitForTimeout(210);await p.keyboard.up(key);
   if(/Prueba/.test(await guide.locator("strong").textContent()))break;
  }
  assert.match(await guide.locator("strong").textContent(),/Prueba un poder/);
  const guideKey="newen-onboarding-cues-v1", before=await p.evaluate(k=>localStorage.getItem(k),guideKey);
  await guide.getByRole("button",{name:"Minimizar"}).tap();
  await guide.waitFor({state:"hidden"});
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),guideKey),before);
  const resume=p.getByRole("button",{name:"Retomar guía de controles"});
  await resume.tap();
  assert.match(await guide.locator("strong").textContent(),/Prueba un poder/);
  await p.locator("#attack").tap();
  await p.waitForFunction(()=>/Interactúa/.test(document.querySelector("#newenGuide strong")?.textContent||""),{},{timeout:12000});
  const cue=await guide.locator(".newenGuideCue").textContent();assert.ok(/Busca: .+|Ya puedes pulsar Interactuar|Acércate/.test(cue));
  await p.evaluate(()=>{for(let j=0;j<3;j++)NewenWorldTour.tick(1/60,true)});
  await p.waitForFunction(()=>NewenWorldTour.state().visible>30,{},{timeout:10000});
  if(process.env.SHOTS)await p.screenshot({path:"Newen_Primeros_Pasos_Guia.jpg",type:"jpeg",quality:93});
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),guideKey),before);
  await guide.getByRole("button",{name:"Saltar",exact:true}).tap();
  await guide.waitFor({state:"hidden"});
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),guideKey),"skipped");
  await p.getByRole("button",{name:"Abrir guía de controles"}).tap();
  assert.match(await guide.locator("strong").textContent(),/Camina/);
  assert.deepEqual(err,[]);
  console.log(JSON.stringify({mobileViewport:"844×390",realInput:true,reopenPreservesStep:true,skipStillExplicit:true,cue,errors:err}));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

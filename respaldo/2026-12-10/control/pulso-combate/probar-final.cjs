const { chromium } = require("playwright");
const { createServer } = require("node:http");
const { createReadStream, statSync } = require("node:fs");
const { resolve, sep, extname } = require("node:path");
const assert = require("node:assert/strict");

(async()=>{
 const root=resolve(process.argv[2]);
 const types={".html":"text/html; charset=utf-8",".webp":"image/webp",".mp3":"audio/mpeg"};
 const server=createServer((req,res)=>{
   const u=new URL(req.url,"http://127.0.0.1");
   const file=resolve(root,"."+u.pathname+(u.pathname.endsWith("/")?"index.html":""));
   if(!file.startsWith(root+sep)){res.writeHead(404).end();return;}
   try {const length=statSync(file).size;res.writeHead(200,{"Content-Type":types[extname(file)]||"application/octet-stream","Content-Length":length});createReadStream(file).pipe(res);}
   catch {res.writeHead(404).end();}
 });
 let browser;
 try {
   await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
   const localhost="http://127.0.0.1:"+server.address().port;
   browser=await chromium.launch({args:["--disable-dev-shm-usage"],executablePath:process.env.NEWEN_CHROME||undefined});
   const page=await browser.newPage({viewport:{width:864,height:486},reducedMotion:"no-preference"});
   const errors=[],missing=[];page.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
   page.on("response",r=>{if(r.url().startsWith(localhost+"/newen-media/")&&!r.ok()&&r.status()!==304)missing.push(r.url());});
   await page.route("**/*",r=>r.request().url().startsWith(localhost)?r.continue():r.abort());
   await page.goto(localhost+"/index-final-qa.html?test",{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>!!window.NewenArenaTeams,{},{timeout:50000});
   await page.evaluate(()=>document.getElementById("entryPlay").click());
   await page.locator("#cineSkip").isVisible() && await page.locator("#cineSkip").click({force:true});
   if (await page.locator("#newenEntry").isVisible()) {
    await page.locator("#cineSkip").waitFor({state:"visible",timeout:12000}).then(()=>page.locator("#cineSkip").click({force:true})).catch(()=>{});
   }
   await page.locator("#newenEntry").waitFor({state:"hidden",timeout:25000});




   const fs=require("node:fs");
   const tick=n=>page.evaluate(n=>{for(let j=0;j<n;j++)NewenWorldTour.tick(1/60,j===n-1);},n);
   const fx=op=>page.evaluate(op=>NewenWorldTour.testForjaHD(op),op);
   const pulso=op=>page.evaluate(op=>NewenWorldTour.testPulso(op),op);
   const r=await page.evaluate(()=>NewenWorldTour.testArmasArena("arena-castillo-violeta",true));
   assert.ok(r?.tinted&&r.stable&&r.arenaSkin?.same);
   for(const run of ["antes","despues","fallo"]){
    if(run!=="antes")assert.ok(await page.evaluate(()=>NewenArenaTeams.start({size:1,layout:1,player:"spanish_h",rival:"english_h",weapon:true})));
    await fx("near");await fx("reset");await pulso("escena");await tick(1);
    if(run==="fallo")await pulso("lejos");
    await pulso(run==="antes"?"antes":"despues");
    await page.evaluate(()=>NewenWorldTour.testSoundEvents());
    const at=(await pulso()).now,root="final-tomas/"+run;
    fs.mkdirSync(root,{recursive:true});
    const angles=[];
    for(let n=0;n<62;n++){
      if(n===10)assert.ok(await page.evaluate(()=>NewenWorldTour.strike(0)));
      await tick(3);
      const state=await pulso();angles.push({t:state.now-at,hero:state.angle,foe:state.rivalAngle});
      await page.screenshot({path:root+"/"+String(n).padStart(3,'0')+".jpg",quality:92});
    }
    const end=await pulso();
    const cues=await page.evaluate(()=>NewenWorldTour.testSoundEvents());
    const audioCues=cues.map(q=>({...q,time:Math.max(0,q.at-at-.05)}));
    const audio=await page.evaluate(ls=>NewenWorldTour.testRenderAudio(ls,3.1),audioCues);
    fs.writeFileSync(root+"/combate.wav",Buffer.from(audio,'base64'));
    fs.writeFileSync(root+"/estado.json",JSON.stringify({end,cues:audioCues,angles},null,2));
    assert.equal(end.hp,run==="fallo"?100:90,JSON.stringify(end));
    assert.equal(end.n,run==="despues"?1:0);
    assert.equal(cues.filter(a=>a.family==="arenaContact").length,run==="despues"?1:0);
    assert.ok(await page.evaluate(()=>NewenArenaTeams.stop()));
    console.log(run,JSON.stringify({hp:end.hp,confirmaciones:end.n,contactos:cues.filter(a=>a.family==="arenaContact").length,ataques:end.log.filter(x=>x.phase==="damage").map(x=>x.t),rotacionRival:Math.min(...angles.map(x=>x.foe)),anguloHeroe:Math.max(...angles.map(x=>x.hero))}));
   }
   assert.deepEqual(errors,[]);
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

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
   await page.addInitScript(()=>{
      const origin=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(...args){
        if(this.tagName==="AUDIO") window.lastEntryTune=this;
        return origin.apply(this,args);
      };
   });
   await page.goto(localhost+"/index.html",{waitUntil:"domcontentloaded"});
   await page.locator('[data-entry-side="europe"]').click({timeout:60000});
   await page.waitForFunction(()=>window.lastEntryTune && lastEntryTune.readyState>=2 && !lastEntryTune.paused);
   const march=await page.evaluate(()=>lastEntryTune.src);
   assert.ok(march.length>650000);
   if(process.argv[3]){
     const expect=require("node:fs").readFileSync(process.argv[3]).toString("base64");
     assert.equal(march,"data:audio/mpeg;base64,"+expect);
   }
   await page.locator('[data-entry-side="america"]').click();
   await page.waitForFunction(old=>lastEntryTune.src!==old&&lastEntryTune.readyState>=2&&!lastEntryTune.paused,march);
   assert.notEqual(await page.evaluate(()=>lastEntryTune.src),march);
   console.log("Selector: marcha de Colonos, vuelta a la música original de Originarios.");
   await page.goto(localhost+"/index-qa.html?test",{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>!!window.NewenArenaTeams,{},{timeout:50000});
   await page.evaluate(()=>document.getElementById("entryPlay").click());
   await page.locator("#cineSkip").isVisible() && await page.locator("#cineSkip").click({force:true});
   if (await page.locator("#newenEntry").isVisible()) {
    await page.locator("#cineSkip").waitFor({state:"visible",timeout:12000}).then(()=>page.locator("#cineSkip").click({force:true})).catch(()=>{});
   }
   await page.locator("#newenEntry").waitFor({state:"hidden",timeout:25000});



   const tick=n=>page.evaluate(n=>{for(let j=0;j<n;j++)NewenWorldTour.tick(1/60,false);},n);
   // A real user gesture unlocks Web Audio before testing sound changes.
   await page.mouse.click(502,188);
   await tick(25);
   await page.waitForFunction(()=>!!NewenWorldTour.testZoneAudio().playing,{},{timeout:12000});
   const outside=await page.evaluate(()=>NewenWorldTour.testZoneAudio());
   for(const size of [1,3,5]){
    const start=await page.evaluate(size=>NewenArenaTeams.start({size,layout:2,player:"spanish_f",rival:"english_h"}),size);
    assert.ok(start);
    await tick(25);
    await page.waitForFunction(()=>NewenWorldTour.testZoneAudio().playing==="arena",{},{timeout:18000});
    assert.equal(await page.locator("#zoneMusicTrack").textContent(),"Ruge, Coliseo");
    const s=await page.evaluate(()=>NewenWorldTour.testZoneAudio());
    assert.equal(s.context,"running");assert.equal(s.error,"");
    if(size===1){
     await page.evaluate(()=>{const e=document.getElementById("zoneMusicOn");e.checked=false;e.dispatchEvent(new Event("change"));});
     assert.equal(await page.evaluate(()=>NewenWorldTour.testZoneAudio().enabled),false);
     assert.equal(await page.evaluate(()=>NewenWorldTour.testZoneAudio().playing),null);
     await page.evaluate(()=>{const e=document.getElementById("zoneMusicOn");e.checked=true;e.dispatchEvent(new Event("change"));});
     await page.waitForFunction(()=>NewenWorldTour.testZoneAudio().playing==="arena");
    }
    assert.ok(await page.evaluate(()=>NewenArenaTeams.stop()));
    await tick(25);
    await page.waitForFunction(old=>NewenWorldTour.testZoneAudio().playing===old,outside.playing,{timeout:15000});
    console.log(size+"v"+size+" · Arena audiblemente activa tras decodificar, desvanecimiento y vuelta a "+outside.playing);
   }
   assert.deepEqual(errors,[]);
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

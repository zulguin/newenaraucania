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
   const page=await browser.newPage({viewport:{width:864,height:486},reducedMotion:"reduce"});
   const errors=[],missing=[];page.on("pageerror",e=>errors.push(e.message));
   page.on("response",r=>{if(r.url().startsWith(localhost+"/newen-media/")&&!r.ok()&&r.status()!==304)missing.push(r.url());});
   await page.route("**/*",r=>r.request().url().startsWith(localhost)?r.continue():r.abort());
   await page.addInitScript(()=>{
    window.playedLoops=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.loop&&this.buffer) playedLoops.push({channels:this.buffer.numberOfChannels,seconds:this.buffer.duration});
      return start.apply(this,args);
    };
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(...args){
      if(this.tagName==="AUDIO")window.lastEntryAudio=this;
      return play.apply(this,args);
    };
   });
   await page.goto(localhost+"/?test",{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>!!window.NewenArenaTeams,{},{timeout:50000});
   assert.equal(await page.evaluate(()=>document.querySelector('meta[name="newen-build"]').content),"newen-estereo-317.18.371");
   assert.equal(await page.evaluate(()=>Boolean(window.NewenWorldTour.testArenaBio)),false);
   await page.locator('[data-entry-side="europe"]').click({timeout:60000});
   await page.waitForFunction(()=>window.lastEntryAudio?.readyState>=2 && !lastEntryAudio.paused);
   const src=await page.evaluate(()=>lastEntryAudio.src);
   assert.ok(Math.abs(await page.evaluate(()=>lastEntryAudio.duration)-44.49)<.3);
   await page.locator('[data-entry-side="america"]').click();
   await page.waitForFunction(old=>lastEntryAudio.src!==old&&lastEntryAudio.readyState>=2&&!lastEntryAudio.paused,src);
   await page.evaluate(()=>document.getElementById("entryPlay").click());
   await page.locator("#cineSkip").isVisible() && await page.locator("#cineSkip").click({force:true});
   if (await page.locator("#newenEntry").isVisible()) {
    await page.locator("#cineSkip").waitFor({state:"visible",timeout:12000}).then(()=>page.locator("#cineSkip").click({force:true})).catch(()=>{});
   }
   await page.locator("#newenEntry").waitFor({state:"hidden",timeout:25000});
   const modes=[[1,0,"Osario de los Caídos"],[3,1,"Ruinas Bajo el Mar"],[5,2,"Santuario de los Rayos"]];
   for(const [size,layout,name] of modes){
    await page.evaluate(()=>document.getElementById("practiceMenu").click());
    await page.locator("#practiceSize").selectOption(String(size));
    await page.locator("#practiceLayout").selectOption(String(layout));
    assert.equal(await page.locator("#practiceLayout option:checked").textContent(),name);
    const before=await page.evaluate(()=>playedLoops.length);
    await page.locator("#practiceFight").click();
    await page.locator("#practiceHud").waitFor({state:"visible",timeout:35000});
    assert.match(await page.locator("#practiceModeLabel").textContent(),new RegExp(name,"i"));
    const current=await page.evaluate(()=>window.NewenArenaTeams.snapshot());
    assert.equal(current.actors.length,size*2);
    assert.ok(current.remaining<=120 && current.remaining>=112);
    await page.waitForFunction(before=>playedLoops.slice(before).some(x=>x.channels===2&&Math.abs(x.seconds-63)<.3),before,{timeout:25000});
    assert.equal(await page.locator("#zoneMusicTrack").textContent(),"Ruge, Coliseo");
    const exitBefore=await page.evaluate(()=>playedLoops.length);
    await page.locator("#practiceExit").click();
    await page.waitForFunction(()=>!window.NewenArenaTeams.active()&&document.getElementById("curtain").hidden,{},{timeout:30000});
    await page.waitForFunction(before=>playedLoops.slice(before).some(x=>x.channels===2&&Math.abs(x.seconds-63)>.3),exitBefore,{timeout:30000});
    console.log(size+"v"+size+" · Ruge, Coliseo estéreo y regreso al ambiente del mundo.");
   }
   assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
   console.log("Web .371: opciones españolas, 1v1/3v3/5v5 jugables, assets presentes, hooks QA desactivados incluso con ?test.");
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

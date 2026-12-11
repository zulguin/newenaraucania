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
   await page.goto(localhost+"/index-qa.html?test",{waitUntil:"domcontentloaded"});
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
   for(const id of ["arena-latigo-verde","arena-castillo-violeta","arena-subsuelo-azul"]){
    const r=await page.evaluate(id=>NewenWorldTour.testArmasArena(id,true),id);
    assert.ok(r?.tinted&&r.stable&&r.arenaSkin?.same,JSON.stringify({...r,original:undefined,tinted:undefined,equippedPNG:undefined}));
    for(const type of ["original","tinted","equippedPNG"]){fs.writeFileSync(id+"-"+type+".png",Buffer.from(r[type].split(",")[1],"base64"));}
    await fx("near");await fx("reset");await tick(1);
    assert.ok(await page.evaluate(()=>NewenWorldTour.strike(0)));
    for(let n=0;n<20;n++){
      await tick(4);if(process.env.SHOT)await page.screenshot({path:`tomas/${id}-${String(n).padStart(3,'0')}.jpg`});
    }
    const after=await fx("view");assert.ok(after.hp===90&&after.hit===1&&after.release===1,JSON.stringify({id,after}));
    if(id==="arena-subsuelo-azul"){
     await page.emulateMedia({reducedMotion:"reduce"});await fx("near");await fx("reset");
     assert.ok(await page.evaluate(()=>NewenWorldTour.strike(0)));
     await tick(82);
     const reduced=await fx("view");assert.equal(reduced.hp,80);assert.equal(reduced.hit+reduced.release,0);
    }
    assert.ok(await page.evaluate(()=>NewenArenaTeams.stop()));
    console.log(JSON.stringify({id,price:r.price,after,stable:r.stable}));
   }
   assert.deepEqual(errors,[]);
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

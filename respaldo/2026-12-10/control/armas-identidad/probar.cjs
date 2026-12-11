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
   const pulso=op=>page.evaluate(op=>NewenWorldTour.testPulso(op),op);
   const info=op=>page.evaluate(op=>NewenWorldTour.testFamiliaArma(op),op);
   for(const [weapon,hero,needPairs] of [["arco","french_f",null],["arpon","c_h",false],["baston","b_h",true]]){
    assert.ok(await page.evaluate(hero=>NewenArenaTeams.start({size:1,layout:1,player:hero,rival:"english_h",weapon:true}),hero));
    await fx("near");await fx("reset");await pulso("escena");await tick(1);
    const poses=await info("poses");assert.equal(poses.id,hero);assert.equal(poses.w,weapon);
    if(needPairs!==null){assert.ok(poses.poses.every(o=>o.par===needPairs&&o.punta?.length===2));assert.ok(new Set(poses.poses.map(o=>o.giro)).size>=6);}
    await page.evaluate(()=>NewenWorldTour.testSoundEvents());
    const at=(await info()).t,root="tomas/"+weapon;
    fs.mkdirSync(root,{recursive:true});
    let origin;
    for(let i=0;i<53;i++){
      if(i===9)assert.ok(await page.evaluate(()=>NewenWorldTour.strike(0)));
      await tick(3); const d=await info();
      if(d.visual?.origin)origin??=d.visual;
      if(!process.env.NOSHOTS)await page.screenshot({path:root+"/"+String(i).padStart(3,'0')+".jpg",quality:92});
    }
    const end=await info();
    const cues=await page.evaluate(()=>NewenWorldTour.testSoundEvents());
    const audioCues=cues.map(q=>({...q,time:Math.max(0,q.at-at-.05)}));
    const audio=await page.evaluate(ls=>NewenWorldTour.testRenderAudio(ls,2.65),audioCues);
    fs.writeFileSync(root+"/combate.wav",Buffer.from(audio,'base64'));
    fs.writeFileSync(root+"/estado.json",JSON.stringify({end,cues:audioCues,poses,origin},null,2));
    assert.equal(origin?.start,weapon,JSON.stringify({weapon,end,origin}));
    assert.equal(end.hp,90,JSON.stringify(end));
    assert.ok(await page.evaluate(()=>NewenArenaTeams.stop()));
    console.log(weapon,JSON.stringify({id:hero,ataque:end.label,hp:end.hp,origen:origin.start,frame:origin.pose,manos:needPairs===null?"arco dinámico":needPairs?2:1}));
   }
   assert.deepEqual(errors,[]);
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

const { chromium } = require("playwright");
const { createServer } = require("node:http");
const { createReadStream, statSync } = require("node:fs");
const { resolve, sep, extname } = require("node:path");
const { writeFileSync }=require("node:fs");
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



   const tick=n=>page.evaluate(n=>{for(let j=0;j<n;j++)NewenWorldTour.tick(1/60,false);},n);
   // A real user gesture unlocks Web Audio before testing sound changes.
   await page.mouse.click(502,188);
   await tick(25);
   await page.waitForFunction(()=>!!NewenWorldTour.testZoneAudio().playing,{},{timeout:12000});
   const outside=await page.evaluate(()=>NewenWorldTour.testZoneAudio());
   const verified=await page.evaluate(async()=>{
     const tracks=NewenWorldTour.testStereoTracks(),ctx=new AudioContext(),res=[];
     for(const [name,b64] of Object.entries(tracks)){
       const raw=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
       const a=await ctx.decodeAudioData(raw.buffer);
       const l=a.getChannelData(0),r=a.getChannelData(1);let side=0,mid=0;
       for(let k=0;k<l.length;k+=11){side+=(l[k]-r[k])**2;mid+=(l[k]+r[k])**2}
       res.push([name,a.numberOfChannels,10*Math.log10(side/mid),a.duration]);
     }
     await ctx.close();return res;
   });
   assert.equal(verified.length,16);
   for(const [id,ch,side,duration] of verified){assert.equal(ch,2,id);assert.ok(side>-31,id);assert.ok(duration>26,id);}
   console.log("15 ambientes y el himno decodificados con dos canales distintos.");
   for(const [key,wet,mode,id] of [["selva",false,"surface","bosque"],["cordillera",false,"surface","sur"],["maule",true,"surface","agua"]]){
     await page.evaluate(([key,wet,mode])=>NewenWorldTour.testStereoChoose(key,null,wet,mode),[key,wet,mode]);
     await page.waitForFunction(id=>NewenWorldTour.testZoneAudio().playing===id,id,{timeout:10000});
     console.log("En juego: "+id);
   }
   await tick(25);
   await page.waitForFunction(old=>NewenWorldTour.testZoneAudio().playing===old,outside.playing);
   const families=["water","raven","hex","earth","blade","mending","fire","frost","wind","bolt","powder","arrow","blunt","serpent","human","wing"];
   for(const family of families){
     const wav=Buffer.from(await page.evaluate(f=>NewenWorldTour.testRenderAudio([{family:f,stage:"hit",time:.025,pan:0}],.95),family),"base64");
     let side=0,peak=0;
     for(let k=44;k<wav.length;k+=4){const l=wav.readInt16LE(k),r=wav.readInt16LE(k+2);side+=(l-r)**2;peak=Math.max(peak,Math.abs(l),Math.abs(r));}
     assert.ok(side>1e7 && peak>80 && peak<32767,family);
   }
   const main=["blade","earth","water","raven","fire","frost","wing","serpent"];
   const show=await page.evaluate(main=>NewenWorldTour.testRenderAudio(main.map((family,j)=>({family,stage:family==="wing"?"flap":family==="serpent"?"boss":"hit",time:.22+j*1.12,pan:0,ulti:j===7})),main.length*1.12+.4),main);
   writeFileSync("efectos-demo.wav",Buffer.from(show,"base64"));
   console.log("16 familias probadas centradas; lado L/R independiente y sin saturación.");
   for(const size of [1,3,5]){
    const start=await page.evaluate(size=>NewenArenaTeams.start({size,layout:2,player:"spanish_f",rival:"english_h"}),size);
    assert.ok(start);
    await tick(25);
    await page.waitForFunction(()=>NewenWorldTour.testZoneAudio().playing==="arena",{},{timeout:18000});
    assert.equal(await page.locator("#zoneMusicTrack").textContent(),"Tribuna de Newen - Estadio");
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

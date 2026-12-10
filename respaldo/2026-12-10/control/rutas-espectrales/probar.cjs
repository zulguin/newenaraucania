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


   const lab=(op,arg)=>page.evaluate(([op,arg])=>window.NewenWorldTour.testRutas(op,arg),[op,arg]);
   const tick=(n)=>page.evaluate(n=>{for(let j=0;j<n;j++)NewenWorldTour.tick(1/60,j===n-1);},n);
   const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
   const shots=process.env.SHOT;
   const shot=(tag,i)=>shots?page.screenshot({path:`tomas/${tag}-${String(i).padStart(3,"0")}.jpg`}):Promise.resolve();
   const all=[
    ["puma","arena-puma","selva",true,7],["caballo","arena-caballo","europe",true,6],["espectral","arena-dragon","marcha",true,0],
    ["bravakar","n257Dragon","america",false,0],["averna","n257Frost","cordillera",false,0],
    ["espuma","pirate-dragon","frontier",false,0],["cuelebre","n260Cuelebre","europe",false,5]
   ];
   for(const [tag,id,map,fight,shader] of all.slice(Number(process.env.START_AT||0))){
    const r=await lab("setup",{id,map});assert.ok(r?.dir,JSON.stringify({tag,r}));
    await click("mount");await tick(112);
    const idle=await lab("view");assert.equal(idle.phase,"ride",JSON.stringify({tag,idle}));
    const [x,z]=r.dir;const frames=new Set(),bands=new Set(),strength=[],motions=[];
    let before;
    let n=0;
    await lab("move",{x:x*.23,z:z*.23});
    for(let i=0;i<8;i++){await tick(5);const a=await lab("view");bands.add(a.locomotion.band);await shot(tag,n++);}
    await lab("move",{x,z});
    for(let i=0;i<14;i++){
     await tick(5);const a=await lab("view");frames.add(a.locomotion.row);strength.push(a.locomotion.strength);
     bands.add(a.locomotion.band);motions.push(a.locomotion.phase);before=a;
     if(shader)assert.equal(a.wingShader,shader);
     await shot(tag,n++);
    }
    const walked=Math.hypot(before.pos[0]-idle.pos[0],before.pos[1]-idle.pos[1]);
    assert.ok(walked>3.0,JSON.stringify({tag,walked,idle,before}));
    assert.ok(bands.has("paso")&&bands.has("galope"),JSON.stringify({tag,bands:[...bands]}));
    if(tag==="cuelebre")assert.ok(new Set(motions.map(x=>x.toFixed(3))).size>=7&&Math.max(...strength)>.6);
    if(!shader)assert.ok(frames.size>=3,JSON.stringify({tag,frames:[...frames]}));
    await lab("move",{x:-x,z:-z});
    for(let i=0;i<(fight?7:5);i++){await tick(5);await shot(tag,n++);}
    await lab("move",{x:0,z:0});
    for(let i=0;i<9;i++){await tick(5);await shot(tag,n++);}
    const stop=await lab("view");
    assert.equal(stop.locomotion.band,"reposo",JSON.stringify(stop));
    if(!shader)assert.equal(stop.locomotion.row,0,JSON.stringify(stop));
    let fightSpec=null;
    if(fight){
     const names=await lab("targets");assert.ok(names?.length,JSON.stringify({tag,names}));
     await tick(1);const beforeCast=await lab("view");
     await click("mountPower");let impact;
     for(let i=0;i<29;i++){
      await tick(4);const a=await lab("view");
      if(a.targets?.[0]?.hp<12&&!impact)impact=a;
      await shot(tag+"-combate",i);
     }
     const after=await lab("view");
     assert.ok(impact?.targets[0].locked&&after.targets[0].hp===10&&after.targets[1].hp===12,JSON.stringify({tag,impact,after}));
     const charge=Math.hypot(impact.pos[0]-beforeCast.pos[0],impact.pos[1]-beforeCast.pos[1]);
     if(tag==="caballo")assert.ok(charge>2.0&&impact.cracks>0,JSON.stringify({tag,charge,impact}));
     fightSpec={names,after:after.targets,charge};
    }
    console.log(JSON.stringify({tag,map,anchor:r.anchor,walked,atlas:[...frames],shader,bands:[...bands],folded:stop.locomotion.row,fight:fightSpec}));
    await click("mount");await tick(100);
   }
   assert.deepEqual(errors,[]);
   console.log("Recorridos y tres combates: cinco alados con ciclos, sin cambio en el progreso ni el daño.");
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

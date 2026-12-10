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
   await page.goto(localhost+"/index-qa.html?test",{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>!!window.NewenArenaTeams,{},{timeout:50000});
   await page.evaluate(()=>document.getElementById("entryPlay").click());
   await page.locator("#cineSkip").isVisible() && await page.locator("#cineSkip").click({force:true});
   if (await page.locator("#newenEntry").isVisible()) {
    await page.locator("#cineSkip").waitFor({state:"visible",timeout:12000}).then(()=>page.locator("#cineSkip").click({force:true})).catch(()=>{});
   }
   await page.locator("#newenEntry").waitFor({state:"hidden",timeout:25000});

   const lab=(op,arg)=>page.evaluate(([op,arg])=>window.NewenWorldTour.testArenaPrizes(op,arg),[op,arg]);
   await page.evaluate(()=>document.getElementById("practiceMenu").click());
   await page.locator("#arenaPrizeMenu").click();
   assert.match(await page.locator("#arenaPrizeBalance").textContent(),/^0/);
   assert.equal(await page.locator("#arenaPrizeList button").count(),6);
   await page.getByRole('button',{name:"Cerrar premios"}).click();
   await page.locator("#practiceFight").click();
   await page.locator("#practiceHud").waitFor({state:"visible",timeout:35000});
   assert.equal((await lab("finish","a")).balance,3);
   assert.match(await page.locator("#practiceResult").textContent(),/Victoria · \+3/);
   assert.equal((await lab("settleAgain")).balance,3);
   await page.locator("#practiceExit").click();
   await page.waitForFunction(()=>!window.NewenArenaTeams.active()&&document.getElementById("curtain").hidden,{},{timeout:30000});
   await lab("seed",9500);
   await page.evaluate(()=>document.getElementById("practiceMenu").click());
   await page.locator("#arenaPrizeMenu").click();
   if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
   for(const id of ["arena-puma","arena-dragon","arena-caballo"]){
    const b=page.locator('[data-prize="'+id+'"]');await b.click();
    await b.click();await page.waitForFunction(id=>document.querySelector("#mountPick").value===id,id);
    const m=await lab("mountState");
    assert.equal(m.id,id);assert.equal(m.texture,true);
   }
   assert.match(await page.locator("#arenaPrizeBalance").textContent(),/^500 /);
   if(process.env.SHOT){
    await page.getByRole('button',{name:"Cerrar premios"}).click();
    await page.locator("#practiceCancel").click();
    for(const id of ["arena-puma","arena-dragon","arena-caballo"]){
     await page.evaluate(id=>{const k=document.getElementById("mountPick");k.value=id;k.dispatchEvent(new Event("change",{bubbles:true}));},id);
     await page.waitForFunction(id=>document.getElementById("cycleMount").title.includes({"arena-puma":"Puma Espectral","arena-dragon":"Dragón Espectral","arena-caballo":"Caballo Fantasma"}[id]),id);
     await page.evaluate(()=>document.getElementById("mount").click());
     await page.evaluate(()=>{for(let j=0;j<115;j++)NewenWorldTour.tick(1/60,j===114);});
     await page.screenshot({path:id+".jpg"});
     const cast=op=>page.evaluate(op=>NewenWorldTour.testEspectral(op),op);
     const setup=await cast("setup");assert.ok(setup?.targets?.length===2,JSON.stringify(setup));
     await page.evaluate(()=>NewenWorldTour.tick(1/60,true));
     await page.evaluate(()=>document.getElementById("mountPower").click());
     const seconds=id==="arena-puma"?27:id==="arena-dragon"?34:40;
     await page.evaluate(n=>{for(let j=0;j<n;j++)NewenWorldTour.tick(1/60,j===n-1);},seconds);
     const impact=await cast("view");assert.equal(impact.targets[0].hp,id==="arena-puma"?11:10,JSON.stringify(impact));
     assert.equal(impact.targets[0].stunned,true);assert.equal(impact.targets[1].hp,12);
     if(id==="arena-caballo"){
      assert.ok(impact.cracks>0&&Math.hypot(impact.pos[0]-setup.pos[0],impact.pos[1]-setup.pos[1])>2.75,JSON.stringify(impact));
     }
     if(process.env.SHOT)await page.screenshot({path:id+"-poder.jpg"});
     await page.evaluate(()=>{for(let j=0;j<190;j++)NewenWorldTour.tick(1/60,j===189);});
     const after=await cast("view");assert.equal(after.targets[0].stunned,false);
     assert.equal(after.targets[0].hp,10,JSON.stringify(after));
     if(id==="arena-puma")assert.equal(after.state.echo,1);
     if(id==="arena-caballo")assert.equal(after.cracks,0);
     console.log(JSON.stringify({id,impact,after}));
     await page.evaluate(()=>document.getElementById("mount").click());
     await page.evaluate(()=>{for(let j=0;j<115;j++)NewenWorldTour.tick(1/60,j===114);});
    }
    await page.evaluate(()=>document.getElementById("practiceMenu").click()); await page.locator("#arenaPrizeMenu").click();
   }
   await page.locator('[data-prize="arena-latigo-verde"]').click();
   assert.match(await page.locator("#arenaPrizeBalance").textContent(),/^0 /);
   assert.match(await page.locator('[data-prize="arena-latigo-verde"]').textContent(),/Aplicar/);
   await page.locator('[data-prize="arena-latigo-verde"]').click();
   assert.match(await page.locator("#arenaPrizeNote").textContent(),/Equipa primero/);
   await page.reload({waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>!!window.NewenWorldTour,{},{timeout:40000});
   const saved=await lab("peek");
   assert.equal(saved.balance,0);assert.equal(saved.wonCpu,1);assert.equal(saved.owned.length,4);
   assert.deepEqual(errors,[]);
   console.log("Premios: victoria CPU, sin duplicado, tres monturas canjeadas y seleccionables con textura nueva, saldo y premios persisten al recargar.");
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

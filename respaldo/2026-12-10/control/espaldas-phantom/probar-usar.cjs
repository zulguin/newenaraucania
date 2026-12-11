const {chromium}=require("playwright");
const http=require("node:http"), fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=__dirname;
async function boot(page,url){
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>!!window.NewenWorldTour,{},{timeout:50000});
 await page.evaluate(()=>document.getElementById("entryPlay").click());
 await page.locator("#cineSkip").waitFor({state:"visible",timeout:6500}).then(()=>page.locator("#cineSkip").click({force:true})).catch(()=>{});
 await page.locator("#newenEntry").waitFor({state:"hidden",timeout:25000});
 await page.locator("#wardrobe").click();
 await page.locator("#heroPanel").waitFor({state:"visible"});
}
(async()=>{
 const srv=http.createServer((req,res)=>{
  if(new URL(req.url,"http://local").pathname!=="/"){res.writeHead(404).end();return;}
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});fs.createReadStream(path.join(root,"index-usar-qa.html")).pipe(res);
 });
 await new Promise(ok=>srv.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+srv.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve(root,"../chromium-npm/chromium"),args:["--disable-dev-shm-usage","--no-sandbox"]});
 try{
  const p=await b.newPage({viewport:{width:900,height:510}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.route("**/*",route=>route.request().url().startsWith(url)?route.continue():route.abort());
  await boot(p,url+"?test");
  const peek=()=>p.evaluate(()=>NewenWorldTour.testPhantomLive());
  const render=()=>p.evaluate(()=>{for(let n=0;n<18;n++)NewenWorldTour.tick(1/60,n===17);});
  const baseline=await peek(),matches=[];
  for(const [card,id] of [["aura/phantom-pvp","phantom-pvp"],["back/phantom-wings","phantom-wings"],["back/phantom-royal","phantom-royal"]]){
   await p.locator('[data-card="'+card+'"]').click();
   assert.equal(await p.locator("#skinEquip").textContent(),"Probar puesto");
   await p.locator("#skinEquip").click();
   assert.equal((await peek()).wear,id);
   await p.locator("#closeHero").click();
   await render();
   let dressed=await peek();
   assert.ok(dressed.cache.includes(id),JSON.stringify(dressed));
   assert.deepEqual(dressed.look.bioGear,baseline.look.bioGear);
   assert.deepEqual(dressed.look.cosmetics,baseline.look.cosmetics);
   assert.equal(dressed.saved,baseline.saved);
   await p.screenshot({path:path.join(root,id+"-puesto.jpg"),quality:91,type:"jpeg"});
   await p.locator("#wardrobe").click();
   await p.locator('[data-card="'+card+'"]').click();
   assert.equal(await p.locator("#skinEquip").textContent(),"Quitar prueba");
   await p.locator("#skinEquip").click();
   assert.equal((await peek()).wear,null);
   matches.push(id);
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({puestosEnJuego:matches,equipoIntacto:true,guardadoIntacto:true,reversible:true}));
 }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

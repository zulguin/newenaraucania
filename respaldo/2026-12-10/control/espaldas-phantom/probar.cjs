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
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});fs.createReadStream(path.join(root,"index.html")).pipe(res);
 });
 await new Promise(ok=>srv.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+srv.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve(root,"../chromium-npm/chromium"),args:["--disable-dev-shm-usage","--no-sandbox"]});
 try{
  const p=await b.newPage({viewport:{width:1280,height:740}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.route("**/*",route=>route.request().url().startsWith(url)?route.continue():route.abort());
  await boot(p,url);
  const current=()=>p.locator("#skinEquippedBack").textContent();
  const baseline=await current();
  assert.equal(await p.locator('[data-card*="phantom"]').count(),3);
  const saveId="newen25d-skin-appearance-v1";
  const first=await p.evaluate(k=>localStorage.getItem(k),saveId);
  const fixtures=[["aura/phantom-pvp","Aro PvP Phantom","right"],["back/phantom-wings","Alas fantasmales","front"],["back/phantom-royal","Capa real estelar","left"]];
  const hashes=[];
  for(const [card,name,angle] of fixtures){
   const tile=p.locator('[data-card="'+card+'"]');
   await tile.click();
   assert.equal((await p.locator("#skinName").textContent()).trim(),name);
   assert.equal(await p.locator("#skinTier").textContent(),"Probador");
   assert.ok(await p.locator("#skinEquip").isDisabled());
   assert.equal(await p.locator("#skinEquip").textContent(),"Solo vista previa");
   const previous=await p.locator("#skinHeroCanvas").evaluate(x=>x.toDataURL());
   await p.locator("#skinPreview").click();
   await p.locator('#skinAngles button[data-angle="'+angle+'"]').click();
   await p.waitForTimeout(270);
   const next=await p.locator("#skinHeroCanvas").evaluate(x=>x.toDataURL());
   assert.notEqual(previous,next);
   const hash=crypto.createHash("sha256").update(next).digest("hex");
   hashes.push(hash);
   const file=card.split("/")[1]+".jpg";
   await p.locator("#skinStage").screenshot({path:path.join(root,file),type:"jpeg",quality:92});
   assert.equal(await current(),baseline);
   console.log(JSON.stringify({card,name,angle,hash,saveUnaffected:await p.evaluate(k=>localStorage.getItem(k),saveId)===first}));
  }
  assert.equal(new Set(hashes).size,3);
  await p.locator("#closeHero").click();
  await p.locator("#wardrobe").click();
  assert.equal(await current(),baseline);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),saveId),first);
  // Existing cards keep their normal equip behavior.
  await p.locator('[data-card="aura/river"]').click();
  assert.equal(await p.locator("#skinEquip").isDisabled(),false);
  await p.locator("#skinEquip").click();
  await p.waitForTimeout(150);
  assert.equal(await current(),"Aro de agua");
  assert.deepEqual(errors,[]);
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(120);
  await p.locator('[data-card="back/phantom-royal"]').click();
  assert.ok(await p.locator("#skinPreview").isVisible());
  assert.ok(await p.locator("#skinEquip").isDisabled());
  console.log(JSON.stringify({noGameErrors:errors.length,existingAroWorks:true,mobileLandscape:true,previewDoesNotSave:true}));
 }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

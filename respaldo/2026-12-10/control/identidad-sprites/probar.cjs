const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
(async()=>{
 const server=require("node:http").createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream('/tmp/newen-identity-test.html').pipe(res);});
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+server.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve("../chromium-npm/chromium"),args:['--disable-dev-shm-usage']});
 try{
  const p=await b.newPage({viewport:{width:900,height:500},reducedMotion:"reduce"}),err=[];p.on("pageerror",e=>err.push(e.message));
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.goto(url,{waitUntil:"domcontentloaded"});
  const fig=p.locator("#entryFigure"),portrait=p.locator("#entryPortrait"),body=p.locator("#entryCharacter");
  const rows=[];
  for(const [side,hero] of [["america","m_h"],["europe","french_f"]]){
   await p.locator('[data-entry-side="'+side+'"]').click();
   await p.locator("#entryHero").selectOption(hero);
   await p.waitForFunction(h=>document.getElementById("entryFigure").dataset.character===h,hero,{timeout:45000});
   const save=await p.evaluate(()=>localStorage.getItem("newen25d-skin-appearance-v1"));
   const a=await portrait.evaluate(c=>c.toDataURL()), s0=await body.evaluate(c=>c.toDataURL());
   assert.ok(a.length>4000 && s0.length>4000);
   fs.writeFileSync(hero+'-retrato.png',Buffer.from(a.split(',')[1],'base64'));
   fs.writeFileSync(hero+'-base.png',Buffer.from(s0.split(',')[1],'base64'));
   await p.locator("#entryGear").click();
   await p.waitForFunction(x=>document.getElementById("entryCharacter").toDataURL()!==x,s0);
   const s1=await body.evaluate(c=>c.toDataURL());
   assert.equal(await portrait.evaluate(c=>c.toDataURL()),a);
   assert.notEqual(s1,s0);
   assert.equal(await p.evaluate(()=>localStorage.getItem("newen25d-skin-appearance-v1")),save);
   fs.writeFileSync(hero+'-equipado.png',Buffer.from(s1.split(',')[1],'base64'));
   rows.push([hero,s0.length,s1.length,await portrait.getAttribute("aria-label")]);
   await p.locator("#entryGear").click();
  }
  assert.deepEqual(err,[]); console.log(JSON.stringify({rows,localSaveIntact:true,portraitInvariant:true}));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

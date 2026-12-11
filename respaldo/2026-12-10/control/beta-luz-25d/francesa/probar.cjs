const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),http=require("node:http"),crypto=require("node:crypto");
const root=process.env.NEWEN_QA_ROOT;
const web=process.env.NEWEN_QA_WEB||root+"/newen-subida-371/web";
const asset="f662fe2a0c22b471de74fa2b5d1bd8dcdb153c4c8bb8756d38e38823879d6b64.webp";
const orig=fs.readFileSync(web+"/index.html","utf8");
assert.equal(crypto.createHash("sha256").update(orig).digest("hex"),"547949c3455db7a9056ded818373c3b9559e08e3b0753505448e42f8e3907a57");
assert.equal(orig.split("var da=false").length,2);assert.equal(orig.split(asset).length,2);
const qa=orig.replace("var da=false","var da=true");
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://127.0.0.1"),key=u.pathname;
  if(key==="/old"||key==="/new"){
   res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});const selected=u.searchParams.has("test")?qa:orig;return res.end(key==="/old"?selected:selected.replace("./newen-media/"+asset,"/retoque.webp"));
  }
  let file=null;
  if(key==="/retoque.webp")file=path.resolve(process.env.NEWEN_QA_SPRITE||"francesa-nueva.webp");
  if(/^\/newen-media\/[a-f0-9]{64}\.(webp|mp3)$/.test(key))file=web+key;
  if(!file||!fs.existsSync(file))return res.writeHead(404).end();
  res.writeHead(200,{"Content-Type":key.endsWith("webp")?"image/webp":"audio/mpeg"});fs.createReadStream(file).pipe(res);
 });
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.NEWEN_CHROME||root+"/chromium-npm/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 const out={};
 try{
  for(const kind of ["old","new"]){
   const p=await browser.newPage({viewport:{width:864,height:486},reducedMotion:"reduce"}),err=[],missing=[],loaded=[];
   p.on("pageerror",e=>err.push(e.message));p.on("response",r=>{if(r.url().includes(asset)||r.url().endsWith("retoque.webp"))loaded.push(r.status());if(r.status()>=400&&r.url().includes("newen-media"))missing.push(r.url());});
   await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
   await p.goto(url+"/"+kind,{waitUntil:"domcontentloaded"});
   await p.locator('[data-entry-side="europe"]').click();
   await p.locator("#entryHero").selectOption("french_f");
   await p.waitForFunction(()=>document.getElementById("entryFigure").dataset.character==="french_f",null,{timeout:45000});
   await p.locator("#entryCharacter").screenshot({path:kind+"-selector.png"});
   const saved=await p.evaluate(()=>localStorage.getItem("newen25d-skin-appearance-v1"));
   await p.locator("#entryGear").click();
   await p.waitForTimeout(235);
   await p.locator("#entryCharacter").screenshot({path:kind+"-equipo.png"});
   await p.goto(url+"/"+kind+"?test",{waitUntil:"domcontentloaded"});
   await p.waitForFunction(()=>!!window.NewenArenaTeams&&!!window.NewenWorldTour,{},{timeout:50000});
   assert.ok(await p.evaluate(()=>NewenWorldTour.open("europe")));
   await p.evaluate(()=>{for(let i=0;i<6;i++)NewenWorldTour.tick(1/60,i===5);});
   const arena=await p.evaluate(()=>NewenArenaTeams.start({size:1,layout:1,player:"french_f",rival:"english_h",weapon:true}));
   assert.ok(arena);
   await p.evaluate(()=>{for(let i=0;i<4;i++)NewenWorldTour.tick(1/60,i===3);});
   const size=await p.evaluate(()=>NewenWorldTour.testActualHeroScale());
   const state=await p.evaluate(()=>NewenLocalDuel.state()); assert.ok(state);
   assert.equal(state.player,"french_f");assert.equal(state.config.weapon,true);
   await p.screenshot({path:kind+"-arena.jpg",type:"jpeg",quality:94});
   const texture=await p.evaluate(()=>NewenWorldTour.testHeroTexture());assert.ok(texture?.startsWith("data:image/png"));
   fs.writeFileSync(kind+"-textura.png",Buffer.from(texture.split(",")[1],"base64"));
   const first=await p.evaluate(()=>NewenWorldTour.strike(0));
   for(let j=0;j<13;j++)await p.evaluate(()=>NewenWorldTour.tick(1/60,true));
   const afterAttack=await p.evaluate(()=>NewenLocalDuel.state());
   assert.ok(first);
   assert.deepEqual(err,[]);assert.deepEqual(missing,[]);assert.ok(loaded.includes(200));
   assert.equal(await p.evaluate(()=>localStorage.getItem("newen25d-skin-appearance-v1")),saved);
   out[kind]={size,actor:state.player,weapon:state.config.weapon,skill:state.book[0],pose:state.a.pose,position:[state.a.x,state.a.z],calledAttack:first,attackPose:afterAttack.a.pose,rivalHp:afterAttack.rivalHp,assetRequests:loaded};
   await p.close();
  }
  assert.deepEqual(out.old.size,out.new.size);
  assert.deepEqual(out.old.position,out.new.position);
  assert.equal(out.old.attackPose,out.new.attackPose);assert.equal(out.old.rivalHp,out.new.rivalHp);
  assert.notEqual(crypto.createHash("sha256").update(fs.readFileSync("old-textura.png")).digest("hex"),crypto.createHash("sha256").update(fs.readFileSync("new-textura.png")).digest("hex"));
  console.log(JSON.stringify(out));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

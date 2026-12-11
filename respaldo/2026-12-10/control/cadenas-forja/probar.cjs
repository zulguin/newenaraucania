const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),assert=require("node:assert/strict");
const path=require("node:path"),dir=__dirname,web=process.env.NEWEN_WEB;
const server=http.createServer((req,res)=>{
 const x=new URL(req.url,"http://127.0.0.1").pathname;
 if(x==="/"){res.setHeader("Content-Type","text/html; charset=utf-8");return fs.createReadStream(dir+"/qa.html").pipe(res);}
 if(/^\/newen-media\/[a-f0-9]{64}\.(mp3|webp)$/.test(x)&&fs.existsSync(web+x)){res.setHeader("Content-Type",x.endsWith(".mp3")?"audio/mpeg":"image/webp");return fs.createReadStream(web+x).pipe(res);}
 res.writeHead(404).end();
});
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+server.address().port;
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME,args:['--disable-dev-shm-usage','--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:950,height:540},hasTouch:true,reducedMotion:"reduce"}),err=[];
  p.on("response",r=>{if(r.status()>=400)console.log("http",r.status(),r.url());});p.on("pageerror",e=>{err.push(e.message);console.log(e.message);});p.on("console",e=>{if(/shader error/i.test(e.text()))err.push(e.text());});
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const get=op=>p.evaluate(op=>NewenWorldTour.testCadenas(op),op);
  const ready=async()=>{await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>!!window.NewenWorldTour?.testCadenas,{},{timeout:60000});};
  const panel=p.locator("#cadPanel"),od=panel.locator('[data-cad="odran"]'),al=panel.locator('[data-cad="aljibe"]');
  const snap=async n=>{await get("render");await p.screenshot({path:dir+"/"+n+".jpg",type:"jpeg",quality:94});};
  await ready();
  const setup=await get("firstSetup");console.log("first",setup);assert.ok(setup>0);
  assert.equal(await get("kill"),0);
  assert.equal((await get()).stage,2);
  assert.equal((await get()).odran.materials,0);
  assert.ok(await get("dock"));assert.ok(await get("chapter"));assert.equal((await get()).dagger,true);
  await snap("01-cofre");
  for(let n=1;n<=2;n++){
   assert.ok(await get("chapter"));
   await od.getByRole("button",{name:"Revancha de Odrán"}).tap();
   let live=false;for(let tries=0;tries<90;tries++){const r=await get();if(r.zone==="pirate-cove"&&r.replay?.done===false&&!r.replay.loading){live=true;break;}await p.waitForTimeout(200);}assert.ok(live,JSON.stringify(await get()));
   assert.match((await get("spell"))[0],/Ancla/);
   if(n===1)await snap("02-revancha");
   const before=(await get()).gold;
   assert.equal(await get("kill"),0);
   assert.equal((await get()).gold,before);
   console.log("post repeat",n,JSON.stringify(await get()));
   assert.equal((await get()).odran.materials,n);
   assert.equal(await get("kill"),0);assert.equal((await get()).odran.materials,n);
   assert.ok(await get("dock"));
  }
  assert.ok(await get("chapter"));await snap("03-receta");
  await od.getByRole("button",{name:/Forjar/}).tap();
  assert.equal((await get()).odran.materials,0);assert.equal((await get()).odran.upgraded,true);assert.ok((await get()).dagger);
  await od.getByRole("button",{name:/Equipar mejora/}).tap();assert.equal((await get()).worn,"odran");await snap("04-forjada");
  await od.getByRole("button",{name:/Marcar siguiente/}).tap();assert.equal((await get()).route,"odran");
  await snap("05-ruta");const bonus=await get("bonus");if(bonus!==null)assert.equal(bonus,2);console.log("PvE common bonus",bonus);
  await ready();await get("dock");console.log("load",JSON.stringify(await get()));assert.ok((await get()).odran.upgraded&&(await get()).dagger);
  const prep=await get("aljibeStart");console.log("aljibe",prep);assert.equal(prep.zone,"marcha-aljibe");
  const kills=await get("aljibeKill");console.log("guardias",kills);
  assert.ok(kills.length>=2&&kills.every(x=>x[1]===0));assert.ok((await get()).sword);
  for(let i=1;i<=2;i++){
   const r=await get("aljibeRepeat");console.log("return aljibe",r);assert.equal(r.zone,"marcha-aljibe");
   const kills=await get("aljibeKill");assert.ok(kills.length>=2&&kills.every(x=>x[1]===0));
   assert.equal((await get()).aljibe.materials,i);
  }
  assert.ok(await get("aljibeHub"));assert.ok(await get("open"));await al.getByRole("button",{name:/Forjar/}).tap();
  assert.equal((await get()).aljibe.upgraded,true);await al.getByRole("button",{name:/Equipar mejora/}).tap();
  assert.equal((await get()).worn,"aljibe");await snap("06-cimitarra");
  assert.deepEqual(err,[]);
  const r=await get();console.log(JSON.stringify({chain1:r.odran,chain2:r.aljibe,originales:[r.dagger,r.sword],guardiasEnJuego:true,saveReopen:true,errors:err}));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

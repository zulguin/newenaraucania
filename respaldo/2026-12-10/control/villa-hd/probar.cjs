const { chromium }=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
(async()=>{
 const http=require("node:http").createServer((req,res)=>{
  if(new URL(req.url,"http://local").pathname!=="/")return res.writeHead(404).end();
  res.setHeader("Content-Type","text/html; charset=utf-8");fs.createReadStream(process.env.VILLA_QA||"/tmp/newen-villa-hd-qa.html").pipe(res);
 });
 await new Promise(ok=>http.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+http.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve("../chromium-npm/chromium"),args:["--disable-dev-shm-usage","--no-sandbox"]});
 try{
  const p=await b.newPage({viewport:{width:1040,height:624}}),err=[],all=[];
  p.on("pageerror",e=>{err.push(e.message);console.error(e.message);});
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.goto(url+"?test",{waitUntil:"domcontentloaded"});
  await p.waitForFunction(()=>!!window.NewenWorldTour?.testVillaHD,{},{timeout:55000});
  for(const [mode,shot] of [[false,"casa"],[true,"casa"],[false,"villa"],[true,"villa"]]){
   const s=await p.evaluate(([m,k])=>NewenWorldTour.testVillaHD(m,k),[mode,shot]);
   assert.equal(s?.villa,"Villa de la Corona");assert.ok(s.collision);
   assert.equal(s.house.faces,116);
   if(mode){assert.ok(s.stats?.plaza&&s.stats.lights>=3&&s.stats.market);assert.ok(s.stats.buildings>=5);}
   else assert.equal(s.stats,null);
   if(all.length){assert.deepEqual(s.villages,all[0].villages);assert.equal(s.house.x,all[0].house.x);assert.equal(s.house.z,all[0].house.z);}
   all.push(s);
   await p.screenshot({path:shot+"-"+(mode?"despues":"antes")+".jpg",type:"jpeg",quality:94});
  }
  assert.deepEqual(err,[]);
  console.log(JSON.stringify(all));
 }finally{await b.close();http.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

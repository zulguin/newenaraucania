const { chromium } = require("playwright"), assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
(async()=>{
 const http=require("node:http").createServer((req,res)=>{
  if(new URL(req.url,"http://local").pathname!=="/")return res.writeHead(404).end();
  res.setHeader("Content-Type","text/html; charset=utf-8");fs.createReadStream(process.env.CASA_QA||"/tmp/newen-sculta-casa-qa.html").pipe(res);
 });
 await new Promise(ok=>http.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+http.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve("../chromium-npm/chromium"),args:["--disable-dev-shm-usage","--no-sandbox"]});
 try{
  const p=await b.newPage({viewport:{width:1000,height:600}}),err=[];
  p.on("pageerror",e=>{err.push(e.message);console.error(e.message);});
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.goto(url+"?test",{waitUntil:"domcontentloaded"});
  await p.waitForFunction(()=>!!window.NewenWorldTour?.testCasaSculta,{},{timeout:55000});
  const samples=[];
  for(const [mode,angle] of [[false,.50],[true,.50],[true,1.67]]){
   const s=await p.evaluate(([mode,angle])=>NewenWorldTour.testCasaSculta("load",mode,angle),[mode,angle]);
   assert.ok(s?.blockingInside && !s.outside);assert.equal(s.zone,"europe");
   assert.equal(s.faces,mode?116:6);
   if(samples.length){assert.equal(s.x,samples[0].x);assert.equal(s.z,samples[0].z);}
   samples.push(s);
   const out=!mode?"antes.jpg":angle===.50?"despues.jpg":"lateral.jpg";
   await p.screenshot({path:out,type:"jpeg",quality:92});
  }
  assert.deepEqual(err,[]);
  console.log(JSON.stringify(samples));
 }finally{await b.close();http.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

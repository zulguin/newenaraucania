const { chromium }=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
(async()=>{
 const http=require("node:http").createServer((req,res)=>{
  if(new URL(req.url,"http://local").pathname!=="/")return res.writeHead(404).end();
  res.setHeader("Content-Type","text/html; charset=utf-8");fs.createReadStream(process.env.VILLA_QA||"/tmp/newen-villa-duelo-qa.html").pipe(res);
 });
 await new Promise(ok=>http.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+http.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve("../chromium-npm/chromium"),args:["--disable-dev-shm-usage","--no-sandbox"]});
 try{
  const p=await b.newPage({viewport:{width:900,height:510}}),errors=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.goto(url+"?test",{waitUntil:"domcontentloaded"});
  await p.waitForFunction(()=>!!window.NewenWorldTour?.testVillaPelea,{},{timeout:55000});
  const state=(op)=>p.evaluate(op=>NewenWorldTour.testVillaPelea(op),op);
  const start=await state("arrancar");assert.ok(start?.scene,JSON.stringify(start));assert.equal(start.villa,"Villa de la Corona");assert.equal(start.key,"europe");
  assert.equal(start.house,"Sculta");assert.equal(start.inArena,false);
  assert.match(start.enemyArt,/ladron/i);console.log("inicio",JSON.stringify(start));
  const go=(x,z)=>p.evaluate(([x,z])=>NewenWorldTour.goto(x,z),[start.scene[0]+x,start.scene[1]+z]);
  const stop=()=>p.evaluate(()=>NewenWorldTour.stop());
  const strike=index=>p.evaluate(index=>NewenWorldTour.strike(index),index);
  const step=()=>p.evaluate(async()=>{for(let i=0;i<4;i++)NewenWorldTour.tick(1/60,false);await NewenWorldTour.testVillaPelea("render");});
  const shots=!!process.env.SHOTS,total=108;
  if(shots)fs.mkdirSync("tomas",{recursive:true});
  let checks=[],tracks=[];
  for(let n=0;n<total;n++){
   if(n===5)await go(-1.65,4.0);
   if(n===12){await stop();checks.push(await strike(0));}
   if(n===32)await go(-2.4,4.9);
   if(n===36)await stop();
   if(n===46)checks.push(await strike(0));
   if(n===60)await go(-1.55,4.12);
   if(n===65)await stop();
   if(n===69)checks.push(await strike(0));
   if(n===92)await stop();
   await step();
   if(n%3===0||n===total-1)tracks.push({frame:n,...await state()});
   if(shots)await p.screenshot({path:"tomas/"+String(n).padStart(3,"0")+".jpg",quality:83});
  }
  console.log("fin",JSON.stringify({checks,final:tracks.at(-1),minHp:Math.min(...tracks.map(x=>x.hp)),minEnemy:Math.min(...tracks.map(x=>x.foeHp)),windups:tracks.filter(x=>x.warn).length}));
  assert.ok(checks.every(Boolean),JSON.stringify(checks));
  assert.ok(tracks.some(x=>x.hp<start.hp)&&tracks.some(x=>x.foeHp<start.foeHp));
  assert.ok(tracks.some(x=>x.warn));
  assert.deepEqual(errors,[]);
  const cues=(await p.evaluate(()=>NewenWorldTour.testSoundEvents())).map(s=>({...s,time:Math.max(0,s.at-start.t-1/15)}));
  const rendered=await p.evaluate(c=>NewenWorldTour.testRenderAudio(c,7.2),cues);
  if(shots)fs.writeFileSync("pelea.wav",Buffer.from(rendered,"base64"));
  fs.writeFileSync('resultado.json',JSON.stringify({start,tracks,cues},null,2));
 }finally{await b.close();http.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

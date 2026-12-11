const {chromium}=require("playwright"),fs=require("node:fs"),a=require("node:assert/strict");
(async()=>{
 const server=require("node:http").createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream(__dirname+'/candidate.html').pipe(res);});
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+server.address().port+"/";
 console.log("launch",url); const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME,args:['--disable-dev-shm-usage']});
 console.log("browser"); try{
 for(const mobile of [true,false]){
  const p=await b.newPage({viewport:mobile?{width:844,height:390}:{width:1200,height:660},hasTouch:mobile,deviceScaleFactor:mobile?2:1,userAgent:mobile?"Mozilla/5.0 (Linux; Android 13; Pixel 6a) AppleWebKit/537.36 Chrome/132.0.0.0 Mobile Safari/537.36":undefined});
  const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.on("console",e=>{if(/shader error/i.test(e.text()))errors.push(e.text())});
  await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  console.log("goto",mobile); await p.goto(url+"?test",{waitUntil:"domcontentloaded"});
  console.log("loaded"); await p.waitForFunction(()=>!!window.NewenWorldTour?.testVillaLuz,{},{timeout:60000});
  const run=o=>p.evaluate(o=>NewenWorldTour.testVillaLuz(o),o);
  console.log("entry"); const start=await run("start");console.log("start",start); a.equal(start.name,"Villa de la Corona");a.ok(start.active&&start.site.buildings>0);
  // Restore a fixed camera/time for identical comparisons; UI hidden for environment capture only.
  await p.evaluate(()=>{const canvas=document.querySelector('canvas.main');for(const el of document.body.children)if(el!==canvas&&!['SCRIPT','LINK','STYLE'].includes(el.tagName))el.style.visibility='hidden';});
  const before=await run("saves"), stats={}, samples={old:[],new:[]};
  for(const m of [false,true,true,false,false,true]){
   const key=m?'new':'old';stats[key]=await run(m);
   if(!samples[key].length)await p.screenshot({path:__dirname+'/'+(mobile?'android':'pc')+'-'+key+'.jpg',type:'jpeg',quality:95});
   samples[key].push(...await run("profile"));
  }
  const sm=x=>{let t=x.slice().sort((a,b)=>a-b);return [t[Math.floor(t.length*.5)],t[Math.floor(t.length*.9)]];};
  a.deepEqual(await run("saves"),before);
  a.deepEqual([stats.old.x,stats.old.z,stats.old.hp,stats.old.zone],[stats.new.x,stats.new.z,stats.new.hp,stats.new.zone]);
  a.equal(stats.new.draws-stats.old.draws,1);
  a.deepEqual(errors,[]);
  const s=await p.evaluate(()=>NewenWorldTour.state());a.equal(s.key,"europe");
  console.log(JSON.stringify({device:mobile?'android viewport':'pc viewport',stats,softwareOnlyMs:{old:sm(samples.old),new:sm(samples.new)},saveSame:true,errors}));
  await p.close();
 }
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

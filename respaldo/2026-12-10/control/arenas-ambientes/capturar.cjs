const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),a=require("node:assert/strict");
const web=process.env.NEWEN_WEB,dir=__dirname;
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,"http://127.0.0.1").pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return fs.createReadStream(dir+'/qa.html').pipe(res);}
 if(/^\/newen-media\/[0-9a-f]{64}\.(mp3|webp)$/.test(p)&&fs.existsSync(web+p)){res.setHeader('Content-Type',p.endsWith('.mp3')?'audio/mpeg':'image/webp');return fs.createReadStream(web+p).pipe(res);}
 res.writeHead(404).end();
});
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.NEWEN_CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:940,height:510}}), errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(/shader error/i.test(e.text()))errors.push(e.text())});
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.NewenArenaTeams);
  a.ok(await p.evaluate(()=>NewenWorldTour.open("europe")));
  let shots=0;
  for(const [size,layout,n] of [[1,0,18],[3,1,32],[5,2,34]]){
   a.ok(await p.evaluate(([size,layout])=>NewenArenaTeams.start({size,layout,player:"french_f",rival:"english_h",weapon:true}),[size,layout]));
   if(layout===1) await p.evaluate(()=>{for(let j=0;j<95;j++)NewenWorldTour.tick(1/60,false);});
   for(let i=0;i<n;i++){
    await p.evaluate(([size,i])=>{
     for(let j=0;j<6;j++)NewenWorldTour.tick(1/60,false);
     if(size===5&&i===9)NewenWorldTour.testPatio("altarLive");
     NewenWorldTour.testPatio("wide");
    },[size,i]);
    await p.screenshot({path:dir+'/tomas/'+String(shots++).padStart(3,'0')+'.jpg',type:'jpeg',quality:86});
   }
   if(layout===1){const mar=await p.evaluate(()=>NewenWorldTour.testRuinasMar({}));a.ok(mar.compilado&&mar.ritmo>0&&mar.peces.some(p=>p[3]));console.log(JSON.stringify({mar:{lineas:mar.compilado,segundos:mar.ritmo,peces:mar.peces.length,burbujas:mar.burbujas.length}}));}
   a.ok(await p.evaluate(()=>NewenArenaTeams.stop()));
  }
  a.deepEqual(errors,[]);console.log('tomas',shots);
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

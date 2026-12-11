const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),a=require("node:assert/strict");
const web=process.env.NEWEN_WEB,d=__dirname;
const srv=http.createServer((req,res)=>{
 const p=new URL(req.url,"http://127.0.0.1").pathname;
 if(p==="/"){res.setHeader("Content-Type","text/html; charset=utf-8");return fs.createReadStream(d+"/qa.html").pipe(res);}
 if(/^\/newen-media\/[a-f0-9]{64}\.(webp|mp3)$/.test(p)&&fs.existsSync(web+p)){res.setHeader("Content-Type",p.endsWith(".mp3")?"audio/mpeg":"image/webp");return fs.createReadStream(web+p).pipe(res);}
 res.writeHead(404).end();
});
(async()=>{
 await new Promise(ok=>srv.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+srv.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME,args:['--disable-dev-shm-usage','--no-sandbox']});
 try{
  const out={};
  for(const hero of ["m_f","spanish_h"]){
   for(const version of ["old","new"]){
    const p=await b.newPage({viewport:{width:870,height:460},reducedMotion:"reduce",hasTouch:true}),err=[];
    p.on("pageerror",e=>{console.error(e.message);err.push(e.message)});
    await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
    await p.goto(url+(version==="old"?"?arte-anterior":"?arte-nuevo"),{waitUntil:"domcontentloaded"});
    await p.waitForFunction(()=>!!window.NewenWorldTour?.testLectura,{},{timeout:45000});
    const get=(...args)=>p.evaluate(args=>NewenWorldTour.testLectura(...args),args);
    let started;for(let n=0;n<3;n++){try{started=await get("start",hero,false);break;}catch(e){console.log("retry",hero,version,e.message);await p.waitForTimeout(400);}}
    a.equal(started?.id,hero);
    for(const [arm,face,row] of [[false,1,0],[true,1,0],[true,-1,1],[true,-1,2],[true,1,2]]){
     const status=await get("draw",hero,arm,face,row);
     a.equal(status.id,hero);a.ok(status.png.startsWith("data:image/png;base64,"));
     const k=[hero,version,Number(arm),face,row].join("_");
     fs.writeFileSync(d+"/"+k+".png",Buffer.from(status.png.split(",")[1],"base64"));
     if(row===0&&arm&&face===1)await p.screenshot({path:d+"/"+hero+"_"+version+"_pantalla.jpg",type:"jpeg",quality:94});
     delete status.png;out[k]=status;
    }
    a.deepEqual(err,[]);
    await p.close();
   }
  }
  for(const k of Object.keys(out).filter(x=>x.includes("_old_")))a.deepEqual(out[k.replace("_old_","_new_")],out[k],k);
  fs.writeFileSync(d+"/pruebas.json",JSON.stringify(out,null,2));
  console.log(JSON.stringify({shots:Object.keys(out).length,art:Object.values(out).map(x=>x.art),errorCount:0,statsSame:true}));
 }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

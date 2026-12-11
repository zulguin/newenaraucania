const fs=require('node:fs'),http=require('node:http'),a=require('node:assert/strict'),path=require('node:path'),{chromium}=require("playwright");
const dir=__dirname,web=process.env.NEWEN_WEB,base=fs.readFileSync(web+"/index.html","utf8").replace("var da=false;window.NewenWorldTour=","var da=true;window.NewenWorldTour=");
function routes(view){
 const [x,z,rx,rz]=view.range;
 const valid=(u,v)=>Math.hypot((u-x)/(rx-.30),(v-z)/(rz-.30))<=1&&view.obstacles.every(([j,k,r])=>Math.hypot(j-u,k-v)>=r+.31);
 for(const [u,v] of [...view.spawns,...view.gates,view.mechanism.slice(1)])
  a.ok(valid(u,v),JSON.stringify({issue:'blocked start/gate',place:[u,v],view}));
 for(let i=0;i<view.obstacles.length;i++)for(let j=i+1;j<view.obstacles.length;j++){
  const [u,v,r]=view.obstacles[i],[p,q,s]=view.obstacles[j];
  a.ok(Math.hypot(u-p,v-q)>r+s+.30,JSON.stringify({issue:'obstacle overlap',i,j,view}));
 }
 const points=new Map, step=.25;
 for(let i=-Math.ceil(rx/step);i<=Math.ceil(rx/step);i++)for(let j=-Math.ceil(rz/step);j<=Math.ceil(rz/step);j++){
  if(valid(i*step+x,j*step+z))points.set(i+','+j,[i,j]);
 }
 const q=[points.values().next().value],seen=new Set;
 for(let n=0;n<q.length;n++){
  const [i,j]=q[n],k=i+','+j;if(seen.has(k))continue;seen.add(k);
  for(const [p,r] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const k=p+','+r;if(points.has(k)&&!seen.has(k))q.push([p,r]);}
 }
 a.ok(seen.size/points.size>.994,JSON.stringify({issue:'disconnected walk area',access:seen.size/points.size,view}));
 return seen.size/points.size;
}
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://127.0.0.1"),p=u.pathname;
  if(p==="/old"||p==="/new"){res.setHeader("Content-Type","text/html; charset=utf-8");return p==='/old'?res.end(base):fs.createReadStream(dir+"/qa.html").pipe(res);}
  if(/^\/newen-media\/[a-f0-9]{64}\.(webp|mp3)$/.test(p)&&fs.existsSync(web+p)){
   res.setHeader("Content-Type",p.endsWith(".webp")?"image/webp":"audio/mpeg");return fs.createReadStream(web+p).pipe(res);
  }
  res.writeHead(404).end();
 });
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));const url="http://127.0.0.1:"+server.address().port;
 const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  let drawsBefore=0; const list=[];
  for(const mode of ["new","old"]){
   const p=await b.newPage({viewport:{width:940,height:510},hasTouch:true,reducedMotion:"reduce"}),errors=[];
   p.on("pageerror",e=>{errors.push(e.message);console.error(e.stack);});p.on("console",e=>{if(/shader error/i.test(e.text()))errors.push(e.text())});
   await p.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
   await p.goto(url+"/"+mode,{waitUntil:"domcontentloaded"});
   await p.waitForFunction(()=>!!window.NewenArenaTeams,{},{timeout:65000});
   let opened=false;for(let j=0;j<4&&!opened;j++){try{opened=await p.evaluate(()=>NewenWorldTour.open("europe"));}catch(err){console.warn("open retry",j,err.message);await p.waitForTimeout(700);}}a.ok(opened);
   const store=()=>p.evaluate(()=>Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]));
   const saves=await store();
   const tick=()=>p.evaluate(()=>{for(let i=0;i<5;i++)NewenWorldTour.tick(1/60,i===4);});
   const lab=op=>p.evaluate(op=>NewenWorldTour.testPatio(op),op);
   for(const [size,layout] of (mode==="old"?[[1,1]]:[...[1,3,5].flatMap(size=>[0,1,2].map(layout=>[size,layout]))])){
    let started=false;
    for(let tries=0;!started&&tries<3;tries++){
     started=await p.evaluate(([size,layout])=>NewenArenaTeams.start({size,layout,player:"french_f",rival:"english_h",weapon:true,rivalWeapon:true}),[size,layout]);
     if(!started){console.warn("retry",size,layout,await p.evaluate(()=>document.querySelector('#message')?.textContent));await p.waitForTimeout(500);}
    }
    a.ok(started);
    await tick();
    if(mode==="old"){await p.screenshot({path:dir+"/old-11.jpg",type:"jpeg",quality:92});drawsBefore=await p.evaluate(()=>NewenWorldTour.state().visible);continue;}
    if(size===1&&layout===1)await p.screenshot({path:dir+"/new-11.jpg",type:"jpeg",quality:92});
    const v=await lab("wide"),route=routes(v);
    a.ok(v.clock>110&&v.clock<=120);a.ok(v.posts.length>=2&&v.triangles<6400);
    a.deepEqual(await lab("cover"),{touch:true,walk:true,visible:true});
    if(size===1&&layout===1){
     a.equal(v.posts.length,4);a.equal(v.gates.length,4);
     a.deepEqual(await lab("block"),{fire:false,from:100,to:100});
     a.deepEqual(await lab("flank"),{fire:true,from:100,to:90});
     await lab("fixture"); await lab("wide");
     await p.screenshot({path:dir+"/cerca-11.jpg",type:"jpeg",quality:94});
     const m=await lab("campana");a.ok(m.yes&&m.after<m.before&&m.own===100,JSON.stringify(m));
     const g=await lab("gate");a.ok(g.yes&&g.distance<.1&&g.end,JSON.stringify(g));
     a.deepEqual(await lab("timeout"),{reason:"time",outcome:"win"});
    }else if(size===5&&layout===2){a.ok(v.rayo>=6);const bolt=await lab("bolt");a.deepEqual(bolt.hp,[89,89]);a.ok(bolt.hits>=2);await lab("wide");}
    if(!(size===1&&layout===1)){await p.screenshot({path:dir+"/new-"+size+layout+".jpg",type:"jpeg",quality:89});}
    list.push({size,layout,name:v.name,arena:v.zone,blocked:v.count,decor:v.scenarioBits,posts:v.posts.length,triangles:v.triangles,rayo:v.rayo,route:Number(route.toFixed(4)),draws:v.draws});console.log(JSON.stringify(list.at(-1)));
    a.ok(await p.evaluate(()=>NewenArenaTeams.stop()));
   }
   a.deepEqual(errors,[]);
   if(mode==="new"){const end=await store(),get=(x,k)=>x.find(([key])=>key===k)?.[1];for(const [k] of saves)if(/inventory|wallet|reward|campaign/.test(k))a.equal(get(saves,k),get(end,k),k);}
   await p.close();
  }
  console.log(JSON.stringify({drawsBefore,arenas:list.length,noJsErrors:true}));
  fs.writeFileSync(dir+"/pruebas.json",JSON.stringify(list,null,2));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

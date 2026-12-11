const { chromium } = require("playwright");
const fs=require("node:fs"), assert=require("node:assert/strict"),path=require("node:path");
(async()=>{
const http=require('node:http').createServer((req,res)=>{if(!new URL(req.url,"http://local").pathname.match(/^\/$/))return res.writeHead(404).end();
res.setHeader('Content-Type','text/html; charset=utf-8');
fs.createReadStream(process.env.AJUSTE_HTML||"/tmp/newen-espaldas-ajuste-qa.html").pipe(res);});
await new Promise(ok=>http.listen(0,'127.0.0.1',ok));
const url="http://127.0.0.1:"+http.address().port+"/";
const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME||path.resolve("../chromium-npm/chromium"),args:["--disable-dev-shm-usage","--no-sandbox"]});
try{
 const p=await b.newPage({viewport:{width:844,height:390}}),errs=[];
 p.on('pageerror',e=>{errs.push(e.message);console.log("pageerror",e.message);});
 await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 await p.goto(url+'?test',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.NewenWorldTour?.testEspaldaAjustada,{},{timeout:55000});
 const defs=[['m_h','originario_h'],['m_f','originario_f'],['spanish_h','colono_h'],['spanish_f','colono_f']];
 const gear=['phantom-pvp','phantom-wings','phantom-royal'];
 const out=[];fs.mkdirSync('capturas',{recursive:true});
 for(const [hero,key] of defs){
  for(const id of gear){
   for(const angle of ['left','front','right']){
    // Also exercise the armored walk silhouette for each model.
    for(const armor of angle==='right'?[false,true]:[false]){
     const result=await p.evaluate(arg=>NewenWorldTour.testEspaldaAjustada(arg),{hero,id,angle,armor,frame:armor?3:0});
     assert.ok(result?.fit,JSON.stringify({hero,id,angle,armor,result:!!result}));
     const f=result.fit;assert.equal(f.key,key);assert.equal(f.id,id);assert.equal(f.angle,angle);assert.equal(f.hero,hero);
     assert.equal(f.withArmor,armor);assert.ok(f.x>76&&f.x<180&&f.y>72&&f.y<151&&f.sx>.75&&f.sx<1.3);
     assert.ok(result.unchanged);
     out.push(f);
     if((id==="phantom-royal"&&angle==="right"||id==="phantom-pvp"&&angle==="right"||id==="phantom-wings"&&angle==="front")&&!armor)
       {const photo=await p.evaluate(arg=>NewenWorldTour.testEspaldaAjustada(arg),{hero,id,angle,armor,showWeapon:false});fs.writeFileSync('capturas/'+key+'-'+id+'.png',Buffer.from(photo.image.split(',')[1],'base64'));}
    }
   }
  }
 }
  console.log(JSON.stringify({renders:out.length,rigProfiles:[...new Set(out.map(x=>x.key))],anchored:true,equipmentUnchanged:true,pageErrors:errs}));
  assert.deepEqual(errs,[]);fs.writeFileSync('ajuste-medidas.json',JSON.stringify(out,null,2));
}finally{await b.close();http.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

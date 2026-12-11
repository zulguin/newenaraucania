const fs=require('fs'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto'),{chromium}=require('playwright');
const d=__dirname,web=process.env.NEWEN_WEB;
const old='/tmp/newen-vestidos/candidato.html', current=d+'/candidato.html';
const prep=s=>s.replace('{row=0,col=0,face=1,t=0,palette=0}={}){\n  const fit=recipe(id,model,rank,palette);','{row=0,col=0,face=1,t=0,palette=0,base=false}={}){\n  const fit=recipe(id,model,rank,palette);').replace('slots,equipment:true,rank:fit.g,skin:false,polished:"new",bioLook:opts','slots:base?{armor:false,weapon:false,back:false}:slots,equipment:!base,rank:fit.g,skin:false,polished:"new",bioLook:base?null:opts');
const srv=http.createServer((q,r)=>{const p=new URL(q.url,'http://x').pathname;if(p==='/old'||p==='/new'){r.setHeader('Content-Type','text/html; charset=utf-8');return r.end(prep(fs.readFileSync(p==='/old'?old:current,'utf8')));}
if(/^\/newen-media\/[a-f0-9]{64}\.(webp|mp3)$/.test(p)&&fs.existsSync(web+p)){r.setHeader('Content-Type',p.endsWith('mp3')?'audio/mpeg':'image/webp');r.setHeader('Cache-Control','public,max-age=600');return fs.createReadStream(web+p).pipe(r);}r.writeHead(404).end();});
const heroes=['spanish_f','english_f','french_f','dutch_f','italian_f'];
const slugs=['marea-2','cielo-2','bosque-2','aljibe-2','osario-2'];
(async()=>{await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const u='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.NEWEN_CHROME,ignoreDefaultArgs:['--disable-dev-shm-usage'],args:['--no-sandbox','--disable-gpu-shader-disk-cache']});
try{const p=await b.newPage({viewport:{width:940,height:540},reducedMotion:'reduce'}),errors=[], metrics={};p.on('pageerror',e=>errors.push(e.message));await p.route(x=>x.protocol.startsWith('http')&&!x.href.startsWith(u),r=>r.abort());
for(const ver of process.argv.includes('old')?['old']:['old','new']){
 await p.goto(u+'/'+ver+'?probador-sets',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.NewenWardrobe?.render);
 metrics[ver]=[];
 for(const [idx,id] of [...heroes,'spanish_h'].entries()){
  const results=await p.evaluate(async({id,model,idx,ver})=>{
   if(!NewenWardrobe.recipe(id,model,4))model='marea-2';
   const out=[];
   for(const [label,row,col,base,face] of [['base',0,0,true,1],['guerra',0,0,false,1],['paso',1,3,false,1],['ataque',2,3,false,-1]]){
    const canvas=document.createElement('canvas');canvas.width=352;canvas.height=350;
    if(!await NewenWardrobe.render(canvas,id,model,4,{row,col,base,face,t:.3}))throw Error(id+'/'+label);
    out.push([label,canvas.toDataURL()]);
   }return {model,out,stats:NewenWardrobe.recipe(id,model,4).bonus};
  },{id,model:slugs[idx]||'marea-2',idx,ver});
  for(const [label,data] of results.out){const bytes=Buffer.from(data.split(',')[1],'base64');results[label]=crypto.createHash('sha256').update(bytes).digest('hex');if(idx<5&&(ver==='new'||label==='base'))fs.writeFileSync(d+'/'+ver+'-'+id+'-'+label+'.png',bytes);}
  delete results.out;metrics[ver].push(results);
 }
}
if(metrics.new){for(let k=0;k<5;k++)for (const mode of ['base','guerra','paso','ataque'])assert.notEqual(metrics.old[k][mode],metrics.new[k][mode]);assert.deepEqual(metrics.old[5],metrics.new[5]);}
assert.deepEqual(errors,[]);console.log(JSON.stringify(metrics,null,2));
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1});

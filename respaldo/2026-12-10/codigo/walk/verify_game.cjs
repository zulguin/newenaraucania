const fs=require('fs'),http=require('http'),cp=require('child_process'),A=require('assert/strict'),{chromium}=require('/tmp/newen-playwright'),{once}=require('events');
const exact='/tmp/newen-pvp-exact/index.html';
const extras=['../paridad-preview.zst','walk-private.zst'];
const server=http.createServer((q,r)=>{
 const n=Number(q.url.match(/^\/([01])\?/s)?.[1]);if(!Number.isInteger(n)){r.writeHead(404).end();return;}
 r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 cp.spawn('zstd',['-q','-d','--long=27','--patch-from='+exact,require('path').resolve(__dirname,extras[n]),'-c']).stdout.pipe(r);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'chromium-npm/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const rows=[];
 try{
  for(let k of [0,1]){
   const ctx=await b.newContext({viewport:{width:960,height:540}}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('http://127.0.0.1:'+server.address().port+'/'+k+'?test=1',{waitUntil:'domcontentloaded',timeout:90000});
   await p.waitForFunction(()=>window.NewenWorldTour?.state()?.appearance.loaded,{},{timeout:90000});
   const start=await p.evaluate(async()=>{
    const w=NewenWorldTour,s=document.querySelector('#heroChoice');
    s.value='m_h';await s.onchange();
    if(!w.testPlace('praderas'))throw Error('missing praderas');
    const st=w.state();w.goto(st.x+7,st.z);return {x:st.x,z:st.z};
   });
   const f=cp.spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-vf','scale=680:-2','-c:v','libx264','-threads','2','-preset','veryfast','-crf','25','-pix_fmt','yuv420p',__dirname+'/walk-'+k+'.mp4'],{stdio:['pipe','ignore','inherit']});
   const ex=once(f,'exit'),trace=[];
   for(let i=0;i<69;i++){
    const s=await p.evaluate(({i,start})=>{
      const w=NewenWorldTour;
      if(i===36)w.goto(start.x-7,start.z);
      for(let j=0;j<3;j++)w.tick(1/72,j===2);
      const s=w.state();return [s.x,s.z,s.motion.gait,s.motion.mode,s.motion.side,s.motion.bob];
    },{i,start});trace.push(s);
    const screen=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:85,fromSurface:true,clip:{x:200,y:132,width:560,height:315,scale:1}});
    if(!f.stdin.write(Buffer.from(screen.data,'base64')))await once(f.stdin,'drain');
   }
   f.stdin.end();A.equal((await ex)[0],0);
   A.deepEqual(errors,[]);A.ok(trace.some(s=>s[3]==='caminata'));A.ok(trace.some(s=>s[4]===-1)&&trace.some(s=>s[4]===1));
   rows.push(trace);await ctx.close();
  }
  A.deepEqual(rows[0].map(s=>s.slice(0,2)),rows[1].map(s=>s.slice(0,2)),'the patch must not alter path or speed');
  A.notDeepEqual(rows[0].map(s=>s[2]),rows[1].map(s=>s[2]));
  console.log('PASS: identical paths frame-by-frame, left/right direction, gait changed, no page errors');
  fs.writeFileSync(__dirname+'/verification.json',JSON.stringify({rows},null,2));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

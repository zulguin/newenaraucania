const fs=require('fs'),cp=require('child_process'),http=require('http'),A=require('node:assert/strict');
const {chromium}=require('/tmp/newen-playwright');
const root=process.cwd();
const build=()=>cp.execFileSync('python',[__dirname+'/build-in-memory.py'],{maxBuffer:120*1024*1024,timeout:90000});
(async()=>{
 const bytes=build();
 const srv=http.createServer((req,res)=>req.url.startsWith('/play')?res.writeHead(200,{'Content-Type':'text/html'}).end(bytes):res.writeHead(404).end());
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+srv.address().port+'/play?test=1';
 const browser=await chromium.launch({executablePath:root+'/chromium-npm/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 async function tab(){const c=await browser.newContext({viewport:{width:860,height:530}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|No se pudo cargar|no coincide|No se encontró el sprite/i.test(m.text()))errors.push(m.text());});await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.NewenArenaTeams&&window.NewenWorldTour?.state()?.appearance.loaded,{},{timeout:90000});return p;}
 try{
 const host=await tab();
 const rows=await host.evaluate(async()=>{
  const g=NewenArenaTeams,d=NewenLocalDuel,w=NewenWorldTour,r=[];
  for(const size of [1,3,5])for(const layout of [0,1,2]){
   if(!await g.start({size,layout,player:'m_h',rival:'spanish_f',roundId:'qa-'+size+'-'+layout}))throw Error('start '+size+'/'+layout);
   const first=g.snapshot();
   for(let i=0;i<620;i++){
    const s=g.snapshot(),me=s.actors[0],target=s.actors.find(a=>a.team==='b'&&a.hp>0);
    if(!target||s.outcome)break;
    const curr=d.state();const loc=w.state();
    if(i%24===0&&me.hp>0)w.goto(loc.x+target.x-me.x,loc.z+target.z-me.z);
    if(i%9===0&&me.hp>0)w.strike(Math.floor(i/9)%3);
    w.tick(.025,false);
   }
   w.tick(.016,true);
   const done=g.snapshot();r.push({size,layout,title:d.state().title,count:done.actors.length,colors:done.actors.map(a=>a.team),bots:done.actors.filter(a=>!a.remote).length,
    first: first.actors.map(q=>q.hp),units:done.actors.map(a=>[a.id,a.hp]),allyEvents:done.events.filter(e=>e.side==='ally').length,log:done.events.length,outcome:done.outcome});
   if(!await g.stop())throw Error('stop '+size+'/'+layout);
  }
  return r;
 });
 console.log(JSON.stringify(rows));
 A.equal(new Set(rows.map(x=>x.title)).size,9);for(const q of rows){A.equal(q.count,q.size*2);A.equal(q.bots,q.size*2-1);A.ok(q.log>0,'no fight');A.ok(q.units.some(u=>u[1]<100),'nobody hurt');}
 const first=await host.evaluate(async()=>{const g=NewenArenaTeams;if(!await g.start({size:3,layout:2,player:'m_h',roundId:'qa-peer',remoteSeats:{b0:'c_h'}}))throw Error('host');return g.snapshot();});
 const changed=await host.evaluate(()=>{
  const g=NewenArenaTeams,w=NewenWorldTour;
  if(g.command('a0',{dx:1,dz:0}))throw Error('can drive host');
  if(!g.command('b0',{dx:-1,dz:0,seq:0}))throw Error('can’t drive guest');
  if(g.command('b0',{dx:1,dz:0,seq:0}))throw Error('optional sequence accepted replay');
  for(let i=0;i<20;i++)w.tick(.02,false);
  return g.snapshot();
 });
 A.ok(changed.actors.find(a=>a.id==='b0').x<first.actors.find(a=>a.id==='b0').x-1);
 const dropped=await host.evaluate(()=>{const g=NewenArenaTeams;return g.release('b0')&&!g.snapshot().actors.find(a=>a.id==='b0').remote;});A.equal(dropped,true);
 await host.context().close();
 const guest=await tab();
 const accepted=await guest.evaluate(async initial=>{window.sent=[];const g=NewenArenaTeams;return await g.start({guestSeat:'b0',snapshot:initial,onGuestCommand:msg=>window.sent.push(msg)});},first);
 A.equal(accepted,true);
 const req=await guest.evaluate(()=>{
  for(let i=0;i<12;i++)NewenWorldTour.tick(.024,false);
  NewenWorldTour.strike(2);
  return {sent:window.sent,time:NewenLocalDuel.state().at,client:NewenArenaTeams.snapshot(),live:NewenArenaTeams.active()};
 });
 A.ok(req.sent.some(x=>x.slot===2));A.equal(req.time,first.at,'guest simulated time');A.equal(req.client,null);A.equal(req.live.localSeat,'b0');
 const sync=await guest.evaluate(s=>{const g=NewenArenaTeams;const bad=g.applySnapshot({...s,roundId:'wrong'});const good=g.applySnapshot(s);return {good,bad,at:NewenLocalDuel.state().at};},changed);
 A.equal(sync.bad,false);A.equal(sync.good,true);A.equal(sync.at,changed.at);
 await guest.evaluate(()=>NewenArenaTeams.stop()); await guest.context().close();
 A.deepEqual(errors,[]);console.log('9 arena layouts appear, damage passed; host+guest replica synced; remote disconnect converted to bot');
 fs.writeFileSync(__dirname+'/check-results.json',JSON.stringify({rows,sync,dropped},null,2));
 }finally{await browser.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

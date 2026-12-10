const fs=require('fs'),http=require('http'),{chromium}=require('/tmp/newen-playwright'),A=require('assert/strict');
const file='.newen-parity/online';
const ms=(n)=>new Promise(r=>setTimeout(r,n));
const server=http.createServer((q,r)=>{
 if(q.url==='/room.js')return r.writeHead(200,{'content-type':'text/javascript'}).end(fs.readFileSync(file+'/room.js'));
 if(q.url==='/peer.js')return r.writeHead(200,{'content-type':'text/javascript'}).end(fs.readFileSync(file+'/peer-npm.js'));
 r.writeHead(200,{'content-type':'text/html'}).end('<meta charset=utf-8><title>Prueba temporal de sala Newen</title><script src="/peer.js"></script>');
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'./chromium-npm/chromium',args:['--no-sandbox']});
 const probe={};
 try{
  const peers=await Promise.all([b.newPage(),b.newPage()]);
  for(const [i,p] of peers.entries()){
   await p.goto('http://127.0.0.1:'+server.address().port+'/');
   await p.evaluate(async i=>{
    const {createRoom}=await import('/room.js');let game=null;
    window.result={frames:0,controls:0,release:0};
    const api={start(o){game=o;window.result.seat=o.guestSeat||'host';return true;},stop(){game=null;},active:()=>!!game,
     snapshot(){return game&&i===0?{size:game.size,roundId:game.roundId,at:1,actors:[]}:null;},
     applySnapshot(){result.frames++;return true;},release(){result.release++;},command(){result.controls++;}};
    const factory=id=>{const p=id?new Peer(id,{secure:true}):new Peer({secure:true});
     p.on('error',e=>window.result.error=e.type||e.message);p.on('open',()=>window.result.signaled=true);return p;};
    window.r=createRoom({peerFactory:factory,arena:api,heroes:['m_h','c_h'],autoMs:26000,timeoutMs:16000,update(x){window.result.status=x.note;}});
   },i);
  }
  await peers[0].evaluate(()=>r.host({size:3,layout:2}));
  await peers[0].waitForFunction(()=>window.r?.state?.state==='lobby',{},{timeout:18000});
  const code=await peers[0].evaluate(()=>r.state.code);
  await peers[1].evaluate(c=>r.join(c,'c_h'),code);
  await peers[1].waitForFunction(()=>window.r?.state?.state==='lobby',{},{timeout:18000});
  A.equal(await peers[0].evaluate(()=>r.start()),true);
  await peers[1].waitForFunction(()=>result.frames>2,{},{timeout:18000});
  probe.result='passed';
 }catch(e){probe.result='not_verified';probe.error=e.message;}
 finally{
  probe.pages=[];
  for(const p of b.contexts().flatMap(c=>c.pages())){
   probe.pages.push(await p.evaluate(()=>({result:window.result,state:window.r?.state?.state})).catch(()=>null));
   await p.evaluate(()=>window.r?.leave()).catch(()=>{});
  }
  fs.writeFileSync(file+'/peer-result.json',JSON.stringify(probe,null,2));console.log(probe);
  await b.close();server.close();
 }
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

const {chromium}=require('/tmp/newen-playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process');
const assets=path.resolve(__dirname);
const html=cp.execFileSync('python',['-c',`import sys
from pathlib import Path
sys.path.insert(0,sys.argv[1]);import patch
raw=patch.apply_html(Path('/tmp/newen-pvp-exact/index.html').read_bytes())
js=(Path(sys.argv[1])/'board.js').read_bytes()
sys.stdout.buffer.write(raw.replace(b'</body>',b'<script>'+js+b'</script></body>'))
`,assets],{maxBuffer:115e6});
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Length':html.length,'Content-Type':'text/html'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:path.resolve('chromium-npm/chromium'),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:854,height:480},isMobile:true,hasTouch:true});let posts=0,gets=0,auth=false,offline=false;const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-12-10T08:59:00.000Z')}); // 05:59 Santiago: previous jornada.
 await p.route('https://identitytoolkit.googleapis.com/**',r=>{
  assert.equal(r.request().method(),'POST');assert.equal(r.request().postDataJSON().returnSecureToken,true);
  posts++;auth=true;return r.fulfill({json:{idToken:'fixture',refreshToken:'fixtureRefresh',expiresIn:3600}});
 });
 await p.route('https://newenranking-default-rtdb.firebaseio.com/**',r=>{
  gets++;assert.equal(r.request().method(),'GET');
  if(offline)return r.abort();
  if(!auth)return r.fulfill({status:401,json:{error:'Auth required'}});
  assert.equal(new URL(r.request().url()).searchParams.get('auth'),'fixture');
  return r.fulfill({json:{a:{n:'<img> Cerro',s:100,w:2,l:3,day:'2026-12-09'},b:{n:'Agua',s:250,w:4,l:5,day:'2026-12-09'},c:{n:'Otro día',s:900,day:'2026-12-10'}}});
 });
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded',timeout:90000});
 const rank=p.locator('#newenDailyBoard');
 await p.locator('#newenDailyEntry').click({timeout:90000});
 await p.locator('#newenDailyConnect').waitFor();
 assert.equal(posts,0);
 await p.locator('#newenDailyConnect').click();
 await rank.getByText('Servidor de Newen · jornada 2026-12-09').waitFor();
 assert.deepEqual(await rank.locator('li b').allTextContents(),['Agua','<img> Cerro']);
 assert.equal(await rank.locator('img').count(),0);
 assert.equal(posts,1);
 assert.equal(gets,2);
 await p.keyboard.press('Escape');await rank.waitFor({state:'hidden'});
 offline=true;
 await p.locator('#newenDailyEntry').click();await rank.getByText('Sin conexión al servidor · última consulta de hoy').waitFor();
 assert.deepEqual(await rank.locator('li b').allTextContents(),['Agua','<img> Cerro']);
 assert.equal(posts,1);
 assert.deepEqual(errors,[]);
 console.log('OK inicio móvil, corte horario, ranking autenticado, solo GET, texto seguro y caché sin conexión.');
 } finally {await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

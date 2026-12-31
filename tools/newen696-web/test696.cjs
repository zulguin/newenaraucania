const {chromium}=require('playwright');
const fs=require('fs'), path=require('path'), assert=require('assert/strict');
const base='http://127.0.0.1:8796';
const prefix='newenaraucania.survival3d.browser-save.v1.';
const evidence=path.resolve(process.argv[2]);
const cache=path.resolve(process.argv[3]);
fs.mkdirSync(evidence,{recursive:true});
const fixtureRoot=path.resolve(process.argv[4]);

async function boot(ctx,version,key,label){
  const page=await ctx.newPage(); const errors=[],logs=[];
  page.setDefaultTimeout(65000);
  page.on('console',m=>{const s=m.text();logs.push(s);if(s.includes('NEWEN696_'))console.log(label,s)});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://raw.githubusercontent.com/**',async route=>{
    const u=new URL(route.request().url());const name=path.basename(u.pathname);
    const file=path.join(cache,name);
    if(/^(part-\d{2}\.pck\.gz|literals693\.bin\.gz\.part\d{2})$/.test(name)&&fs.existsSync(file)){
      return route.fulfill({status:200,path:file,headers:{'access-control-allow-origin':'*','content-type':'application/octet-stream','cache-control':'public,max-age=31536000,immutable'}});
    }
    return route.continue();
  });
  const dir=version===420?'prueba-3d':('prueba'+version);
  const url=base+'/'+dir+'/jugar/index.html?actualizar='+version;
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
    const start=page.locator('#newen-release-start');
    if(await start.isVisible().catch(()=>false))await start.click();
    await page.waitForFunction(()=>!document.getElementById('status'),null,{timeout:240000,polling:1000});
    if(version===696){
      assert(logs.some(x=>x.includes('NEWEN696_PCK_VERIFIED 1249c1a7863026f64adef8787fa6f83f763f443a57683fab2fe6aa8e2813e918')));
      assert(logs.some(x=>x.includes('NEWEN696_ENGINE_STARTED')));
      assert.equal(await page.locator('html').getAttribute('data-newen-web-build'),'696');
    }
    assert.equal(await page.evaluate(()=>location.origin),base);
    await page.waitForTimeout(11000);
    await page.screenshot({path:path.join(evidence,label+'-menu.png')});
    const old=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    assert(old&&old.nick,'Actual saved slot not readable');
    const rev=old._newen_web_revision;
    await page.locator('canvas').focus();
    await page.keyboard.press('Enter');
    let saved;
    try {
      await page.waitForFunction(([k,r])=>{try{return JSON.parse(localStorage.getItem(k))._newen_web_revision>r}catch{return false}},[key,rev],{timeout:45000,polling:1000});
      saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    } catch(e) {
      // Some older title layouts require explicit age confirmation or a
      // Continue-button click. Use the real canvas controls, not engine hooks.
      await page.screenshot({path:path.join(evidence,label+'-retry.png')});
      await page.mouse.click(720,485);await page.waitForTimeout(1500);
      await page.locator('canvas').focus();await page.keyboard.press('Enter');
      try {
        await page.waitForFunction(([k,r])=>{try{return JSON.parse(localStorage.getItem(k))._newen_web_revision>r}catch{return false}},[key,rev],{timeout:20000,polling:1000});
      }catch(_){
        await page.mouse.click(version===696?130:975,version===696?344:560);
        await page.waitForFunction(([k,r])=>{try{return JSON.parse(localStorage.getItem(k))._newen_web_revision>r}catch{return false}},[key,rev],{timeout:35000,polling:1000});
      }
      saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    }
    assert(saved._newen_web_revision>rev,'No gameplay save revision');
    await page.waitForTimeout(3000);
    await page.screenshot({path:path.join(evidence,label+'-play.png')});
    assert.equal(saved.nick,old.nick);
    fs.writeFileSync(path.join(evidence,label+'-receipt.json'),JSON.stringify(saved,null,2));
    if(version===696)assert(!errors.length,errors.join('\n'));
    console.log('WEB696_REAL_GAME_SAVE',label,rev,'->',saved._newen_web_revision,'fields',Object.keys(saved).length);
    return saved;
  }catch(e){
    await page.screenshot({path:path.join(evidence,label+'-failure.png')}).catch(()=>{});
    throw e;
  }finally{
    fs.writeFileSync(path.join(evidence,label+'-browser.log'),logs.concat(errors).join('\n'));
    await page.close();
  }
}
function preserve(old,newer,tag){
  // Receipt timestamps and live checkpoint change on Continue; all other
  // persistent values must stay identical or only gain dictionary defaults.
  function subset(a,b,key){
    if(a&&typeof a==='object'&&!Array.isArray(a)){
      assert(b&&typeof b==='object',key);
      for(const k of Object.keys(a))subset(a[k],b[k],key+'.'+k);
    }else assert.deepEqual(b,a,key);
  }
  const critical=['nick','hero','xp','coins','gear','skin','weapon','forge','mount','tree','fish','herbs','tonics','relics','seals','paths','equipment_ledger','bag541'];
  for(const k of critical)if(k in old)subset(old[k],newer[k],tag+'.'+k);
  // Detect all unexpected differences, not just critical fields.
  let additive=0;
  for(const k in old){
    if(k==='_newen_web_revision'||k==='_newen_web_prior'||k==='checkpoint')continue;
    if(k==='visited'){for(const p of old[k])assert(newer[k].includes(p),tag+'.visited');continue;}
    subset(old[k],newer[k],tag+'.'+k);additive++;
  }
  assert.equal(newer.checkpoint.map,old.checkpoint.map,tag+'.map');
  assert.equal(newer.checkpoint.point,old.checkpoint.point,tag+'.point');
  console.log('WEB696_SAME_ORIGIN_MIGRATION_PASS',tag,additive,'persistent fields, checkpoint map/point, prior equipment preserved');
}

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--no-sandbox']});
 try{
  for(const [oldVersion,hero,fixtureFile] of [[693,'f0.h00','fixture654.json'],[420,'f1.h13','fixture393.json']]){
    const ctx=await browser.newContext({viewport:{width:1152,height:648},deviceScaleFactor:1});
    try{
      const key=prefix+hero,fixture=JSON.parse(fs.readFileSync(path.join(fixtureRoot,fixtureFile),'utf8'));
      fixture._newen_web_revision=Date.now()-60000;fixture._newen_web_prior='';
      await ctx.addInitScript(({key,fixture,prefix})=>{
        if(location.origin==='http://127.0.0.1:8796'&&!localStorage.getItem(key)){
          localStorage.setItem(key,JSON.stringify(fixture));
          localStorage.setItem(prefix+'presentation',JSON.stringify({lang:0,age:1}));
        }
      },{key,fixture,prefix});
      // A real preceding version must first read and renew the synthetic
      // fixture, showing it was an actual old-version save rather than a
      // fixture that was only written by JavaScript.
      const old=await boot(ctx,oldVersion,key,oldVersion+'-prior');
      const updated=await boot(ctx,696,key,oldVersion+'-to696');
      preserve(old,updated,oldVersion+'->696');
      const reopened=await boot(ctx,696,key,oldVersion+'-696-reopen');
      preserve(updated,reopened,oldVersion+'->696 reopen');
    }finally{await ctx.close();}
  }
  console.log('WEB696_BROWSER_QA_ALL_PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});

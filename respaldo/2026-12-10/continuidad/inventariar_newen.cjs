'use strict';
// Read-only preservation inventory from the Newen 2.5D catalogue. The shim stays in memory.
const http=require('node:http'), fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const assert=require('node:assert/strict'), {createHash}=require('node:crypto'),{spawn}=require('node:child_process'),{once}=require('node:events');
const [input,chrome]=process.argv.slice(2);
if(!input||!chrome)throw Error('Uso: node inventariar_newen.cjs HTML CHROMIUM');
const sha=x=>createHash('sha256').update(x).digest('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,reason){for(let i=0;i<150;i++){try{const v=await f();if(v)return v;}catch{}await sleep(200);}throw Error(reason);}
async function start(){
 const source=fs.readFileSync(input);
 const needle='};var xi="arena-practica-local"';
 const str=source.toString('utf8');
 assert.equal(str.split(needle).length,2,'Cambió el ancla de la candidata 2.5D; revisar el inventario');
 const bagNeedle='bagSnapshot:c,equipBag:Q';
 assert.equal(str.split(bagNeedle).length,2,'Cambió la mochila; revisar extracción');
 const shim=`};
 window.__newenCatalogueAudit=()=>{
  const reward=(x)=>({id:x.id,name:x.name??x.id,kind:x.kind??x.slot??"recompensa"});
  const events=[
   ...(typeof topoZones==="undefined"?[]:topoZones.map((_,i)=>{const m=topoSpec("subsoil-"+i,"jefe");
    return {id:"subsuelo:"+m.key,kind:"jefe de cámara",rewards:[
     ...Object.values(BIOBIO_GEAR).filter(x=>x.topo&&x.id.startsWith(m.key+"-")).map(reward),
     {id:m.key+"-reliquia",name:"Reliquia de "+m.label,kind:"material"}
    ]};
   })),
   ...(typeof cerbStages!=="undefined"?cerbStages.map(x=>({id:x.event,kind:"jefe oculto",rewards:x.prizes.map(reward)})):[]),
   ...Object.entries(hw).map(([id,x])=>({id:"encuentro:"+id,kind:x.mode,rewards:(x.loot??[]).map(reward)})),
   ...Object.entries(im).map(([id,x])=>({id:"evento:"+id,kind:x.mode,rewards:(x.loot??[]).map(reward)})),
   ...yn.map(x=>({id:"santuario:"+x.chain,kind:"santuario",rewards:x.loot?[{id:"sello:"+x.loot,name:x.loot,kind:"sello"}]:[]})),
   ...Object.values(Ni).map(x=>({id:"mar:"+x.id,kind:"marino",rewards:[
    {id:x.mountId,name:x.mount,kind:"montura"},
    ...(x.petId?[{id:x.petId,name:"Espíritu del Elemental del Mar",kind:"mascota"}]:[])
   ]})),
   ...Object.entries(Xp).map(([id,name])=>({id:"duelo:"+id,kind:"duelo europeo",rewards:[{id,name,kind:"mascota"}]})),
   {id:"mazmorra:piratas",kind:"mazmorra",rewards:Object.values(De).map(reward)},
   {id:"mazmorra:castillo",kind:"mazmorra",rewards:[{id:"n267RoyalHorse",name:"Corcel de la Corona",kind:"montura"},
     ...Object.values(BIOBIO_GEAR).filter(x=>x.castle).map(reward)]},
   {id:"incursion:biobio",kind:"incursión",rewards:[
     {id:"biobio-puma",name:"Puma del Vado",kind:"montura"},{id:"biobio-corcel",name:"Corcel de la Ribera",kind:"montura"},
     ...Object.values(BIOBIO_GEAR).filter(x=>!x.castle&&!x.cerbero&&!x.topo).map(reward)]}
  ];
  return {
  catalogueCoverage:{fixedFixtureSeed:424242,standardStore:true,lakeRewards:"extraídos del constructor de botín literal",historicalParity:false},
  events, skins:Wc.filter(x=>!["base","none","off","default","gear"].includes(x.id)).map(x=>({id:x.k+"/"+x.id,name:x.name,slot:x.k,reward:x.lock??null})),
  bags:dA.catalogueBagSpec(), portals:Object.entries(vI).flatMap(([map,portals])=>Object.entries(portals).map(([id,target])=>({map,id,target}))),
  gameMarker:document.querySelector('meta[name=newen-build]')?.content,
  maps:[...Gi].map(([id,m])=>({
   id,title:m.title??m.label??id,kind:m.mode??null,
   anchors:(m.nodes??[]).map(n=>({id:n.id,label:n.label??n.id,kind:n.kind??null,boss:!!n.boss})),
   missions:(m.chains??[]).map(c=>({id:c.id,label:c.label??c.id,steps:(c.steps??[]).length})),
   routes:(m.edges??[]).map(e=>({from:e.a??e.from,to:e.b??e.to})).filter(e=>e.from&&e.to)
  })),
  classes:Sa().map(([id,name])=>({id,name})),
  mounts:window.NewenWorldTour.mountRoster().map(([id,name,category])=>({id,name,category})),
  mythHomes:Object.entries(Cs).map(([zone,row])=>({zone,boss:row.boss})).filter(x=>x.boss)
 };};var xi="arena-practica-local"`;
 const expandedBag='catalogueBagSpec:()=>({slots:E.length,baseCapacity:M()-E.reduce((w,K)=>w+g(K),0),tiers:Object.entries(o).map(([id,[name,slots]])=>({id,name,slots}))}),'+bagNeedle;
 const seedNeedle='var dA=om($i),ws=';
 assert.equal(str.split(seedNeedle).length,2,'Cambió el punto de semilla de mapas');
 const audit=str.replace(seedNeedle,'var dA=om($i,{random:()=>.424242}),ws=').replace(bagNeedle,expandedBag).replace(needle,shim);
 const srv=http.createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404).end();return;} res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(audit);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'newen-inventory-'));
 const browser=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let ws;
 try{
  const port=await until(async()=>fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0],'Chromium no arrancó');
  const [{webSocketDebuggerUrl}]=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});let id=0;const p=new Map();
  ws.onmessage=({data})=>{const q=JSON.parse(data);p.get(q.id)?.(q);p.delete(q.id);};
  const c=(method,params={})=>new Promise((r,j)=>{
   const key=++id,timeout=setTimeout(()=>{p.delete(key);j(Error(method));},8000);
   p.set(key,v=>{clearTimeout(timeout);v.error?j(Error(v.error.message)):r(v.result);});
   ws.send(JSON.stringify({id:key,method,params}));
  });
  await c('Network.enable');await c('Network.setBlockedURLs',{urls:['https://*']});
  await c('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port+'/'});
  const data=await until(async()=>(await c('Runtime.evaluate',{expression:'window.__newenCatalogueAudit?.()',returnByValue:true})).result?.value,'No cargó el inventario Newen');
  // The lagoon rewards are generated on victory, rather than stored in a lookup table.
  const lake=[...str.matchAll(/Yi\("(pet-(?:cipactli|pincoya))","([^"]+)","mascota"\)/g)]
   .map(([,id,name])=>({id,name:name.replace(/\\x([A-Fa-f0-9]{2})/g,(_,h)=>String.fromCodePoint(parseInt(h,16))),kind:"mascota"}));
  assert.equal(lake.length,new Set(lake.map(x=>x.id)).size,"Mascotas de laguna duplicadas");
  if(lake.length>0)data.events.push({id:"secreto:guardianes-laguna",kind:"encuentro",rewards:lake});
  data.pets=[...new Map(data.events.flatMap(x=>x.rewards).filter(x=>x.kind==="mascota").map(x=>[x.id,x])).values()].sort((a,b)=>a.id.localeCompare(b.id));
  for(const [name,rows] of Object.entries({maps:data.maps,classes:data.classes,mounts:data.mounts,events:data.events,skins:data.skins,pets:data.pets,bagTiers:data.bags.tiers})){
   assert.ok(rows.length>0,name);assert.equal(new Set(rows.map(x=>x.id)).size,rows.length,name+' IDs duplicados');
  }
  for(const m of data.maps){
   assert.equal(new Set(m.anchors.map(x=>x.id)).size,m.anchors.length,'IDs repetidos: '+m.id);
   assert.equal(new Set(m.missions.map(x=>x.id)).size,m.missions.length,'Misiones repetidas: '+m.id);
   const nodes=new Set(m.anchors.map(x=>x.id));
   for(const edge of m.routes)assert.ok(nodes.has(edge.from)&&nodes.has(edge.to),'Ruta rota en '+m.id+' '+JSON.stringify(edge));
  }
  const counts={events:data.events.length,skins:data.skins.length,pets:data.pets.length,bagTiers:data.bags.tiers.length,bagSlots:data.bags.slots,portals:data.portals.length,rewardLinks:data.events.reduce((n,e)=>n+e.rewards.length,0),maps:data.maps.length,classes:data.classes.length,mounts:data.mounts.length,missions:data.maps.reduce((a,m)=>a+m.missions.length,0),routeSegments:data.maps.reduce((a,m)=>a+m.routes.length,0),anchors:data.maps.reduce((a,m)=>a+m.anchors.length,0)};
  console.log(JSON.stringify({schema:2,gameSHA256:sha(source),scope:'catálogo declarado, no prueba de jugabilidad ni paridad con el clásico',counts,...data},null,2));
 }finally{
  ws?.close();srv.close();browser.kill();if(browser.exitCode===null&&browser.signalCode===null)await once(browser,'exit').catch(()=>{});
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:4});
 }
}
start().catch(e=>{console.error(e);process.exitCode=1;});

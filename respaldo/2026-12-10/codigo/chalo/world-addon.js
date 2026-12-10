// The encounter never appears in quest selectors. One roll on each real cave visit;
// changing route inside the same cave only reloads the existing encounter.
const chaloChance={'subsoil-0':.20,'subsoil-1':.24,'subsoil-2':.28,'subsoil-3':.32};
const chaloImage="__CHALO_ATLAS__";
let chaloTex=null,chaloRun=null;
const chaloAtlas=()=>chaloTex||(chaloTex=texLoader.loadAsync(chaloImage).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;}).catch(e=>{chaloTex=null;throw e;}));
const chaloArt={asset:'chalo-v244',name:'Chalo',source:'newen244',cols:4,rows:4,foot:147,pose:[0,1,2,3,2,0]};
function spawnChaloSprite(label,id,x,z,total,split){
 const n={id,label,kind:'hunt',x:x-1.35,z,boss:true,profile:'tierra',skipHint:true};
 const f=setupBoss(n,chaloRun.tex,['chalo-v244',4,4,147,0xe5cc87]);
 if(split)f.sp.scale.multiplyScalar(.80);
 Object.assign(f,{beast:chaloArt,hp:total,maxHp:total,chaloActor:true,chaloChild:split,chaloNext:split?3.8:2.8,spawnX:x,spawnZ:z,stride:0,turn:0,heading:1,eligible:true});
 return f;
}
async function loadChalo(k,old,serial){
 if(!Object.hasOwn(chaloChance,k)){chaloRun=null;return;}
 if(gallery||showcase)return;
 const fresh=!chaloRun||old!==k||chaloRun.map!==k;
 if(fresh){
  const roll=typeof chaloFixtureRoll==='number'?chaloFixtureRoll:Math.random();
  chaloFixtureRoll=null;
  chaloRun={map:k,on:roll<=chaloChance[k],victory:false,split:false,actors:[],tex:null};
 }
 const run=chaloRun;
 if(!run.on||run.victory)return;
 const arch=targets.find(n=>n.kind==='ambush')||targets.find(n=>n.kind==='temple')||targets.find(n=>n.kind==='junction')||targets[1];
 if(!arch)return;
 let t;try{t=await chaloAtlas();}catch{return;}
 if(serial!==loadToken||run!==chaloRun)return;
 run.tex=t;run.actors=[];
 const max=8+Math.max(0,Number(k.at(-1)))*2+Math.floor(history.progress().level/22);
 if(run.last?.length){
  for(const a of run.last.filter(a=>a.hp>0)){
   const f=spawnChaloSprite(a.label,a.id,a.x,a.z,a.max,a.child);
   f.hp=a.hp;run.actors.push(f);
  }
 }else{
  const f=spawnChaloSprite('Chalo · Compañero mochilero','chalo-secret',arch.x+1.6,arch.z,max,false);
  run.actors.push(f);history.discoverChalo();
 }
}
let chaloFixtureRoll=null;
function rememberChalo(k){
 if(chaloRun?.map===k&&chaloRun.actors.length)chaloRun.last=chaloRun.actors.map(f=>({
  label:f.n.label,id:f.n.id,x:f.sp.position.x,z:f.sp.position.z,max:f.maxHp,hp:f.hp,child:f.chaloChild
 }));
}
function advanceChaloAfterHit(f){
 const q=chaloRun;if(!q||!q.actors.includes(f))return false;
 if(!f.chaloChild&&f.hp<=Math.floor(f.maxHp*.28)&&!q.split){
  q.split=true;f.hp=0;f.down=chrono;clearWarning(f);
  const {x,z}=f.sp.position,c=Math.max(3,Math.round(f.maxHp*.36));
  for(const [j,side] of [[0,-1],[1,1]])q.actors.push(spawnChaloSprite('Chalo dividido','chalo-split-'+j,x+side*1.17,z+(j?.28:-.28),c,true));
  localFx.impact('tierra',x,z,range<40?5:12);glow(x,z,0xc5f0a8,3);
  $('message').textContent='¡Oe, mochila kamping! Chalo se dividió en dos.';
  return true;
 }
 if(f.chaloChild&&f.hp===0){
  f.down=chrono;clearWarning(f);
  if(!q.victory&&q.actors.filter(a=>a.chaloChild).every(a=>!a.hp)){
   q.victory=true;
   const result=history.winChalo();announceRewards(result.fresh);
   if(result.bonus){gold+=result.bonus;history.wallet(gold,tonics);refreshShop();}
   $('message').textContent=result.first?'¡Mochila Camping (+30) y título MOCHILERO!':'Chalo dejó '+result.bonus+' monedas.';
  }else $('message').textContent='Aún queda un mochilero.';
  return true;
 }
 return false;
}

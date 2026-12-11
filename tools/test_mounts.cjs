const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const code=fs.readFileSync(__dirname+'/newen1865_mounts.js','utf8');
let passed=0;const cases=[];
function test(name,run){run();passed++;cases.push(name);}
function setup(){
 const spans=Object.fromEntries(['ico','lbl','key'].map(k=>['.n239-'+k,{textContent:'',style:{setProperty(){}}}]));
 const handlers=[],button={dataset:{},style:{setProperty(){}},disabled:false,innerHTML:'',title:'',attrs:{},querySelector:k=>spans[k],setAttribute(k,v){this.attrs[k]=v},addEventListener(type,cb,capture){handlers.push({type,cb,capture})},click(){if(this.disabled)return;const e={stop:false,preventDefault(){},stopImmediatePropagation(){this.stop=true}};for(const h of handlers.filter(h=>h.capture))h.cb(e);if(!e.stop)for(const h of handlers.filter(h=>!h.capture))h.cb(e)}};
 let oldCalls=0;button.addEventListener('click',()=>oldCalls++);
 const canvasCalls=[];const ctx=new Proxy({globalAlpha:1},{get(o,k){return k in o?o[k]:(...args)=>canvasCalls.push({op:k,args})},set(o,k,v){o[k]=v;return true}});
 const q={console,performance:{now:()=>0},document:{hidden:false,getElementById:id=>id==='newenMountStrike'?button:null},Image:class{constructor(){this.complete=true;this.naturalWidth=1024;this.naturalHeight=1024}},P:{hp:1000,x:500,y:500,k:'c',lvl:20,fx:1,fy:0,mountRiding:true,tribeMount:'c',mountCd:0},state:'play',gw:0,ent:[],fl:[],WW:10000,WH:4000,T:0,mv:0,cam:{x:0,y:0},x:ctx,newenIsRiding:()=>q.P.mountRiding&&(q.P.tribeMount==='c'||q.P.lvl>=15),newenMenuPaused:()=>q.pause||false,newenMountAttack(){},newenMountButtons(){},update(){},drawFx(){},newen180DrawMount(){},atkV:()=>40,say(){},playSound(){},onKill(){q.kills++},kills:0,newenVillageInside:()=>false,inRiver:()=>false};
 q.window=q;vm.createContext(q);vm.runInContext(code,q);q.button=button;q.oldCalls=()=>oldCalls;q.canvasCalls=canvasCalls;return q;
}
const mob=(x=570,y=500,extra={})=>({t:'mob',k:'puma',hp:10000,mhp:10000,x,y,sz:1,armor:3,...extra});
const step=(q,n)=>{for(let i=0;i<n;i++){q.P.mountAttackAnim=Math.max(0,(q.P.mountAttackAnim||0)-1);q.Newen65Mounts.tick();}};
for(const id of setup().Newen65Mounts.ids){
 test(id+': click, visible effect, damage and cooldown',()=>{const q=setup();q.P.tribeMount=id;q.ent=[mob()];q.newenMountButtons();q.button.click();assert.equal(q.oldCalls(),0);assert.equal(q.Newen65Mounts.stats.casts,1);assert.equal(q.P.mountAttackAnim,48);q.drawFx();assert(q.canvasCalls.length>5);assert(q.P.mountCd>0);assert(q.button.disabled);q.newenMountAttack();assert.equal(q.Newen65Mounts.stats.casts,1);step(q,47);assert(q.ent[0].hp<10000,id+' must damage');assert.equal(q.Newen65Mounts.stats.hits,1,id+' hit once');assert(q.fl.some(f=>/^-[0-9]+$/.test(f.s)));});
 test(id+': vertical aim',()=>{const q=setup();q.P.tribeMount=id;q.P.fx=0;q.P.fy=-1;q.ent=[mob(500,430),mob(600,500)];q.newenMountAttack();step(q,47);assert(q.ent[0].hp<10000,id+' north target');if(!['b','carm','n320_elementmount','quetz300','camahueto'].includes(id))assert.equal(q.ent[1].hp,10000,id+' side target');});
 test(id+': NPCs, llamas, dead/spawning enemies and safe zones',()=>{const q=setup();q.P.tribeMount=id;q.newen305Safety={contains:x=>x===571};q.ent=[mob(570,500,{t:'npc'}),mob(570,500,{k:'llama'}),mob(570,500,{dead:1}),mob(570,500,{spawn:15}),mob(571,500),mob()];q.newenMountAttack();step(q,47);q.ent.slice(0,5).forEach(e=>assert.equal(e.hp,10000));assert(q.ent[5].hp<10000);});
}
test('menus, dismount, level gate, cooldown and stun block casts',()=>{for(const change of [q=>q.pause=true,q=>q.document.hidden=true,q=>q.P.mountRiding=false,q=>{q.P.tribeMount='m';q.P.lvl=1},q=>q.P.mountCd=1,q=>q.newen314={stunned:()=>true},q=>q.state='inv']){const q=setup();change(q);assert.equal(q.newenMountAttack(),false);assert.equal(q.Newen65Mounts.stats.casts,0);}});
test('damage occurs at the visible impact and once per enemy',()=>{const q=setup();q.P.tribeMount='n';q.ent=[mob()];q.newenMountAttack();assert.equal(q.ent[0].hp,10000);step(q,9);assert.equal(q.ent[0].hp,10000);step(q,1);assert.equal(q.ent[0].hp,10000-Math.round(40*1.55+20*.45-3));step(q,38);assert.equal(q.Newen65Mounts.stats.hits,1);});
test('armor leaves minimum damage, lethal hits reward once',()=>{const q=setup();q.P.tribeMount='b';q.ent=[mob(570,500,{hp:1,armor:10000})];q.newenMountAttack();step(q,48);assert.equal(q.ent[0].hp,0);assert.equal(q.kills,1);});
test('maximum twelve targets per activation',()=>{const q=setup();q.P.tribeMount='b';q.ent=Array.from({length:20},()=>mob());q.newenMountAttack();step(q,48);assert.equal(q.ent.filter(e=>e.hp<10000).length,12);});
test('pause freezes projectiles; world/actor/mount changes cancel hits',()=>{const q=setup();q.ent=[mob()];q.newenMountAttack();q.pause=true;step(q,20);assert.equal(q.Newen65Mounts.active()[0].age,0);assert.equal(q.ent[0].hp,10000);q.pause=false;q.gw=1;step(q,1);assert.equal(q.Newen65Mounts.active().length,0);assert.equal(q.ent[0].hp,10000);for(const change of [q=>q.P={...q.P},q=>q.P.tribeMount='m',q=>q.P.mountRiding=false,q=>q.newen227Dungeon={}]){const r=setup();r.ent=[mob()];r.newenMountAttack();change(r);step(r,48);assert.equal(r.ent[0].hp,10000);}});
test('ocean atlas uses one complete attack cell and progresses frames',()=>{for(const id of ['n320_sharkmount','n320_elementmount']){const q=setup();q.P.tribeMount=id;q.newenMountAttack();q.newen180DrawMount(q.P,false);let draw=q.canvasCalls.filter(c=>c.op==='drawImage').at(-1);assert.equal(draw.args[2],512);assert.equal(draw.args[3],256);assert.equal(draw.args[4],256);step(q,13);q.newen180DrawMount(q.P,false);draw=q.canvasCalls.filter(c=>c.op==='drawImage').at(-1);assert.equal(draw.args[1],256);}});
test('HUD includes name, icon, keyboard hint and cooldown label',()=>{const q=setup();q.P.tribeMount='quetz300';q.newenMountButtons();assert(q.button.attrs['aria-label'].includes('Torbellino'));q.newenMountAttack();assert(q.button.querySelector('.n239-lbl').textContent.includes('s'));assert.equal(q.button.querySelector('.n239-key').textContent,'F');});
test('VFX quality is adaptive and can be set explicitly',()=>{
 const q=setup();assert.equal(q.Newen65Mounts.quality(),'high');
 q.navigator={deviceMemory:4};assert.equal(q.Newen65Mounts.quality(),'low');
 q.localStorage={getItem:()=> 'high'};assert.equal(q.Newen65Mounts.quality(),'high');
 q.localStorage={getItem:()=>{throw Error('storage denied')}};assert.equal(q.Newen65Mounts.quality(),'low');
});
test('VFX quality does not change damage, but reduces particle draws',()=>{
 function sample(quality){const q=setup();q.localStorage={getItem:()=>quality};q.P.tribeMount='n';q.ent=[mob()];q.newenMountAttack();step(q,12);q.drawFx();return {hp:q.ent[0].hp,casts:q.Newen65Mounts.stats.casts,draws:q.canvasCalls.filter(c=>c.op==='ellipse').length};}
 const lo=sample('low'),hi=sample('high');assert.equal(lo.hp,hi.hp);assert.equal(lo.casts,hi.casts);assert(lo.draws<hi.draws);
});
test('offscreen mount effects do not draw but still deal damage',()=>{
 const q=setup();q.x.canvas={width:100,height:100};q.P.x=3000;q.P.y=3000;q.ent=[mob(3070,3000)];q.P.tribeMount='n';q.newenMountAttack();q.drawFx();assert.equal(q.canvasCalls.length,0);step(q,10);assert(q.ent[0].hp<10000);
});
console.log(JSON.stringify({passed,cases},null,2));

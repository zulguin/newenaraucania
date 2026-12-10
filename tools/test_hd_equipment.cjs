const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=process.argv[2],D=JSON.parse(fs.readFileSync(root+'/assets/modular18161/meta.json'));
let draws=0, fills=0, stack=0;
const c=new Proxy({save(){stack++},restore(){stack--},drawImage(){draws++},fill(){fills++},createLinearGradient(){return {addColorStop(){}}}}, {get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});
class Image {constructor(){this.complete=true;this.naturalWidth=1536;this.naturalHeight=1200;}}
const ctx={Image,localStorage:{getItem(){return null}},Newen18161Data:D,Newen1897Equipment:{gear(a){return a.gear||{}},palette(){return ['#443322','#aa8866','#ffeecc']},paintWeapon(){fills++}},Newen18158Weapons:{special(){return false},draw(){draws++;return true}},Newen27Rules:{identity:a=>a.k}};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(root+'/assets/newen18161_modular.js','utf8'),ctx);
const M=ctx.Newen18161Modular,it={k:'armadura',g:3},back={k:'alas',g:2},weapon={k:'espada'};
let runs=0;
for(const key of Object.keys(D.classes)){
 const [k,sex]=key.split('_');const a={k,sex,shoulders:it,gloves:it,legs:it,feet:it,h:it,gear:{armor:it,back,weapon}};
 assert.equal(M.key(a,k,sex),key);
 for(const pose of D.poses){draws=fills=0;assert(M.render(c,a,k,sex,pose,.5,132));assert(draws>=4);assert(fills>=8);assert.equal(stack,0);runs++}
 for(const skin of D.skins){const g={...a.gear,sa:skin,sb:null};assert.equal(M.resolve(a,k,sex,g).armor,'armor_'+skin);assert.equal(M.resolve(a,k,sex,g).back,'back_night_h');const g2={...a.gear,sa:null,sb:skin};assert.equal(M.resolve(a,k,sex,g2).armor,'armor_r3');assert.equal(M.resolve(a,k,sex,g2).back,'back_'+skin);}
 const accessory={...a.gear,back:{k:'amuleto'}};assert.equal(M.resolve(a,k,sex,accessory).back,null);
}
console.log(runs+' render smoke tests; '+Object.keys(D.classes).length*D.skins.length*2+' cosmetic selection checks; stack balanced');

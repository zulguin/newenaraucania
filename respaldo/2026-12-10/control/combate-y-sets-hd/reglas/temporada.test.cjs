const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const text=fs.readFileSync('temporada.js','utf8'),orig=fs.readFileSync('fuentes.js','utf8');
const get=(s)=>{const c={location:{search:'?temporada-prueba='+s},URLSearchParams,window:{}};vm.runInNewContext(text+orig,c);return c.window;};
const models=['bosque','marea','forja','cielo','corona'].flatMap(f=>[1,2,3].map(i=>f+'-'+i)),looks=models.flatMap(m=>[0,1].map(p=>[m,p]));
assert.equal(looks.length,30);
for(const season of [1,2,3,4,5,6,11,100]){
 const c=get(season);
 const equipoPvP=looks.filter(([m,p])=>m.endsWith('-3')&&c.NewenTemporada.allow(m,p));
 assert.equal(equipoPvP.length,1);assert.equal(c.NewenTemporada.get().number,season);
 assert.equal(looks.filter(([m,p])=>!m.endsWith('-3')&&c.NewenTemporada.allow(m,p)).length,20);
 for(let g=0;g<6;g++){const x=c.NewenOrigenEquipo.variant('bosque-2',g),y=c.NewenOrigenEquipo.variant('bosque-3',g);
  assert.ok(Math.abs(y.damage/x.damage-1.15)<1e-8&&y.defense>x.defense&&y.cooldown>x.cooldown);}
}
const a=get(1),b=get(2);assert.notEqual(a.NewenTemporada.get().model,b.NewenTemporada.get().model);
assert.notEqual(a.NewenTemporada.get().palette,b.NewenTemporada.get().palette);
assert.notEqual(a.NewenTemporada.palette(0,1,['base'])[0],'base');assert.equal(a.NewenTemporada.palette(0,0,['base'])[0],'base');
console.log('30 apariencias por héroe, una de PvP elegible por temporada y seis grados con +15% exacto comparado.');

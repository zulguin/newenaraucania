const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [wrapper,fixture]=process.argv.slice(2),raw=JSON.parse(fs.readFileSync(fixture,'utf8'));
const original=JSON.stringify(raw),root='newen25d-entry-v1';
let blocked=true,attempts=0,writes=0;
const localStorage={get length(){return Object.keys(raw).length},key:i=>Object.keys(raw)[i],getItem(k){attempts++;if(blocked&&k===root)throw Error('mock access blocked');return raw[k]??null},setItem(){writes++;throw Error('read-only')},removeItem(){writes++;throw Error('read-only')}};
const layer=(origin,platform,native)=>{
 const ctx={location:{origin},Capacitor:{getPlatform:()=>platform,isNativePlatform:()=>native},localStorage};
 ctx.window=ctx;vm.createContext(ctx);
 for(const n of ['classic-378-exporter.js','classic-upgrade.js'])vm.runInContext(fs.readFileSync(wrapper+'/'+n,'utf8'),ctx);
 return ctx.NewenClassicUpgrade;
};
for(const [origin,plat,native] of [['https://localhost','android',false],['https://example.invalid','android',true],['https://localhost','ios',true]]){
 const api=layer(origin,plat,native);const reads=attempts;
 assert.equal(api.storage_state(),'outside');assert.equal(api.list_json(),'[]');assert.equal(attempts,reads);
}
const api=layer('https://localhost','android',true);
assert.equal(api.storage_state(),'unavailable');assert.equal(api.list_json(),'[]');
blocked=false;assert.equal(api.storage_state(),'ready');
const entries=JSON.parse(api.list_json());assert.equal(entries.length,1);assert.equal(entries[0].hero,'b_h');
assert.equal(JSON.parse(api.read_json('2.5d','b_h')).entries[0].coins,30);
assert.equal(api.read_json('2.5d','spanish_h'),'');assert.equal(writes,0);assert.equal(JSON.stringify(raw),original);
console.log('PASS native storage unavailable → healthy; authentic .378 synthetic profile recognized, wrong hero refused, no writes or reads outside Android.');

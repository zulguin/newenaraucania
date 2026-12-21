const test=require('node:test'),assert=require('node:assert/strict');
const ex=require('./classic-378-exporter.js');
const events='newen-25d-rutas-eventos-20261208-v1',entry='newen25d-entry-v1';
const weapon='lobo-guadana-eclipse';
const item={id:weapon,name:'Eclipse',kind:'arma'};
const weaponKey='newen-biobio-gear-v1:';
const routeKey='newen25d-inventory-routes-v1/';
const recovered='newen-25d-recuperado-v1/h_colonoQA';
const j=JSON.stringify;
const old={seed:17,level:12,xp:41,story:8,equipoInicial:{hero:'b_h'},loot:{[weapon]:item}};
function fixture(overrides={}){
 const all={
  [entry]:j({hero:'b_h',nickname:'CacuQA'}),
  [events]:j(old),
  [weaponKey+'b_h']:j({weapon}),
  [routeKey+'b_h']:j([{id:'america/maqui',label:'Rumbo al maqui'},{id:'america/maqui',label:'Repetido'},{id:'../trash',label:'No válido'}]),
  [recovered+'/base']:j({schema:1,raw:j({P:{k:'s',sex:'h',lvl:15,name:'ColonoQA',newen324Faction:'spanish'}}),entry:{hero:'spanish_h'},events:{...old,equipoInicial:{hero:'spanish_h'}}}),
  [recovered+'/datos/'+routeKey+'spanish_h']:j([{id:'europe/castilla',label:'Castilla'}]),
  [routeKey+'spanish_h']:j([{id:'europe/incorrecto',label:'Otro perfil'}]),
  [recovered+'/datos/'+weaponKey+'spanish_h']:j({weapon}),
  ...overrides,
 };
 return {storage:{getItem:k=>all[k]??null,key:i=>Object.keys(all)[i],length:Object.keys(all).length}};
}
test('Classic profiles stay isolated; valid completed routes and active comparable weapons exported',()=>{
 const {storage}=fixture();
 assert.equal(ex.list(storage).length,2);
 assert.deepEqual(ex.legacyProgress(storage,'2.5d','b_h'),{story:8,routes:[{id:'america/maqui',label:'Rumbo al maqui'}],owned_weapons:[weapon],active_weapon:weapon,subsoil_wins:[],subsoil_kit:{}});
 const other=ex.legacyProgress(storage,'h_colonoQA','spanish_h');
 assert.equal(other.active_weapon,weapon);
 assert.deepEqual(other.routes,[{id:'europe/castilla',label:'Castilla'}]);
 assert.equal(ex.legacyProgress(storage,'2.5d','spanish_h'),null);
});
test('The loadout preference alone never proves ownership; unknown routes and gear do not pass through',()=>{
 const {storage}=fixture({[events]:j({...old,loot:{[weapon]:{...item,kind:'título'}}}),[routeKey+'b_h']:j(Array.from({length:38},(_,i)=>({id:'america/valle-'+i,label:'Valle'})))});
 const e=ex.legacyProgress(storage,'2.5d','b_h');
 assert.deepEqual(e.owned_weapons,[]);
 assert.equal(e.active_weapon,undefined);
 assert.equal(e.routes.length,24);
});

test('Subsoil only copies known wins and attested matching kit',()=>{
 const armor='topo-0-jefe-traje';
 const {storage}=fixture({[events]:j({...old,wins:{'topo-0-jefe':1,'topo-1-oeste':2,'topo-2-jefe':0,'topo-6-jefe':4},loot:{[armor]:{id:armor,kind:'equipo'}}}),[weaponKey+'b_h']:j({armor,back:'topo-0-jefe-espalda'})});
 const data=ex.legacyProgress(storage,'2.5d','b_h');
 assert.deepEqual(data.subsoil_wins,['topo-0-jefe','topo-1-oeste']);
 assert.deepEqual(data.subsoil_kit,{traje:armor});
});

// Same authored atlases: tonal finishing of existing shapes, not a reskin.
// Signed UVs, alpha, and anchor values are unchanged.
const newenArteCriaturas=!new URLSearchParams(location.search).has("criaturas-anteriores");
const newenArteCerbero=Object.freeze({id:"cerberus-pet",skin:"cerb_pet_art"});
const newenCriaturaFamilias=new Map;
function newenCriaturaFamilia(m){
 if(!m||!newenArteCriaturas)return 0;
 let f=newenCriaturaFamilias.get(m);
 if(f)return f;
 const key=(m.id+" "+m.skin).toLowerCase();
 if(/cerber|infernal|frost|averna|element|fire|flame|drake|dragon|draco/.test(key))f=4; // ember/cold glazes
 else if(m.locomotion==="fly"||/swan|cocatriz|ocaso|twilight|quetz|condor/.test(key))f=3; // feathers
 else if(m.locomotion==="swim"||/cipactli|nguruvilu|shark|whale|seahorse|naga|tiburon|ship|boat/.test(key))f=2; // scales and wet surfaces
 else f=1; // leather, wood, fur, tack
 newenCriaturaFamilias.set(m,f);return f;
}

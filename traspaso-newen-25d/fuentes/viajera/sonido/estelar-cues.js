// Source-local pan, clean stage boundaries and a glide cue rate well below the FX particle rate.
function estelarSonidoAtaque(k,stage,p,ulti=false){
 if(!Si.enabled())return;
 const rt=ut.matrixWorld.elements,dx=(p?.x??W.x)-W.x,dz=(p?.z??W.z)-W.z;
 const pan=Math.max(-.69,Math.min(.69,(dx*rt[0]+dz*rt[2])*.18));
 Si.cue('viajera-'+(estelarNormal.includes(k)?k:'generica'),stage,pA,{pan,ulti});
}
let estelarAudioTabla=false,estelarAudioMarcha=-100,estelarAudioMapa=null,estelarAudioNota=false;
function estelarSonidoMontura(){
 const present=Bi()?.id===estelarId, mode=pe.mode;
 if(ht!==estelarAudioMapa){estelarAudioMapa=ht;estelarAudioTabla=false;estelarAudioMarcha=-100;}
 if(!present){estelarAudioTabla=false;return;}
 const activo=mode==='up'||mode==='ride'||mode==='down'||Qt;
 const old=estelarAudioTabla;estelarAudioTabla=activo;
 if(!Si.enabled())return;
 if(activo&&!old){Si.cue('viajera-montura','wind',pA,{pan:-.09});estelarAudioMarcha=pA+.36;}
 if(!activo&&old)Si.cue('viajera-montura','hit',pA,{pan:.08});
 if(Qt&&mode==='ride'&&qt.length()>.59&&pA-estelarAudioMarcha>.56){
  estelarAudioMarcha=pA;estelarAudioNota=!estelarAudioNota;
  Si.cue('viajera-montura','release',pA,{pan:Math.max(-.28,Math.min(.28,qt.x*.18)),ulti:estelarAudioNota});
 }
}
globalThis.newenEstelarMovimientoCue=(kind,pan=0)=>{
 if(!Si.enabled())return;
 const stage=kind==='despegue'?'wind':kind==='aterrizaje'?'hit':'release';
 Si.cue('viajera-movimiento',stage,pA,{pan:Math.max(-.66,Math.min(.66,pan)),ulti:kind==='despegue'});
};

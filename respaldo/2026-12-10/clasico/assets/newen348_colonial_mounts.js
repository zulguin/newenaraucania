/* Five reputation starters: ground-only mounts, separate from legendary loot. */
(() => {
 'use strict';
 const need=12;
 const spec={
  spanish:{id:'n348Castilla',name:'Cartujano de Castilla',land:'España',color:'#dfaa64',skill:'Galope castellano',style:'stomp',note:'Inspirado en la tradición del caballo cartujano de Jerez. El blasón de la villa es propio de Newen.'},
  english:{id:'n348Uffington',name:'Corcel de Uffington',land:'Inglaterra',color:'#c4e6f8',skill:'Paso de caliza',style:'charge',note:'Inspirado en el Caballo Blanco de Uffington. En Newen su silueta de caliza cobra vida al amanecer.'},
  french:{id:'n348Bayard',name:'Corcel de Bayardo',land:'Francia',color:'#9ab6f2',skill:'Paso del Lirio',style:'charge',note:'Inspirado en el caballo de la tradición medieval de los Cuatro Hijos de Aymón. Este corcel del Lirio es una variante de Newen.'},
  dutch:{id:'n348Limburg',name:'Macho cabrío de Limburgo',land:'Países Bajos',color:'#efbb84',skill:'Topetazo del Molino',style:'stomp',note:'Inspirado en la leyenda limburguesa de los Bokkenrijders. En Newen esta montura inicial no vuela.'},
  italian:{id:'n348Palio',name:'Corcel del Palio',land:'Italia',color:'#d1de9a',skill:'Galope del Olivo',style:'charge',note:'Homenaje a la tradición ecuestre del Palio de Siena; el escudo del olivo pertenece a la villa de Newen.'}
 };
 const byId=Object.fromEntries(Object.values(spec).map(s=>[s.id,s]));
 const info=a=>spec[window.Newen18213Europe?.faction(a)]||null;
 const rep=a=>{const q=a?.newen18218Pact;
   return Math.min(100,[12,8,15,18,18,15,14].slice(0,Math.max(0,Number(q?.step)||0)).reduce((n,x)=>n+x,0));
 };
 const has=(a,id)=>!!(a?.newen348Mounts?.[id]&&info(a)?.id===id);
 const canRide=(a)=>{const id=a?.tribeMount;if(!byId[id])return null;return has(a,id)&&a.lvl>=4;};
 const owned=(a)=>Object.values(byId).filter(v=>has(a,v.id));
 function grant(a){
   const v=info(a);if(!v||a.lvl<4||rep(a)<need||has(a,v.id))return null;
   (a.newen348Mounts??={})[v.id]=true;return v;
 }
 window.Newen348ColonialMounts={info,rep,need,has,canRide,owned,grant,is:id=>!!byId[id]};
 for(const v of Object.values(spec)){
  if(!NEWEN180_MOUNTS.includes(v.id))NEWEN180_MOUNTS.push(v.id);
  const configs=window.Newen65Mounts?.configs;if(configs)configs[v.id]={name:v.skill,icon:'♞',range:v.style==='stomp'?104:124,arc:v.style==='stomp'?-.15:.48,mult:1.25,level:.45,push:12,color:v.color,style:v.style==='charge'?'starterCone':v.style,hitAt:window.Newen349StarterMountFX?.hitAt(v.id)||10,cooldown:480};
 }
 const priorPose=newen180MountPose;
 newen180MountPose=function(a=P,m=!!mv){
   const p=priorPose.apply(this,arguments);if(!byId[a?.tribeMount])return p;
   return {...p,...(window.Newen18260MountArt?.pose(a,m)||{riderX:0,riderY:-48,bob:0}),flight:false};
 };
 const priorDraw=newen180DrawMount;
 newen180DrawMount=function(a=P,m=!!mv){
   if(!byId[a?.tribeMount]||!window.Newen18260MountArt?.draw(x,a,m))return priorDraw.apply(this,arguments);
 };
})();

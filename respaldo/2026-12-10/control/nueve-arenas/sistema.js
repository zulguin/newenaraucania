// Arena interactions are resolved on the host; presentation and clock replicate via snapshots.
const arenaSec=120;
const arenaNine=[
 ["marcha-ciudadela","stone","sc_puerto","Letrero de piedra","Golpea y empuja", "push",0,.03,0xe3cb83,"✦"],
 ["subsoil-4","cave","rose_cover","Campana del espejo","Daña y ralentiza", "slow",0,-.11,0xbb98e8,"◈"],
 ["subsoil-2","fire","sc_volcan","Brasero de suelo","Quema la zona marcada", "hit",.08,.08,0xff9950,"▲"],
 ["marcha","stone","sc_puerto","Catapulta del patio","Lanza a los rivales hacia atrás", "push",0,-.08,0xffcb77,"➷"],
 ["subsoil-3","frost","pacha_cover","Cristal resonante","Daña y ralentiza", "slow",.07,.10,0x99e3fc,"❄"],
 ["dungeon-submundo","fire","sc_volcan","Válvula de la forja","Descarga calor en el círculo", "hit",-.06,.10,0xff9255,"⬢"],
 ["dungeon-elite","cave","rose_cover","Torno corsario","Suelta el cargamento y empuja", "push",0,.13,0xe9c788,"⚓"],
 ["cordillera","frost","pacha_cover","Trampa de escarcha","Daña y ralentiza", "slow",0,-.06,0x9cefff,"❆"],
 ["subsoil-5","fire","sc_volcan","Cadena de cenizas","Deja caer brasas en el círculo", "hit",.06,-.11,0xff9269,"✹"]
];
let arenaCover=null;
function arenaSpec(size,layout){return arenaNine[kp.indexOf(size)*3+layout];}
function arenaLoading(t,title){
 const a=q("curtain"),e=q("regionCover");
 if(!arenaCover){delete a.dataset.arenaVariant;return false;}
 const {d,size,layout,exit}=arenaCover,art=window.__newenTourArt||{},img=art[d[2]]||art.sc_valle;
 a.dataset.arenaTheme=d[1];a.dataset.arenaVariant=kp.indexOf(size)*3+layout;
 e.hidden=false;
 const pic=q("regionCoverImage");if(pic.getAttribute("src")!==img)pic.src=img;
 q("regionCoverTag").textContent=(exit?"SALIDA":"ENTRADA")+" · "+size+" CONTRA "+size+" · MAPA "+(layout+1)+"/3";
 q("regionCoverTitle").textContent=exit?"Regreso desde "+arenaCover.name:arenaCover.name;
 q("regionCoverText").textContent=exit?"Volviendo a tu ruta…":d[9]+"  "+d[3]+" · "+d[4]+" · 2 min";
 return true;
}
function arenaBuildProp(x,y,z,style,c){
 const paths=style==="push"
  ? [[0,.18,0,1.54,.25,.77,0],[-.52,.49,0,.16,.68,.15,.08],[.52,.49,0,.16,.68,.15,-.08],[0,.97,0,1.46,.23,.20,.28],[.57,1.2,.03,.42,.26,.43,.22]]
  :style==="slow"
  ? [[0,.17,0,1.18,.32,.91,0],[0,.68,0,.44,.91,.39,.31],[-.35,.45,.05,.24,.5,.28,.29],[.37,.45,-.08,.27,.49,.30,-.31]]
  :[[0,.2,0,1.16,.38,.88,0],[-.46,.55,0,.2,.84,.32,0],[.46,.55,0,.2,.84,.32,0],[0,.96,0,1.13,.19,.36,0],[0,.64,.01,.56,.33,.40,0]];
 const out=[];
 for(let i=0;i<paths.length;i++){
  const [dx,dy,dz,w,h,d,r]=paths[i],g=new Yt;
  g.setAttribute("position",new Dt([-w,-h,-d,w,-h,-d,w,h,-d,-w,h,-d,-w,-h,d,w,-h,d,w,h,d,-w,h,d].map(v=>v*.5),3));
  g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,4,7,0,7,3,1,2,6,1,6,5,0,1,5,0,5,4,3,7,6,3,6,2]);
  const prop=new ot(g,new Ht({color:i===0?0x5c4631:i<3?0x8d6a44:c,toneMapped:false}));prop.position.set(x+dx,y+dy,z+dz);prop.rotation.z=r;
  ht.add(prop);out.push(prop);
 }
 return out;
}
function arenaAddMechanism(a){
 const d=arenaSpec(a.config.size,a.config.layout),x=a.x+d[6]*a.rx,z=a.z+d[7]*a.rz,y=yA(x,z);
 const r=3.7+(a.config.size-1)*.74,c=d[8];
 const floor=new ot(new pi(.92,1,32),new Ht({color:c,transparent:true,opacity:.80,side:yt,toneMapped:false,depthWrite:false}));
 floor.rotation.x=-Math.PI/2;floor.position.set(x,y+.08,z);floor.scale.setScalar(.88);ht.add(floor);
 const warning=new ot(new pi(.94,1,48),new Ht({color:0xffe0a4,transparent:true,opacity:.9,side:yt,toneMapped:false,depthWrite:false}));
 warning.rotation.x=-Math.PI/2;warning.position.set(x,y+.1,z);warning.scale.setScalar(r);warning.visible=false;ht.add(warning);
 // Recognisable centre prop / symbol, rendered once; use normal scene and input.
 const marker=Pg(d[9]+" "+d[3],c,Math.min(3.5,2.7+a.config.size*.17));marker.position.set(x,y+1.52,z);ht.add(marker);
 const plate=new ot(new pi(.4,.66,d[5]==="push"?4:d[5]==="slow"?6:9),new Ht({color:c,side:yt,toneMapped:false}));
 plate.rotation.x=-Math.PI/2;plate.position.set(x,y+.12,z);ht.add(plate);
 const pieces=arenaBuildProp(x,y,z,d[5],c);
 a.mechanism={d,x,z,r,floor,plate,warning,marker,pieces,sequence:0,ready:0,alarm:0,team:null,source:null,flash:0,affected:0};
}
function arenaRoundNow(a){return a.guest?(a.remaining??arenaSec):Math.max(0,(a.deadline-performance.now())/1000);}
function arenaTimeEnd(a){
 if(a.guest||a.outcome||arenaRoundNow(a)>0)return false;
 if(pk(),a.outcome)return true;
 const score=id=>a.units.reduce((o,u)=>u.team!==id?o:[o[0]+(u.hp>0?1:0),o[1]+Math.round(u.hp)], [0,0]);
 const A=score("a"),B=score("b"),diff=A[0]-B[0]||A[1]-B[1];
 a.reason="time";Ik(!diff?"draw":diff>0?"a":"b");return true;
}
function arenaPull(a,who){
 const m=a?.mechanism;
 if(!m||a.outcome||a.awaiting||a.guest||!who?.hp||m.alarm||pA<m.ready||arenaTimeEnd(a))return false;
 if(Math.hypot(who.sp.position.x-m.x,who.sp.position.z-m.z)>2.55)return false;
 m.source=who;m.team=who.team;m.alarm=pA+1.3;m.ready=pA+24;m.sequence++;m.affected=0;
 return true;
}
function arenaPress(){
 const a=eA;if(!a||a.outcome||a.awaiting||!a.me.hp)return false;
 if(a.guest){
  try{a.config.onGuestCommand({dx:a.guestX||0,dz:a.guestZ||0,use:true});return true;}catch{return false;}
 }
 return arenaPull(a,a.me);
}
function arenaMechanismTick(a){
 const m=a.mechanism;if(!m)return;
 if(a.outcome){m.warning.visible=false;return;}
 if(!a.guest&&m.alarm&&pA>=m.alarm){
  m.alarm=0;m.flash=pA+.4;
  const style=m.d[5],dmg=style==="hit"?16:style==="slow"?9:7;
  for(const hit of a.units){
   if(hit.team===m.team||hit.hp<=0)continue;
   const v=hit.sp.position;let x=v.x-m.x,z=v.z-m.z,n=Math.hypot(x,z);
   if(n>m.r)continue;
   m.affected++;
   const before=hit.hp;hit.hp=Math.max(0,before-dmg);hit.hit=.19;arenaMarca(a,m.source,hit,before-hit.hp);
   if(hit===a.me){fA=hit.hp;if(!hit.hp){Mt=null;qt.set(0,0,0);}}
   if(!hit.hp){hit.eligible=false;hit.pending=null;hit.velocity?.set(0,0,0);}
   if(style==="slow")hit.arenaSlowUntil=pA+2.8;
   if(style==="push"&&hit.hp){
    if(n<.02){x=hit.team==="b"?1:-1;z=0;n=1;}
    v.x+=x/n*2.25;v.z+=z/n*2.25;hk(v,.35);
    hit.velocity?.set(0,0,0);if(hit===a.me)qt.set(0,0,0);
   }
  }
  if(m.affected&&Rt.state().on)ct.particles(m.x,yA(m.x,m.z)+.3,m.z,m.d[8],tt<40?5:10,1.25);
  pk();
 }
 m.warning.visible=!!m.alarm||pA<m.flash;
 m.warning.material.opacity=m.alarm?.92:.37;
 m.floor.material.opacity=m.alarm?1:pA>=m.ready?.83:.32;
}
function arenaExtraHud(a){
 const m=a.mechanism,b=q("arenaUse"),nt=q("arenaClock"),info=q("arenaFieldStatus");
 const remaining=Math.ceil(a.outcome?(a.finalClock??0):arenaRoundNow(a));
 const clock=Math.trunc(remaining/60)+":"+String(remaining%60).padStart(2,"0");
 if(nt.textContent!==clock)nt.textContent=clock;
 if(nt.classList.contains("urgent")!==(remaining<=15))nt.classList.toggle("urgent",remaining<=15);
 if(!m){b.hidden=true;return;}
 const near=Math.hypot(a.me.sp.position.x-m.x,a.me.sp.position.z-m.z)<=2.55;
 const label=m.d[3];
 const use=near&&!a.outcome&&a.me.hp>0;
 if(b.hidden===use)b.hidden=!use;
 const off=a.awaiting||!!m.alarm||pA<m.ready;if(b.disabled!==off)b.disabled=off;
 const bt="Activar "+label;if(b.textContent!==bt)b.textContent=bt;
 let txt=a.outcome?"":m.alarm?"¡Sal del círculo!":pA<m.flash?"Impacto · "+m.affected+" rival(es)":pA<m.ready?label+" · recarga "+Math.ceil(m.ready-pA)+" s":near?"Mecanismo listo":label+" · acércate para activar";
 if(info.textContent!==txt)info.textContent=txt;
}

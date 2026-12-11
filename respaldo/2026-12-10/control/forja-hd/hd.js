const forjaHDPal={
 "arena-latigo-verde":{bright:"#aaffed",core:"#30d8a5",dark:"#0c8976",rgb:0x69ffd3,mode:"crescent"},
 "arena-castillo-violeta":{bright:"#ffe1ff",core:"#d980f4",dark:"#8243c6",rgb:0xe18bff,mode:"fan"},
 "arena-subsuelo-azul":{bright:"#dcffff",core:"#52d2ff",dark:"#297bcf",rgb:0x7cdfff,mode:"column"}
};
function forjaHDAcabado(c,p,kind,dye){
 const pal=forjaHDPal[dye.id],K=kind==="cadena",A=kind==="alabarda";
 const mask=document.createElement("canvas");mask.width=c.width;mask.height=c.height;mask.getContext("2d").drawImage(c,0,0);
 const line=(v,col,w)=>{p.beginPath();v.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.strokeStyle=col;p.lineWidth=w;p.stroke();};
 const shine=(x,y,r,col)=>{
  const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.55,pal.core+"80");g.addColorStop(1,pal.dark+"00");
  p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r);
 };
 if(K){
  p.globalCompositeOperation="screen";
  for(let i=0;i<24;i++){const u=i/26,ang=2.12+u*5.02,r=77-u*22;
   shine(99+r*Math.cos(ang),164+r*.78*Math.sin(ang),3.5+(i%3)*.6,i%4===0?pal.bright:pal.dark+"9e");
  }
 }else if(A){
  const g=p.createLinearGradient(126,58,171,102);
  g.addColorStop(0,"#733cbd");g.addColorStop(.30,"#a668e4");g.addColorStop(.54,pal.bright);g.addColorStop(.70,"#b07aff");g.addColorStop(1,"#8a41d8");
  p.beginPath();[[124,61],[145,59],[170,42],[165,70],[153,93],[137,97],[126,86]].forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.globalCompositeOperation="overlay";p.fillStyle=g;p.fill();
  p.globalCompositeOperation="screen";
  line([[173,38],[170,63],[163,81],[151,98],[140,104]],pal.core,1.55);
  line([[45,81],[64,85],[80,79]],pal.bright,.68);
  shine(164,67,21,pal.dark+"a0");
 }else{
  p.globalCompositeOperation="screen";
  for(const [x,y,r] of [[96,22,15],[104,49,22],[84,57,13],[110,81,14]])shine(x,y,r,pal.dark+"9a");
  line([[100,12],[114,31],[111,62],[99,86]],pal.bright,1.5);
  line([[111,62],[129,55],[122,77],[110,91]],pal.core,1.15);
  line([[95,39],[99,49],[94,57],[101,68]],pal.bright,.86);
 }
 p.globalCompositeOperation="source-over";
 // Directional surface grain and stitching. Confined to the forged silhouette.
 p.save();let seed=10923;
 const rd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<570;i++){
  const x=34+rd()*(K?136:146),y=(K?100:11)+rd()*(K?117:115),d=.35+rd()*1.5;
  line([[x,y],[x+d*1.7,y-.27]],i%3?"#f5fdff1e":"#06102066",.30+rd()*.43);
 }
 if(!K){
  for(let i=0;i<10;i++){const y=151+i*4.75;line([[89,y],[92,y+1.1],[94,y-.55]],i%2?"#eab073ac":"#e5bf9ab0",.72);}
  line([[87,220],[92,222],[100,220]],"#eacba5",.90);
 }
 p.restore();
 p.globalCompositeOperation="destination-in";p.drawImage(mask,0,0,192,256);p.globalCompositeOperation="source-over";
}
let forjaFXStats={release:0,hit:0,last:null},forjaFXLast=-5;
const forjaFXMotion=matchMedia("(prefers-reduced-motion: reduce)");
function forjaFXEquipada(){
 if(!eA||!newenWorn("weapon")||!Rt.state().on||forjaFXMotion.matches)return null;
 const r=BIOBIO_GEAR[bioEquipped.weapon],d=arenaPremios.by(arenaPremios.load($i).dye);
 return arenaPrizeFits(d,r)?forjaHDPal[d.id]:null;
}
function forjaFXSuena(phase,origin,face=St){
 const a=forjaFXEquipada();if(!a||!origin||!Number.isFinite(origin.x)||!Number.isFinite(origin.y))return;
 const impact=phase==="hit";
 // At most one decorative record for a multi-target hit on a frame.
 if(impact&&pA-forjaFXLast<.075)return;
 if(impact)forjaFXLast=pA;
 const cap=tt<40?(impact?4:2):(impact?8:4);
 ct.particles(origin.x,origin.y,origin.z,a.rgb,cap,impact?1.33:.55);
 Rt.burst("arcana",origin.x,origin.y,origin.z,impact?1.0:.63,impact?.71:.60,a.rgb,impact?"fork":a.mode,face);
 if(impact&&tt>=40)Rt.burst("arcana",origin.x,origin.y+.09,origin.z,.50,.68,0xf3ffff,"ripple",face);
 if(impact)forjaFXStats.hit++;else forjaFXStats.release++;
 forjaFXStats.last={phase,color:a.rgb,pA};
}

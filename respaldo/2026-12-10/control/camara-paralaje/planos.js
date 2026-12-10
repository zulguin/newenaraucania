const opcionPlanos=new URLSearchParams(location.search).get("planos")==="1";
const reducirPlanos=matchMedia("(prefers-reduced-motion: reduce)");
let planoEscena=-1,planoActual=null,planosVistos=new Set();
const simpleEase=v=>{let n=Math.max(0,Math.min(1,v));return n*n*(3-2*n)};
function aplicarPlanos(pos,look){
 if(planoEscena!==us){planoEscena=us;planoActual=null;planosVistos=new Set();}
 if(!opcionPlanos||reducirPlanos.matches||eA||it||Qt===undefined||!q("heroPanel").hidden||!q("maps").hidden){
  planoActual=null;return;
 }
 if(!planoActual){
  if(parcelaRelieve&&Math.hypot(W.x-parcelaRelieve.x,W.z-parcelaRelieve.z)<9&&!planosVistos.has("villa"))
   planoActual={id:"villa",inicio:pA,total:3.8},planosVistos.add("villa");
  else if(waveRun?.dest===JA&&!planosVistos.has("encuentro")){
   const o=Jt.find(o=>o.n.oldWave===waveRun.stage&&o.n.oldWaveTier>0&&o.hp>0&&o.eligible!==false&&o.sp.position.distanceTo(W)<8);
   if(o){planoActual={id:"encuentro",inicio:pA,total:3.2,objetivo:o};planosVistos.add("encuentro");}
  }
 }
 const plano=planoActual;if(!plano)return;
 const age=pA-plano.inicio;
 if(age>=plano.total){planoActual=null;return;}
 const blend=simpleEase(age/.68)*simpleEase((plano.total-age)/1.18), t=age/plano.total;
 if(plano.id==="villa"){
   pos.x+=blend*(-.9+3.7*t);
   pos.y-=1.65*blend;
   pos.z+=1.7*blend;
   look.x+=blend*(.65-1.3*t);
   look.z-=.9*blend;
 }else{
   const f=plano.objetivo.sp.position;
   if(plano.objetivo.hp>0&&f.distanceTo(W)<9){look.x+=(f.x-W.x)*.28*blend;look.z+=(f.z-W.z)*.24*blend;}
   pos.x+=blend*(.86-2.05*t);
   pos.y+=1.33*blend;
   pos.z+=2.39*blend;
 }
}

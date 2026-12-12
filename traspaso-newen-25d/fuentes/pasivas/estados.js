// Private preview only. Ephemeral state, no inventory, progression or networking writes.
const variantePrivada=(location.hostname==="localhost"||location.hostname==="127.0.0.1")&&new URLSearchParams(location.search).get("variantes-privadas")==="1";
const variantesMisticas={
 fuego:{nombre:"Veta de Lava",fx:"lava",color:0xff702d,ticks:[.55,1.25]},
 veneno:{nombre:"Ponzoña de Sombra",fx:"arcana",color:0xbb71ff,ticks:[.65,1.4,2.15,2.9]},
 sangrado:{nombre:"Filo Carmesí",fx:"arcana",color:0xc52652},
 hielo:{nombre:"Corazón de Escarcha",fx:"agua",color:0x81dff9}
};
let varianteActiva="",varianteEscena=null,varianteMapa=null,varianteFxAt=0;
const varianteVivas=new Map, varianteInmunidad=new WeakMap, varianteRefresca=new WeakMap, varianteTraza=[];
function varianteNota(tipo,t,otros={}){
 varianteTraza.push({t:+pA.toFixed(3),tipo,objetivo:t?.id??t?.n?.id??null,...otros});
 if(varianteTraza.length>180)varianteTraza.shift();
}
function varianteReinicio(){varianteVivas.clear();varianteEscena=eA||ht;varianteMapa=JA;varianteFxAt=0;}
function varianteOk(){return variantePrivada&&!!varianteActiva&&!!ii.weapon&&!it&&!_i&&!ji&&Pt().id==="b_h"&&(!eA||(!eA.guest&&!eA.outcome&&!eA.awaiting&&!eA.config.remoteSeats&&eA.units.every(u=>u.mode!=="remote")));}
function varianteDibuja(t,k,tick=false){
 if(!t?.sp?.position)return;
 const {x,z}=t.sp.position,d=variantesMisticas[k];
 ct.particles(x,yA(x,z)+.62,z,d.color,tick?2:tt<40?4:7,tick?.59:1.18);
 if(!tick)No(x,z,d.color,.82);
}
function varianteFactor(t){const s=varianteVivas.get(t);return s?.k==="hielo"&&s.fin>pA&&varianteOk()?(eA ? .12 : .19):0;}
function varianteRitual(t){return !!(t.quest||t.n?.boss||t.type||t.siege||t.chaloActor||t.n?.oldWave!=null||t.n?.rule||t.pacha!=null||t.roseIndex!=null||t.castleIndex!=null);}
function varianteValido(t){return !!(t?.hp>0&&t.eligible!==false&&t!==zi&&!marSumergido(t)&&(!t.quest||(ve.armed(t.quest)&&go()===t.quest)));}
function varianteAbrir(t,k,depth=0){
 if(!varianteValido(t)||varianteVivas.has(t)||pA<(varianteRefresca.get(t)||0))return;
 const ticks=(variantesMisticas[k].ticks||[]).map(v=>pA+v);
 varianteVivas.set(t,{k,ticks,depth,fxAt:pA+.42,cargas:k==="sangrado"?1:0,fin:pA+({fuego:1.32,veneno:2.98,hielo:eA?1.25:1.75,sangrado:7}[k])});
 varianteDibuja(t,k);varianteNota("aplica",t,{efecto:k,depth});
}
function varianteDirecta(t,slot){
 if(!varianteOk()||!Number.isInteger(slot))return;
 const k=varianteActiva,s=varianteVivas.get(t);
 if(!t.hp){if(s?.k==="fuego")variantePropaga(t,s);varianteVivas.delete(t);return;}
 if(s?.k==="sangrado"&&k==="sangrado"){
  if(slot===2&&s.cargas>=2){
   varianteVivas.delete(t);varianteRefresca.set(t,pA+.45);varianteDibuja(t,k);varianteNota("remate",t,{cargas:s.cargas});
   variantePulso(t,k,s.cargas===3?2:1);
  }else if(slot!==2){s.cargas=Math.min(3,s.cargas+1);s.fin=pA+7;varianteNota("carga",t,{cargas:s.cargas});}
 }else if(!s)varianteAbrir(t,k);
}
function variantePropaga(t,s){
 if(eA||s.depth||!t.sp?.position)return;
 let list=Jt.filter(u=>u!==t&&varianteValido(u)&&!varianteRitual(u)&&!varianteVivas.has(u)&&Gs(u.sp.position,t.sp.position)<=3.1);
 list.sort((a,b)=>Gs(a.sp.position,t.sp.position)-Gs(b.sp.position,t.sp.position));
 for(const u of list.slice(0,2))varianteAbrir(u,"fuego",1);
 varianteNota("propaga",t,{cuantos:Math.min(2,list.length)});
}
function variantePulso(t,k,n=1){
 if(!varianteValido(t))return;
 const before=t.hp;
 if(eA){
  const from=eA.me;if(!eA.units.includes(t)||t.team===from.team||!from.hp||eA.outcome)return;
  const power=habilidadProtege(t,k==="sangrado"?n*2:1);if(power<=0)return;
  t.hp=Math.max(0,t.hp-power);t.hit=.12;arenaMarca(eA,from,t,before-t.hp);
  if(!t.hp){t.eligible=false;t.pending=null;t.velocity?.set(0,0,0);}
  pk();
 }else{
  // Only invoke the same integer-pip damage path used by regular attacks; no phase skipping.
  // If blocked or currently in a scripted immune phase, let that tick pass.
  for(let j=0;j<n&&varianteValido(t);j++)if(!ZE(t,{quiet:true}))break;
 }
 if(t.hp<before){varianteDibuja(t,k,true);varianteNota("pulso",t,{efecto:k,daño:before-t.hp});}
}
function varianteAturde(t){
 if(!t.hp||(!eA&&varianteRitual(t))||pA<(varianteInmunidad.get(t)||0)||t.habilidadAturdido>pA)return;
 const dur=eA ? .65 : 1.4;
 habilidadAplicaControl({perfil:{stun:dur},label:"Ponzoña de Sombra"},t);
 varianteInmunidad.set(t,pA+dur+(eA?8:4));
 varianteNota("parálisis",t,{dur});
}
function varianteTick(){
 if(!variantePrivada)return;
 if((eA||ht)!==varianteEscena||JA!==varianteMapa)varianteReinicio();
 if(!varianteOk()){varianteVivas.clear();return;}
 for(const [t,s] of varianteVivas){
  if(!t.hp){if(s.k==="fuego")variantePropaga(t,s);varianteVivas.delete(t);continue;}
  if(pA>=s.fin){varianteVivas.delete(t);continue;}
  if(variantEnRango(t)&&pA>=s.fxAt){
   s.fxAt=pA+.55;varianteDibuja(t,s.k);
  }
  if(variantEnRango(t)&&s.ticks.length&&pA>=s.ticks[0]){
   s.ticks.shift();variantePulso(t,s.k);
   if(!t.hp&&s.k==="fuego"){variantePropaga(t,s);varianteVivas.delete(t);}
   if(s.k==="veneno"&&s.ticks.length===2)varianteAturde(t);
  }
 }
 const f=Mt;
 if(f?.origin&&(f.montada||!Qt)&&pA<si+.38&&pA>=varianteFxAt){
  const p=f.origin,d=variantesMisticas[varianteActiva];varianteFxAt=pA+.13;
  ct.particles(p.x,p.y,p.z,d.color,2,.32);
 }
}
function variantEnRango(t){return eA?eA.units.includes(t):Jt.includes(t)&&Gs(t.sp.position,W)<14;}
if(variantePrivada){
 const carga=()=>{
  const barra=document.createElement("label");
  barra.id="variantePrivada";barra.style.cssText="position:fixed;z-index:20;top:3.4rem;left:8px;display:flex;gap:5px;align-items:center;padding:5px;background:#171227ed;color:#f1eaff;border:1px solid #916baa;border-radius:6px;font:12px system-ui";
  barra.textContent="Báculo de prueba • ";
  const s=document.createElement("select");s.id="varianteArma";s.style.cssText="font:inherit;min-height:24px;color:#f6efff;background:#221a32;border:1px solid #8965ab;border-radius:4px;";s.setAttribute("aria-label","Pasiva de ensayo");s.add(new Option("Sin variante",""));
  for(const [k,v] of Object.entries(variantesMisticas))s.add(new Option(v.nombre,k));
  s.addEventListener("change",()=>{if(!s.value||variantesMisticas[s.value]){varianteActiva=s.value;varianteReinicio();}});
  barra.append(s);document.body.append(barra);
 };
 if(document.body)carga();else addEventListener("DOMContentLoaded",carga,{once:true});
 // Read-only inspection for automated tests, on this explicit local preview URL only.
 window.newenVariantes=()=>({varianteActiva,activa:varianteOk(),escena:JA,oponentes:[...varianteVivas].map(([t,s])=>({id:t.id??t.n.id,hp:t.hp,efecto:s.k,cargas:s.cargas,reduccion:varianteFactor(t),stun:t.habilidadAturdido||0})),eventos:varianteTraza.slice()});
}

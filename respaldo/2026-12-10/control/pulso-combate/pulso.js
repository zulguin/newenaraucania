// Presentation only. Game resources, damage and clock are never modified here.
let pulsoActivo=true;
function pulsoReducido(){return matchMedia("(prefers-reduced-motion: reduce)").matches;}
function pulsoGiro(actor,move,age,face){
 if(!pulsoActivo||!actor||pulsoReducido())return 0;
 const recoil=actor.pulsoImpact;
 const q=recoil?Math.max(0,1-(pA-recoil.at)/.21):0;
 let swing=0;
 if(move&&age>=0&&["blade","club","spear","knife","axe"].includes(move.kind)){
   const r=move.release||.17,i=Math.max(r+.04,move.impact||.31);
   if(age<r){const u=Math.min(1,age/r);swing=.145*u*u;}
   else if(age<i){const u=(age-r)/(i-r);swing=.145-.32*u;}
   else if(age<i+.18)swing=-.175*Math.pow(1-(age-i)/.18,2);
 }
 return face*swing-(recoil?.side||0)*.24*q*q;
}
function pulsoContacto(arena,from,to){
 if(!pulsoActivo)return;
 const vp=to.sp.position,ap=from.sp.position,cam=ut.matrixWorld.elements;
 const side=Math.sign((vp.x-ap.x)*cam[0]+(vp.z-ap.z)*cam[2])||1;
 to.pulsoImpact={at:pA,side};
 if(from!==arena.me&&to!==arena.me)return;
 if(pA-(arena.pulsoLast??-5)<.082)return;
 arena.pulsoLast=pA;arena.pulsoCount=(arena.pulsoCount||0)+1;
 if(Rt.state().on&&!pulsoReducido()){
   const color=to===arena.me?0xffaf82:0xffefbb;
   Rt.burst("metal",vp.x,yA(vp.x,vp.z)+1.14,vp.z,.71,.94,color,"fork",side);
   if(tt>=40)ct.particles(vp.x,yA(vp.x,vp.z)+1.06,vp.z,color,4,.64);
 }
 if(Si.enabled()){Si.cue("arenaContact","hit",pA);XI.impact();}
}
function pulsoSonido(t,out,at,noise){
 const snap=t.createBufferSource(),body=t.createOscillator(),g=t.createGain(),grip=t.createGain(),metal=t.createBiquadFilter();
 snap.buffer=noise;metal.type="bandpass";metal.Q.value=.88;
 metal.frequency.setValueAtTime(2180,at);metal.frequency.exponentialRampToValueAtTime(710,at+.043);
 body.type="sine";body.frequency.setValueAtTime(210,at);body.frequency.exponentialRampToValueAtTime(122,at+.082);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.24,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+.055);
 grip.gain.setValueAtTime(.0001,at);grip.gain.exponentialRampToValueAtTime(.11,at+.009);grip.gain.exponentialRampToValueAtTime(.0001,at+.11);
 snap.connect(metal).connect(g).connect(out);body.connect(grip).connect(out);
 snap.start(at);body.start(at);snap.stop(at+.059);body.stop(at+.114);
 snap.onended=()=>{snap.disconnect();metal.disconnect();g.disconnect();};
 body.onended=()=>{body.disconnect();grip.disconnect();};
}

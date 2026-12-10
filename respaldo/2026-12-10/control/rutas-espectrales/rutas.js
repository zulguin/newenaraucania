// Locomotion follows distance actually traveled, not keyboard state or the camera.
// A shared flight controller handles the four real dragon atlases and the rigged Cuélebre.
const rutaAlados=new Set(["arena-dragon","n257Dragon","n257Frost","pirate-dragon","n260Cuelebre"]);
let rutaPaso={id:null,phase:0,pace:0,strength:0,band:"reposo",row:0};
function rutaAndar(m,delta,dt,active){
 if(!active||rutaPaso.id!==m.id)rutaPaso={id:active?m.id:null,phase:0,pace:0,strength:0,band:"reposo",row:0};
 if(!active)return;
 const v=Math.min(15,delta/Math.max(dt,.001));
 const mix=1-Math.exp(-dt*(v>.38?10:13));
 rutaPaso.pace+=(v-rutaPaso.pace)*mix;
 const n=rutaPaso.pace;
 rutaPaso.band=n<.27?"reposo":n<3.0?"paso":n<6.65?"trote":"galope";
 const flight=rutaAlados.has(m.id);
 const goal=flight?(v>.45?Math.min(1,.34+v*.1):0):Math.min(1,n/7.6);
 rutaPaso.strength+=(goal-rutaPaso.strength)*(1-Math.exp(-dt*(goal>rutaPaso.strength?11:8)));
 if(flight){
  if(rutaPaso.strength>.11)rutaPaso.phase=(rutaPaso.phase+dt*6.283*(.72+.67*rutaPaso.strength))%(Math.PI*2);
  else rutaPaso.phase=0;
 }else{
  const stride=Math.max(1.1,(m.stride||3.4)*(rutaPaso.band==="galope"?.83:rutaPaso.band==="trote"?.70:.62));
  rutaPaso.phase=(rutaPaso.phase+delta/stride*6.283)%(Math.PI*2);
 }
}
function rutaAlaFrame(m,cast,normal){
 if(!rutaAlados.has(m.id)||cast||m.cols<4)return normal;
 if(rutaPaso.strength<.19)return 0;
 const frames=[0,1,2,2,1,3,3,0],f=Math.floor(rutaPaso.phase/6.283*8);
 return frames[Math.max(0,Math.min(7,f))];
}
function rutaMonturaShader(m,u,phase,defaultLift){
 if(phase!=="ride"||rutaPaso.id!==m.id)return defaultLift;
 const a=rutaPaso.strength,c=rutaPaso.phase;
 if(m.id==="arena-caballo"){
  u.kind.value=6;u.phase.value=c;u.motion.value=a;
  return Math.max(0,Math.sin(c))*.105*a+Math.max(0,-Math.sin(c))*.029*a;
 }
 if(m.id==="arena-puma"){
  u.kind.value=7;u.phase.value=c;u.motion.value=a;
  return (Math.cos(c*2)*.045-.015)*a;
 }
 if(rutaAlados.has(m.id)){
  if(m.cols===1){u.kind.value=5;u.phase.value=c;u.motion.value=a;}
  return (.10+.10*Math.sin(c))*a;
 }
 return defaultLift;
}

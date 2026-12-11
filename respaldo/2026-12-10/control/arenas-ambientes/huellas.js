 // Biome-specific covers are baked into this same mesh. The anchors and radii
 // come from the existing tactical layout; decoration never changes collision.
 const hueso=0xcab896,oxido=0xa65a4a,cobre=0xbd9760;
 let scenarioBits=0;
 function caja(x,y,z,w,h,d,c,angle=0){
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
   x+u*w*.5*Math.cos(angle)-v*d*.5*Math.sin(angle),z+u*w*.5*Math.sin(angle)+v*d*.5*Math.cos(angle)]);
  const a=pts.map(([p,q])=>[p,y,q]),b=pts.map(([p,q])=>[p,y+h,q]);
  for(let j=0;j<4;j++)quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],c,1-j*.035);
  quad(b[0],b[1],b[2],b[3],c,1.12);
 }
 function escudo(x,y,z,r,kind=0,land=false){
  // Broken heraldic shield: missing edge, raised straps and prominent steel boss.
  const shape=[[-.64,.70],[.58,.72],[.69,.30],[.49,.06],[.58,-.11],[.31,-.63],[0,-.91],[-.53,-.45],[-.71,.02]];
  const f=(p,k=1)=>land?[x+p[0]*r*k,y,z-p[1]*r*k]:[x+p[0]*r*k,y+p[1]*r*k,z];
  const mid=f([0,0]);
  const face=[0x88474c,0x5f7793,0x80624b][kind%3];
  for(let i=0;i<shape.length;i++){
   const j=(i+1)%shape.length;
   tri(mid,f(shape[i],.88),f(shape[j],.88),face,1.17);
   quad(f(shape[i]),f(shape[j]),f(shape[j],.88),f(shape[i],.88),cobre);
  }
  if(land){
   beam([x-.28*r,y+.018,z],[x+.22*r,y+.019,z+.19*r],r*.037,r*.025,0x46393a,4);
   lat(x,y+.015,z,r*.16,r*.12,r*.09,0xc9bc9d,7);
  }else{
   beam([x-.26*r,y-.025,z+.013],[x+.195*r,y+.125*r,z+.014],r*.052,r*.036,0xdbc5a0,5);
   beam([x,y,z+.021],[x,y,z+.089],r*.16,r*.10,0xc0bcad,7);
  }
 }
 function cobertura(c,index){
  loc(c.x-a.x,c.z-a.z);
  const r=c.r, s=index%2?1:-1;
  if(ix===0){
   caja(0,.02,0,r*1.36,.23,r*1.18,stone,.13*s);
   caja(0,.25,0,r*1.27,.48,r*1.10,0x6b6664,.13*s);
   caja(0,.73,0,r*1.40,.15,r*1.14,trim,.13*s);
   const w=r*.62;
   quad([-w,.76,.11],[w,.76,.11],[w*.96,1.52,-.02],[-w*.96,1.59,-.02],0x736b6a);
   tri([-w*.96,1.59,-.02],[w*.96,1.52,-.02],[0,1.80,-.16],trim);
   beam([-.19,1.35,.026],[.19,1.35,.026],.034,.034,cobre,5);
   beam([0,1.06,.055],[0,1.56,.006],.032,.032,cobre,5);
   escudo(s*.34,.63,.57*r,r*.61,index,false);
  }else if(ix===2){
   lat(0,.035,0,r*.91,r*.71,.40,0x534148,6,.37);
   for(let j=0;j<4;j++){
    const t=j*1.57;prism(r*.42*Math.cos(t),.15,r*.40*Math.sin(t),r*.38,1.23+j*.14,j===index?0xa65a42:stone);
   }
   for(let j=0;j<3;j++)beam([-.48+j*.34,.32,.55*r],[-.53+j*.33,.56,.43*r],.023,.037,pale,4);
  }else if(ix===3){
   caja(0,.035,0,r*1.54,.98,r*.89,0x79553e,.1*s);
   caja(.15*s,1.01,-.10,r*1.06,.49,r*.59,0x94724a,-.12*s);
   for(let j=-2;j<=2;j++)caja(j*r*.25,.16,r*.43,r*.039,.70,r*.034,0x543c30,.08*s);
   beam([-.63*r,.23,.47*r],[.63*r,.92,.47*r],.064,.064,0xa88153,4);
   beam([-.65*r,.93,.48*r],[.65*r,.93,.48*r],.054,.053,trim,5);
  }else if(ix===4){
   caja(0,.035,0,r*1.50,.27,r*1.10,0x4c7776,.24*s);
   caja(-.12*s,.305,0,r*1.15,.72,r*.90,0x7f9a88,.24*s);
   caja(-.22*s,1.025,-.08,r*.78,.35,r*.60,0x536d73,.21*s);
   for(let j=0;j<3;j++){
    const x=s*(.50+j*.085)*r;
    beam([x,.22,.37*r],[x+.07,.51+j*.09,.49*r],.059,.036,j%2?0xd99a76:0xb97871,5);
    beam([x+.07,.48+j*.09,.48*r],[x-.04,.69+j*.09,.53*r],.037,.008,0xe6a486,5);
   }
  }else if(ix===5){
   caja(0,.04,0,r*1.45,.68,r*1.09,stone,.11*s);
   caja(0,.72,0,r*1.50,.18,r*1.18,trim,.11*s);
   caja(s*.16,.90,-.08,r*.93,.43,r*.79,0x555e6a,.16*s);
   beam([-.62*r,1.29,.024],[.72*r,1.29,.024],.213,.162,trim,4);
   beam([.70*r,1.29,.025],[.88*r,1.35,.025],.16,.012,pale,5);
   for(let j=-2;j<=2;j++)beam([j*r*.21,.27,.61*r],[j*r*.21,.52,.62*r],.032,.025,0xe8904f,4);
  }else if(ix===6){
   caja(0,.04,0,r*1.52,1.12,r*.95,0x655d5b,.17*s);
   caja(0,1.16,0,r*1.60,.17,r*1.02,trim,.17*s);
   for(const k of [-1,1])caja(k*.43*r,1.34,0,r*.50,.27,r*.88,stone,.17*s);
   escudo(s*.07,.87,.51*r,r*.72,index,false);
  }else if(ix===7){
   lat(0,.04,0,r*.93,r*.74,.21,0x4b6e83,7,.29);
   for(let j=0;j<4;j++){
    const t=(j+.2)*1.57;
    prism(.41*r*Math.cos(t),.15,.40*r*Math.sin(t),r*.33,.95+j*.19,j===index%4?pale:accent);
   }
  }else if(ix===8){
   caja(0,.035,0,r*1.54,.30,r*1.08,stone,.16*s);
   caja(0,.335,0,r*1.33,.52,r*.87,0x685c83,.16*s);
   caja(0,.855,0,r*1.51,.17,r*1.04,trim,.16*s);
   const y=1.029;
   quad([0,y,-.32*r],[.36*r,y,0],[0,y,.33*r],[-.36*r,y,0],0xebb9e9);
   beam([-.39*r,.53,.43*r],[.41*r,.53,.48*r],.029,.029,0x9e88b7,4);
   prism(s*.12,1.029,.028,r*.27,.46,0xa982bb);
  }
  scenarioBits++;
 }
 for(const [i,c] of a.cover.entries())cobertura(c,i);
 function restos(dx,dz,ang,index,full=true){
  loc(dx,dz);
  const base=ty;
  const f=(x,y,z)=>{
   const x1=x*Math.cos(ang)-z*Math.sin(ang),z1=x*Math.sin(ang)+z*Math.cos(ang);
   return [x1,y+yA(tx+x1,tz+z1)-base,z1];
  };
  const se=(a,b,r1,r2,col)=>beam(f(...a),f(...b),r1,r2,col,5);
  const triR=(a,b,c,col)=>tri(f(...a),f(...b),f(...c),col);
  if(full){
   triR([-.32,.025,-.2],[.34,.030,-.2],[.19,.03,.52],index%2?0x4f5678:0x713a46);
   triR([-.32,.025,-.2],[.19,.03,.52],[-.42,.04,.44],index%2?0x404862:0x563843);
   se([0,.11,-.56],[0,.095,.27],.053,.047,hueso);
   const h=f(0,.075,-.64);lat(h[0],h[1],h[2],.15,.17,.12,hueso,9);lat(h[0],h[1]+.12,h[2],.171,.086,.091,0xe2cba5,9);
   for(const d of [-1,1]){
    se([d*.067,.171,-.76],[d*.067,.181,-.795],.042,.043,0x362e32);
    se([d*.08,.106,-.63],[d*.079,.117,-.78],.02,.02,0x9c835f);
    se([d*.12,.1,-.37],[d*.38,.078,-.07],.050,.043,hueso);
    se([d*.38,.078,-.07],[d*.56,.058,.25],.047,.040,0xc5a980);
    se([d*.155,.1,.19],[d*.30,.074,.58],.058,.048,hueso);
    se([d*.30,.074,.58],[d*.24,.05,1.02],.045,.041,0xd8bc91);
    se([d*.24,.05,1.02],[d*.34,.06,1.15],.039,.037,0xbfa487);
    for(let j=0;j<5;j++){
     const z=j*.099-.337,r=(.219-j*.019)*d;
     se([0,.148,z],[r,.115,z+.034],.021,.026,hueso);
     se([r,.115,z+.034],[r*.82,.086,z+.067],.024,.017,0xcfb391);
    }
   }
  }
  const shield=f(full?.67:-.32,.102,full?.25:.11);escudo(shield[0],shield[1],shield[2],full?.53:.61,index,true);
  se([-.65,.075,.08],[-.77,.075,-.4],.029,.035,0xa58764);
  se([-.80,.075,-.47],[-.86,.080,-.70],.051,.012,0xa8aab2);
  se([-.56,.077,-.44],[-.90,.077,-.40],.029,.025,cobre);
  se([.30,.06,.31],[.55,.065,.59],.031,.024,0xab8058);
  se([.63,.065,.63],[.79,.055,.82],.038,.019,0x896347);
  scenarioBits++;
 }
 if(ix===0){
  restos(-.49*a.rx,.71*a.rz,-.35,0);
  restos(.48*a.rx,.66*a.rz,.92,1);
  restos(.53*a.rx,-.55*a.rz,1.5,2);
  restos(-.59*a.rx,-.24*a.rz,-.5,1,false);
 }else if(ix===6){
  restos(-.54*a.rx,.63*a.rz,-.60,1,false);
  restos(.57*a.rx,.63*a.rz,.96,0,false);
  restos(-.73*a.rx,-.14*a.rz,.70,2,false);
 }

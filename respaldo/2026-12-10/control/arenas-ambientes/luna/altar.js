  if(ix===8){
   // Altar lunar: sculpted steps/supports stay inside the original solid disc.
   lat(0,.432,0,.94,.89,.103,0x303249,12,.26,.91);
   lat(0,.535,0,.88,.84,.097,0x524867,12,.26,.91);
   lat(0,.632,0,.85,.77,.101,0x38364f,12,.26,.91);
   for(let j=0;j<5;j++){
    const t=.25+j*Math.PI*2/5,s=Math.sin(t),c=Math.cos(t);
    const A=[c*.64,.70,s*.55], B=[c*.59,1.01,s*.53];
    beam(A,B,.091,.073,0x766c8d,4);
    beam(B,[c*.51,1.08,s*.46],.074,.098,0xac9aaf,4);
   }
   lat(0,1.03,0,.72,.73,.096,0x735778,12,.24,.90);
   lat(0,1.126,0,.734,.69,.047,0xb392aa,12,.24,.90);
   lat(0,1.174,0,.612,.579,.021,0x534971,12,.24,.90);
   ann(0,1.200,0,.61,.035,0x9a8bb7,22);
   for(let k=0;k<10;k++){
    const t=k*Math.PI/5;
    const f=(d,r)=>[r*Math.cos(d),1.204,r*Math.sin(d)*.9];
    tri(f(t-.14,.45),f(t,.54),f(t+.14,.45),0xb8a3c2,.77);
   }
   // Lavender oblation stone. Deliberately subdued; gold strike warnings dominate.
   prism(0,1.21,0,.215,.61,0xaa7dac);
   const bowl=(x,z)=>[x,1.204,z*.9];
   for(const dir of [-1,1])for(let k=0;k<5;k++){
    const t=(k+.32)*.143+.11,r=.32+.041*k;
    const A=[dir*Math.sin(t)*r,Math.cos(t)*r],B=[A[0]*1.19,A[1]*1.19];
    quad(bowl(A[0]-.012,A[1]),bowl(A[0]+.012,A[1]),bowl(B[0]+.010,B[1]),bowl(B[0]-.010,B[1]),0xa8b8e5,.96);
   }
   for(const side of [-1,1]){
    beam([side*.36,.74,.54],[side*.34,1.09,.58],.026,.021,0x9076a3,4);
    beam([side*.69,.28,.59],[side*.55,.51,.60],.022,.017,0x937697,4);
   }
   // Stone crescent emblem carved in the forward face, not a gameplay area marker.
   const curve=(theta)=>[.24*Math.cos(theta),.847+.203*Math.sin(theta),.627];
   for(let j=0;j<9;j++){
    const t=.77+(5.50-.77)*j/9,u=.77+(5.50-.77)*(j+1)/9;
    const inner=q=>[.102+.174*Math.cos(q),.859+.136*Math.sin(q),.629];
    quad(curve(t),curve(u),inner(u),inner(t),0xa8a4cf,.94);
   }
  }else if(ix===2||ix===7){

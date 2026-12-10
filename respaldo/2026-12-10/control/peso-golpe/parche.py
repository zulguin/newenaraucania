from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-cara-a-cara','newen-prueba-peso-golpe')
one('Wk={m_h:"macana",c_h:"arpon",b_h:"baston"};','''Wk={m_h:"macana",c_h:"arpon",b_h:"baston"};
// Cacu plants her stance; hands and staff use this same skeletal pose.
const cacuBastonApoyo={
 grip:[[0,0],[-11,-11],[-20,-25],[-18,-35],[14,-32],[31,-24],[13,-13],[0,0]],
 tilt:[0,-.18,-.43,-.49,.86,1.03,.57,0],
 body:[0,-3,-10,-13,12,14,6,0],
 dip:[0,2,8,14,9,4,3,0],
 step:[0,0,0,0,0,0,0,0]
};
let muestraPesoAtaque=null;''')
one('C=U&&Wk[t]===A?qk[A]:null,S=C||qp[A]', '''C=U&&A==="baston"&&t==="b_f"&&!l?cacuBastonApoyo:U&&Wk[t]===A?qk[A]:null,S=C||qp[A]''')
one('const close=!Qt&&a<.12','const close=!Qt&&a<.12')
one('L),$=Xc({row:Y,col:V,face:St,low:tt<40,t:pA,weaponOverride:d,lookMotion:D,angle:anguloRumbo(vt.view)});','''L);
 muestraPesoAtaque=null;
 if(Y===2&&!eA&&!it&&!_i&&B>0&&Number.isFinite(Q)){
  if(G==="b_f"&&Xo(G)&&ii.weapon&&!ji){
   D.pose=Q<B?Q*3.99/B:Math.min(7,4+(Q-B)*3/Math.max(.28,U-B+.22));
   muestraPesoAtaque={tipo:"baston",pose:D.pose,phase:Q<B?"apoyo":Q<U?"pulso":"recuperación",
    dip:qi(cacuBastonApoyo.dip,Math.round(D.pose*2)/2),foot:qi(cacuBastonApoyo.step,Math.round(D.pose*2)/2)};
  }else if(G==="english_f"&&ii.weapon&&k?.kind==="shot"&&!k.barrage){
   const age=Q-B,braced=age<0?be.smoothstep(Q,0,B):0;
   const settle=Math.max(0,age-.04);
   const kick=age>=0&&age<.27?Math.exp(-settle*14)*Math.cos(settle*16):0;
   // Same ground pivot, distinct short kick and settle. No changes to shot clock or target.
   It.tilt=-St*(.046*braced+.214*kick);
   It.bob-=.028*braced;
   muestraPesoAtaque={tipo:"disparo",phase:age<0?"apoyo":age<.095?"retroceso":"recuperación",kick,tilt:It.tilt};
  }
 }
 let $=Xc({row:Y,col:V,face:St,low:tt<40,t:pA,weaponOverride:d,lookMotion:D,angle:anguloRumbo(vt.view)});''')
one('testRumboInput:(dx,dz)=>','testPesoAtaque:()=>muestraPesoAtaque,testRumboInput:(dx,dz)=>')
out.write_bytes(s.encode())

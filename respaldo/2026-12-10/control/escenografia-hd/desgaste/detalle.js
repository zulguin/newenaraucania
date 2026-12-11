 // Battered shield geometry: inlaid heraldry, rivets, double rim, gouges.
 // All parts remain in the existing patio vertex batch.
 function escudoGastado(x,y,z,r,kind,land){
  const save=desgaste;desgaste=2;
  const shape=[[-.68,.63],[-.39,.74],[.04,.68],[.53,.72],[.71,.41],[.67,.22],[.50,.07],[.61,-.10],[.46,-.46],[.20,-.72],[0,-.89],[-.37,-.68],[-.66,-.36],[-.73,.17]];
  const p=kind%3, enamel=[0x693038,0x3f5666,0x67513d][p],bright=[0xac6260,0x7896a5,0x9b805d][p];
  const rim=ix===0?0xa18a67:0xb6a790, warm=0x694b38;
  const at=(u,v,d=.0)=>land?[x+u*r,y+d*r,z-v*r]:[x+u*r,y+v*r,z+(d+.10)*r];
  const q=(U,V,W,X,c,l=1)=>quad(at(...U),at(...V),at(...W),at(...X),c,l);
  const T=(U,V,W,c,l=1)=>tri(at(...U),at(...V),at(...W),c,l);
  const line=(u,v,U,V,w,c,d=.107)=>{
   const dx=U-u,dy=V-v,k=w/(Math.hypot(dx,dy)||1),a=-dy*k,b=dx*k;
   q([u+a,v+b,d],[U+a,V+b,d],[U-a,V-b,d],[u-a,v-b,d],c);
  };
  const dark=0x352a2a;
  for(let j=0;j<shape.length;j++){
   const [u,v]=shape[j],[U,V]=shape[(j+1)%shape.length],facet=j%3;
   q([u,v,-.044],[U,V,-.044],[U,V,.025],[u,v,.025],dark);
   q([u,v,.025],[U,V,.025],[U*.897,V*.897,.064],[u*.897,v*.897,.064],facet===0?warm:rim,facet===1?1.18:1.03);
   q([u*.897,v*.897,.064],[U*.897,V*.897,.064],[U*.838,V*.838,.079],[u*.838,v*.838,.079],0x76674d,facet===1?1.06:.89);
   T([0,0,.103],[u*.838,v*.838,.079],[U*.838,V*.838,.079],j%4===2?bright:enamel,j%4===2?.73:1.20);
   if(j%2===0){
    const a=(u+U)*.465,b=(v+V)*.465,m=.035;
    T([a-m,b,.077],[a,b+m,.091],[a+m,b,.077],0xd3c098);
    T([a-m,b,.077],[a,b-m,.077],[a+m,b,.077],0x8d7860);
   }
  }
  // Quiet emblems drawn as geometry, not labels pasted on a shield.
  desgaste=3;
  line(0,.43,0,-.54,.043,bright);
  line(-.34,.23,.34,.23,.039,bright);
  if(ix===6){line(-.31,-.18,0,-.34,.028,bright);line(0,-.34,.31,-.18,.028,bright);}
  desgaste=2;
  for(let i=0;i<7;i++){
   const u=.46*Math.sin(i*2.74+.4),v=.50*Math.sin(i*1.83+1.31),l=.078+.044*(i%3);
   line(u,v,u+l,v-.054-l*.34,.011,dark,.109);
   line(u+.007,v-.017,u+l+.007,v-.071-l*.34,.004,0xc1a587,.112);
  }
  // Dark steel umbo with brighter bevel and narrow top glint.
  if(land){
   lat(x,y+.09*r,z,.155*r,.125*r,.043*r,0x6e6767,10,.15);
   lat(x,y+.133*r,z,.128*r,.048*r,.084*r,0xc1bab0,10,.15);
  }else{
   beam(at(0,0,.105),at(0,0,.180),.149*r,.142*r,0x675f5b,10);
   beam(at(0,0,.181),at(0,0,.264),.138*r,.043*r,0xbbbbb4,10);
   line(-.06,.055,.04,.085,.013,0xdcd6bb,.263);
  }
  desgaste=save;
 }
 // Small dented cuirass on a stand within an existing cover radius.
 function corazaGastada(x,y,z,s,kind){
  const save=desgaste;desgaste=2;
  const at=(u,v,d)=>[x+s*u,y+s*v,z+s*d];
  const plate=(A,B,C,D,c,l=1)=>quad(at(...A),at(...B),at(...C),at(...D),c,l);
  const fan=(A,B,C,c,l=1)=>tri(at(...A),at(...B),at(...C),c,l);
  const metal=kind?0x777678:0x887962, highlight=kind?0xbcb8af:0xc0a181, shade=0x383138;
  const edge=[[-.46,.42,.005],[-.36,.64,.024],[-.22,.66,.026],[-.10,.53,.036],[.11,.53,.034],[.22,.65,.018],[.41,.59,.013],[.47,.33,.014],[.30,.04,.018],[.25,-.30,.021],[-.24,-.30,.019],[-.35,-.03,.005]];
  const middle=[0,.14,.175];
  for(let i=0;i<edge.length;i++){
   const a=edge[i],b=edge[(i+1)%edge.length], inward=e=>[e[0]*.88,e[1]*.93+.010,e[2]+.020];
   fan(middle,inward(a),inward(b),i%3===1?highlight:metal,i%4===1?.91:1.13);
   plate(a,b,inward(b),inward(a),i%4===1?shade:highlight,.94);
  }
  for(let k=0;k<3;k++){
   const v=-.25+k*.124,w=.25+(k===2?.05:0);
   plate([-w,v,.054],[w,v,.054],[w-.022,v+.052,.073],[-w+.022,v+.052,.073],0xa0937f,.96);
   plate([-.061,v+.008,.10],[.061,v+.008,.10],[.057,v+.048,.10],[-.057,v+.048,.10],0xc6ad82,.99);
  }
  for(const [u,v] of [[-.30,.46],[.31,.49],[-.28,.24],[.24,.22]]){
   fan([u-.033,v,.113],[u,v+.035,.126],[u+.033,v,.113],0xd5b68a);
   fan([u-.033,v,.113],[u,v-.026,.107],[u+.033,v,.113],0x765540);
  }
  const scratch=(u,v,l)=>{fan([u,v,.161],[u+l,v-.092,.161],[u+l*.72,v-.081,.161],shade);fan([u,v-.011,.163],[u+l,v-.1,.163],[u+l*.81,v-.115,.163],highlight);};
  scratch(-.29,.30,.16);scratch(.09,.42,.18);scratch(.05,.04,.18);
  desgaste=save;
 }

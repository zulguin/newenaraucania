// Estrella Errante v2 · visual only. Collision, movement, save and drops do not change.
let estrellaSombraV2=null,estrellaSombraJefaV2=null;
function estrellaAlzadaV2(f,j){
 if(f?.id!==estelarId||!j.showMount)return 0;
 const transition=j.phase==="ride"?1:j.phase==="up"?be.smoothstep(j.progress,.22,.94):1-be.smoothstep(j.progress,.12,.84);
 const move=be.smoothstep(pasoEstrellaV2(),0,4.8);
 return transition*(1.03+.06*move+.055*Math.sin(pA*3.6));
}
function pasoEstrellaV2(){return qt.length();}
function estrellaSombraCrearV2(){
 const c=document.createElement("canvas");c.width=c.height=64;
 const x=c.getContext("2d"), g=x.createRadialGradient(32,32,2,32,32,30);
 g.addColorStop(0,"rgba(16,12,35,.84)");g.addColorStop(.37,"rgba(25,19,49,.66)");g.addColorStop(.70,"rgba(41,31,73,.34)");g.addColorStop(1,"rgba(75,63,115,0)");
 x.fillStyle=g;x.fillRect(0,0,64,64);
 const map=new ce(c);map.colorSpace=Ut;
 const plane=new ot(vE,new Ht({map,opacity:.84,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 plane.rotation.x=-Math.PI/2;plane.renderOrder=1;plane.visible=false;te.add(plane);return plane;
}
function estrellaSombraPonerV2(s,x,z,w,h){
 s.position.set(x,yA(x,z)+.145,z);
 s.scale.set(w,h,1);
 s.rotation.z=.29;
 s.visible=true;
}
function estrellaSombraPasoV2(){
 const player=jt.showMount&&Bi().id===estelarId;
 if(player){Eo.visible=false;estrellaSombraV2??=estrellaSombraCrearV2();estrellaSombraPonerV2(estrellaSombraV2,W.x,W.z,VA.scale.x*.90,1.60);estrellaSombraV2.material.opacity=jt.phase==="ride"?.86:.72;}
 else if(estrellaSombraV2?.visible){estrellaSombraV2.visible=false;if(!eA)Eo.visible=true;}
 const actor=Jt.find(t=>t.estelar&&t.tabla?.visible&&t.sp.visible);
 if(actor){estrellaSombraJefaV2??=estrellaSombraCrearV2();const p=actor.sp.position;estrellaSombraPonerV2(estrellaSombraJefaV2,p.x,p.z,actor.tabla.scale.x*.89,1.49);}
 else if(estrellaSombraJefaV2)estrellaSombraJefaV2.visible=false;
}

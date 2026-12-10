from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 if s.count(a)!=1:raise ValueError((a[:90],s.count(a)))
 s=s.replace(a,b,1)
one('newen-prueba-marcha-escoltas','newen-prueba-marcha-atuendos')
one('function marcaEscolta(actor){','''function marcaMantoTela(air){
 const c=document.createElement("canvas");c.width=96;c.height=128;
 const g=c.getContext("2d"),p=g.createLinearGradient(7,10,82,115);
 p.addColorStop(0,air?"#cfdfd2":"#438e93");
 p.addColorStop(.54,air?"#557b73":"#1e555e");
 p.addColorStop(1,air?"#273d43":"#102738");
 g.beginPath();g.moveTo(65,8);g.quadraticCurveTo(44,17,27,15);g.quadraticCurveTo(31,49,12,76);
 g.lineTo(6,air?105:114);g.quadraticCurveTo(28,103,40,119);g.lineTo(56,air?109:120);
 g.quadraticCurveTo(66,90,82,80);g.quadraticCurveTo(70,55,77,20);
 g.closePath();g.fillStyle=p;g.fill();g.strokeStyle=air?"#e5e5c2":"#9be7dc";g.lineWidth=3;g.stroke();
 g.strokeStyle=air?"#d1dcb2":"#6ccdc9";g.lineWidth=1.8;
 for(let i=0;i<3;i++){
  g.beginPath();
  if(air){g.moveTo(17+7*i,100);g.quadraticCurveTo(33+4*i,96-6*i,62-i,66+5*i);g.lineTo(67-i,59+5*i);}
  else{g.moveTo(15,90+i*5);g.quadraticCurveTo(26,79+i*5,39,88+i*5);g.quadraticCurveTo(49,94+i*4,62,70+i*4);}
  g.stroke();
 }
 g.fillStyle=air?"#e0e6cf":"#a4f4e4";g.beginPath();if(air){g.moveTo(47,57);g.quadraticCurveTo(41,42,61,31);g.quadraticCurveTo(65,48,47,57);}else{g.moveTo(50,34);g.lineTo(59,46);g.lineTo(49,58);g.lineTo(42,47);}g.closePath();g.fill();
 const tex=new ce(c);tex.colorSpace=Ut;tex.generateMipmaps=false;tex.minFilter=et;tex.needsUpdate=true;return tex;
}
function marcaTraje(actor,visible){
 if(!visible){if(actor.marcaManto)actor.marcaManto.visible=false;return;}
 const escort=marcaEscolta(actor);if(!escort)return;
 if(!actor.marcaManto){
  const map=marcaMantoTela(escort.profile==="marcaCierzo");
  const s=new Vt(new wt({map,transparent:true,alphaTest:.12,toneMapped:false,depthWrite:false}));
  s.center.set(.65,.94);s.userData.disposable=map;ht.add(s);actor.marcaManto=s;
 }
 const p=actor.sp.position,h=actor.sp.scale.y,s=actor.marcaManto,side=actor.heading<0?-1:1,C=ut.matrixWorld.elements;
 s.visible=true;
 s.position.set(p.x-C[0]*side*h*.135-C[8]*.15,p.y+h*.765-C[9]*.15,p.z-C[2]*side*h*.135-C[10]*.15);
 s.scale.set(h*.48,h*.60,1);
 s.material.map.repeat.x=side;s.material.map.offset.x=side<0?1:0;
 s.material.rotation=side*(.08+.09*Math.sin(pA*4+(actor.stride||0)*2));
}
function marcaEscolta(actor){''')
one('if(!show){if(t.marcaRing)t.marcaRing.visible=false;','if(!show){marcaTraje(t,false);if(t.marcaRing)t.marcaRing.visible=false;')
one(' if(escort){\n  if(!t.marcaInsignia)', ' if(escort){\n  marcaTraje(t,true);\n  if(!t.marcaInsignia)')
one('warning:a.warning?.plan.shape??null,caption:', 'manto:!!a.marcaManto?.visible,warning:a.warning?.plan.shape??null,caption:')
out.write_bytes(s.encode())

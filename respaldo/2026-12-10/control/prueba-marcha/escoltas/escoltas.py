from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 if s.count(a)!=1:raise ValueError((a[:95],s.count(a)))
 s=s.replace(a,b,1)
one('newen-prueba-marcha-posicion','newen-prueba-marcha-escoltas')
one('Br={mordida:', '''Br={
 marcaCisterna:di("disc","Brote de la cisterna",0x68e9e4,3.55,1.15,1.12,11,"agua"),
 marcaCierzo:di("lane","Filo de viento",0xb2edb5,4.75,.53,1.08,15,"wind"),
 mordida:''')
one('function marcaFlanco(actor,dt){','''const marcaEscoltas={
 aljibe:{name:"Custodio de la Cisterna",profile:"marcaCisterna",color:0x79d7e5,tint:[.75,1,.96]},
 ciudadela:{name:"Vigía del Cierzo",profile:"marcaCierzo",color:0x9adeb2,tint:[.84,1,.79]}
};
function marcaEscolta(actor){
 return marcaRol(actor)==="guardia"?marcaEscoltas[marcaExpedicion.id]:null;
}
function marcaFlanco(actor,dt){''')
one('if(!show){if(t.marcaRing)t.marcaRing.visible=false;return;}','''if(!show){if(t.marcaRing)t.marcaRing.visible=false;if(t.marcaInsignia)t.marcaInsignia.visible=false;return;}''')
one(' m.material.color.setHex(t.warning?0xffb161:role==="jefe"?0xffd784:0x79d7e5);',''' const escort=marcaEscolta(t);
 m.material.color.setHex(t.warning?0xffb161:role==="jefe"?0xffd784:escort?.color??0x79d7e5);
 if(escort){
  if(!t.marcaInsignia){
   t.marcaInsignia=Pg(escort.name,escort.color,3.0);ht.add(t.marcaInsignia);
   t.n.label=escort.name;
  }
  t.marcaInsignia.visible=Math.hypot(p.x-W.x,p.z-W.z)<7;
  t.marcaInsignia.position.set(p.x,p.y+t.sp.scale.y+.42,p.z);
  if(t.hit<=0)t.sp.material.color.setRGB(...escort.tint);
 }''')
one('let i=t.n,a=t.beast,o=t.sp.position,s=Br[i.profile];if(i.bestiary==="dragonA"', '''let i=t.n,a=t.beast,o=t.sp.position,escolta=marcaEscolta(t),s=Br[escolta?.profile??i.profile];if(i.bestiary==="dragonA"''')
one('i.profile;t.lastPlan=hm(B,o,W,t.topo?false:t.pirate?Q===1:c)', '''(escolta?.profile??i.profile);t.lastPlan=hm(B,o,W,t.topo?false:t.pirate?Q===1:c)''')
one('warning:a.warning?.plan.shape??null,danger:', 'warning:a.warning?.plan.shape??null,caption:a.warning?.plan.caption??null,label:a.n.label,danger:')
one('testMarcaStress:()=>{','testMarcaStress:(modo)=>{')
one(' const x=boss.sp.position.x,z=boss.sp.position.z;\n W.set(x-2.9', ''' if(modo==="guardia"){
  const g=guard.sp.position;
  W.set(g.x-2.3,yA(g.x-2.3,g.z),g.z);qt.set(0,0,0);
  return true;
 }
 const x=boss.sp.position.x,z=boss.sp.position.z;
 W.set(x-2.9''')
out.write_bytes(s.encode())

from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:]);b=src.read_bytes()
assert sha256(b).hexdigest()=="63823052d58c39c509fcd1b49bd19221951e6d13bf4a2453f7e86ec8630767d3"
s=b.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one("const arenaSec=120;",Path(__file__).with_name("biomas.js").read_text()+"\nconst arenaSec=120;")
start=s.index("function up(t,A)");end=s.index("function BK(t,A)",start)
s=s[:start]+"function up(t,A){return arenaBiomas[kp.indexOf(t)*3+A][1]}"+s[end:]
one('<option value="0">Piedra del Duelo</option><option value="1">Cripta del Espejo</option><option value="2">Foso de las Brasas</option>', '<option value="0">Osario de los Caídos</option><option value="1">Cueva del Espejo</option><option value="2">Foso del Volcán</option>')
one('["subsoil-3","frost","pacha_cover","Cristal resonante"','["subsoil-3","water","sc_agua","Cristal resonante"')
one('["subsoil-5","fire","sc_volcan","Cadena de cenizas","Deja caer brasas en el círculo", "hit",.06,-.11,0xff9269,"✹"]','["subsoil-5","cave","rose_cover","Cadena arcana","Descarga energía en el círculo", "hit",.06,-.11,0xc18bff,"✹"]')
one('arenaTacSetup(n),arenaAddMechanism(n),','arenaTacSetup(n),arenaBioStart(n),arenaAddMechanism(n),')
one('["feria-original","mercado-original","boss"].includes(s.id)&&FR(s,t,A)', 'JA!==xi&&["feria-original","mercado-original","boss"].includes(s.id)&&FR(s,t,A)')
one('arenaAddMechanism(n),uK(n,a.t),','arenaAddMechanism(n),')
one('A.guest||(A.me.hp=fA);arenaMechanismTick(A);','A.guest||(A.me.hp=fA);arenaBioTick(A);arenaMechanismTick(A);')
one('function ck(t){if(t)for(let A of t.units)A.painter?.destroy()}','function ck(t){if(t){arenaBioClear(t);for(let A of t.units)A.painter?.destroy()}}')
one('reboundUntil:t.reboundUntil||0,mechanism:', 'reboundUntil:t.reboundUntil||0,rayo:t.rayo?{idx:t.rayo.idx,until:t.rayo.until,flash:t.rayo.flash}:null,mechanism:')
one('if(A.mechanism&&t.mechanism)', 'arenaRayoRead(A,t.rayo);if(A.mechanism&&t.mechanism)')
one('let txt=a.outcome?"":!m.alarm', 'let txt=a.outcome?"":a.rayo?.until>pA?"⚡ ¡Rayo! Sal del círculo":!m.alarm')
one('const {d,size,layout,exit}=arenaCover,art=window.__newenTourArt||{},img=art[d[2]]||art.sc_valle;', '''const {d,size,layout,exit}=arenaCover,art=window.__newenTourArt||{},bio=arenaBiomas[kp.indexOf(size)*3+layout],img=arenaBioGround(bio).userData.cover.toDataURL("image/jpeg",.76);''')
one('delete a.dataset.arenaVariant;return false;', 'delete a.dataset.arenaVariant;a.style.removeProperty("--load-gold");return false;')
one('a.dataset.arenaTheme=d[1];','a.dataset.arenaTheme=d[1];a.style.setProperty("--load-gold",bio[4]);')
one('d[9]+"  "+d[3]+" · "+d[4]+" · 2 min";','d[9]+"  "+bio[6]+" · "+d[3]+" · 2 min";')
one('testArenaLab:(op)=>{','''testArenaBio:(op)=>{
 const a=eA,h=a?.rayo;if(!da||!a?.bioma)return null;
 if(h&&!a.guest){
  if(op==="prep"){
    for(const u of a.units){u.hp=100;if(u!==a.me){u.mode="remote";u.pending=null;u.velocity.set(0,0,0);}}
    fA=100;h.next=pA+.05;
  }
  if(op==="targets"){
    const [x,z]=arenaRayoCenter(a,h);
    const move=(v,x,z)=>v.set(x,yA(x,z),z);
    move(W,x,z);qt.set(0,0,0);at.x=at.y=0;Mt=null;
    move(a.units.find(u=>u.team!==a.me.team).sp.position,x+.55,z);
    move(a.units.filter(u=>u.team!==a.me.team)[1].sp.position,x+2.8,z);
  }
  if(op==="exitCircle"){const [x,z]=arenaRayoCenter(a,h);W.set(x-2.65,yA(x-2.65,z),z);}
 }
 if(op==="draw"){Gp();ho.render(te,ut);}
 return {theme:a.bioma[0],name:a.bioma[1],props:a.biomaMeshes.length,cover:a.cover.length,clock:arenaRoundNow(a),
  time:pA,idx:h?.idx,count:h?.count,until:h?.until,warning:h?.warn.visible,beam:h?.beam.visible,affected:h?.affected,
  hp:a.units.map(u=>[u.id,u.hp]),toast:q("arenaFieldStatus").textContent};
 },testArenaLab:(op)=>{''')
out.write_bytes(s.encode())

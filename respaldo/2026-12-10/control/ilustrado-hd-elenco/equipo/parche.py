from pathlib import Path
from sys import argv
src,out=map(Path,argv[1:3])
s=src.read_text()
def ins(a,b):
 global s
 if s.count(a)!=1:raise SystemExit(f"Ancla ambigua o faltante: {a}")
 s=s.replace(a,b,1)
ins("const clampTone=(n,a,b)=>",Path(__file__).with_name("equipo.js").read_text()+"\nconst clampTone=(n,a,b)=>")
ins(" c.putImageData(map,0,0);return canvas;"," newenEquipoHD.tune(map,source,id,'weapon');\n c.putImageData(map,0,0);return canvas;")
ins(" c.drawImage(colonShotgunCanvas,0,0);"," c.drawImage(newenEquipoHD.asset(colonShotgunCanvas,'escopeta','weapon'),0,0);")
ins("  if(owner===\"spanish_h\")newenLectura.colono(image,original,pose,owner,id);","  if(owner===\"spanish_h\")newenLectura.colono(image,original,pose,owner,id);\n  if(wing||!body)newenEquipoHD.tune(image,original,id,wing?'wing':'armor',pose);")
ins("  p.putImageData(image,0,0);\n  finish.set(key,cv);", "  newenEquipoHD.tune(image,original,id,'armor');\n  p.putImageData(image,0,0);\n  finish.set(key,cv);")
ins("c.drawImage(cape.image,x-w*.55-4,y-3,w,h);","c.drawImage(newenEquipoHD.asset(cape.image,'capa','cape'),x-w*.55-4,y-3,w,h);")
ins("c.drawImage(shield.image,-216*shield.pivote[0]*k,","c.drawImage(newenEquipoHD.asset(shield.image,'escudo','shield'),-216*shield.pivote[0]*k,")
ins("c.drawImage(variant.image,sourceX-216*variant.pivote[0],","c.drawImage(newenEquipoHD.asset(variant.image,weapon,'weapon'),sourceX-216*variant.pivote[0],")
ins(" pass('#162831',13);pass(metal,9.5);pass('#adb58a',2.7);"," pass('#162831',13);pass(metal,9.5);pass('#adb58a',2.7);\n if(newenEquipoHD.active){ for(const [y,f] of [[top,-1],[bot,1]]){limbs(y,f);c.strokeStyle=biobio?'#e8c3a386':'#d7eee689';c.lineWidth=1.15;c.setLineDash([1.1,5.2,5.7,7.1]);c.stroke();}c.setLineDash([]);}")
# Native illustrated equipment layers, including colored animated wings.
ins("i?(el(t,i,e),!0):!1}var Lp","i?(el(t,window.NewenEquipoHD.asset(i,A,'wing'),e),!0):!1}var Lp")
ins("return Np(p,newenLectura.mapuche(r,t,A),m,hr,Ja,{low:E})","let source=newenLectura.mapuche(r,t,A);if(!A.startsWith('base'))source=window.NewenEquipoHD.asset(source,A,'armor',al(ta.heroes[t].base));return Np(p,source,m,hr,Ja,{low:E})")
ins("hh(t,s.bioBack.image,s.bioBack,L*.14", "hh(t,window.NewenEquipoHD.asset(s.bioBack.image,'capa','cape'),s.bioBack,L*.14")
ins("||el(t,K,F)}else K?.naturalWidth&&hh(t,K,w,L*.14", "||el(t,window.NewenEquipoHD.asset(K,'alas','wing'),F)}else K?.naturalWidth&&hh(t,window.NewenEquipoHD.asset(K,'capa','cape'),w,L*.14")
ins("hh(t,w,V,0,0,K)", "hh(t,window.NewenEquipoHD.asset(w,Q||bw?.geom||'recompensa','weapon'),V,0,0,K)")
if "--qa" in argv[3:]:
 ins(" return {ready,draw,describe,weaponPlan,bodyReady:id=>!!atlas[rig.names[id]?.body]};"," return {ready,draw,describe,weaponPlan,equipoProbe:(id,kind,row,col)=>{const im=atlas[id];if(!im)return null;const canvas=(kind==='weapon')?newenEquipoHD.asset(im,id,kind):relief(id,col,row,kind);const q=document.createElement('canvas');q.width=canvas.width;q.height=canvas.height;q.getContext('2d').drawImage(canvas,0,0);return q.toDataURL();},bodyReady:id=>!!atlas[rig.names[id]?.body]};")
out.write_text(s)

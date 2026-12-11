from pathlib import Path
from sys import argv
src,out=map(Path,argv[1:3]);s=src.read_text()
def patch(a,b):
 global s
 if s.count(a)!=1:raise SystemExit(f"Ancla ambigua o faltante: {a} ({s.count(a)})")
 s=s.replace(a,b,1)
patch("function vc(t,A,e=0){",Path(__file__).with_name("sets.js").read_text()+"\nfunction vc(t,A,e=0){")
# Fallback atlas painter: use the same transforms and weapon plan, no active gameplay branching.
patch("wingPainter=null}={}){","wingPainter=null,wardrobeTime=0}={}){")
patch("const tx=colorArmor(fit,bioLook?.bioArmor);","const wardrobe=bioLook?.wardrobe,tx=window.NewenWardrobe?.material(colorArmor(fit,bioLook?.bioArmor),wardrobe,'armor')||fit;")
patch("if(cape?.image&&(pose?.shoulder||pose?.left)){","if(wardrobe){const [a,b]=pose.shoulder||pose.left;window.NewenWardrobe.back(c,wardrobe,a-4,b,rig.h*.78,wardrobeTime);}\n     else if(cape?.image&&(pose?.shoulder||pose?.left)){")
patch("function paintColonShotgun(c){","function paintColonShotgun(c,wardrobe){")
patch("c.drawImage(newenEquipoHD.asset(colonShotgunCanvas,'escopeta','weapon'),0,0);","c.drawImage(window.NewenWardrobe?.material(newenEquipoHD.asset(colonShotgunCanvas,'escopeta','weapon'),wardrobe,'weapon')||colonShotgunCanvas,0,0);")
patch("function paintRecurve(c,row,col,hold=null,biobio=false){","function paintRecurve(c,row,col,hold=null,biobio=false,wardrobe=null){")
patch("of (biobio?[[0,","of (wardrobe?[[0,wardrobe.colors[0]],[.43,wardrobe.colors[1]],[.59,wardrobe.colors[2]],[1,wardrobe.colors[0]]]:biobio?[[0,")
patch("pass('#adb58a',2.7);","pass(wardrobe?wardrobe.colors[2]:'#adb58a',wardrobe?1.4+wardrobe.g*.22:2.7);")
patch("paintRecurve(c,row,col,bow,!!variant)","paintRecurve(c,row,col,bow,!!variant,wardrobe)")
patch("paintColonShotgun(c);","paintColonShotgun(c,wardrobe);")
patch("c.drawImage(weaponTexture(im,weapon),0,0,216,288)","c.drawImage(window.NewenWardrobe?.material(weaponTexture(im,weapon),wardrobe,'weapon')||weaponTexture(im,weapon),0,0,216,288)")
# Native illustrated gear; render the material on the same rig and use the same held weapon and pivot.
patch("function vk(t,A,e,i,a,o,s,n,r,E,l){let g=[t,A,e,i,a,o,s,n,E,l]","function vk(t,A,e,i,a,o,s,n,r,E,l,wardrobe=null){let g=[t,A,e,i,a,o,s,n,E,l,wardrobe?.token]")
patch("return Np(p,NewenElencoHD.native(source,t),m,hr,Ja,{low:E})","return Np(p,NewenWardrobe.material(NewenElencoHD.native(source,t),wardrobe,'armor',al(ta.heroes[t].base)),m,hr,Ja,{low:E})")
patch(",c,p,o),{rig:u,canvas:D,W:G}=S",",c,p,o,s.wardrobe),{rig:u,canvas:D,W:G}=S")
patch("if(t.save(),t.globalAlpha=o?.52:.94,s.bioBack?.image&&n.back)","if(t.save(),t.globalAlpha=o?.52:.94,s.wardrobe){NewenWardrobe.back(t,s.wardrobe,L*.14,Ja+x,vo*.78,M)}else if(s.bioBack?.image&&n.back)")
patch("hh(t,window.NewenEquipoHD.asset(w,Q||bw?.geom||'recompensa','weapon'),V,0,0,K)","hh(t,NewenWardrobe.material(window.NewenEquipoHD.asset(w,Q||bw?.geom||'recompensa','weapon'),s.wardrobe,'weapon'),V,0,0,K)")
patch("hh(t,w,V,0,0,K*.84)","hh(t,NewenWardrobe.material(w,s.wardrobe,'weapon'),V,0,0,K*.84)")
if "--qa" in argv[3:]:
 patch("var da=false;window.NewenWorldTour=","var da=true;window.NewenWorldTour=")
out.write_text(s)

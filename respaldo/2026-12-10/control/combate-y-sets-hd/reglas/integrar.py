from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('window.NewenWardrobe=NewenWardrobe;', 'window.NewenWardrobe=NewenWardrobe;\n'+(d/'bono.js').read_text()+'\n'+(d/'fuentes.js').read_text()+'\n'+(d/'juego.js').read_text())
one('M.back==="ancestral"||!M.back&&Pi};return r!==', 'M.back==="ancestral"||!M.back&&Pi};NewenSetsJuego.gear(M,le,h,p);return r!==')
one('layer:r,weaponOverride:E,bioLook:M,wingPainter:', 'layer:r,weaponOverride:E,bioLook:M,wardrobeTime:n,wingPainter:')
one('M.backAtlas=de.names[le].skinBack,(!Xo(le)', 'M.wardrobe?.parts?.armor&&(M.bioArmor=null),M.wardrobe?.parts?.weapon&&(M.bioWeapon=null),M.wardrobe?.parts?.back&&(M.bioBack=null),M.backAtlas=de.names[le].skinBack,(!Xo(le)')
one('...Object.values(bioEquipped),Ye.aura?',  '...Object.values(bioEquipped),NewenSetsJuego.cache(le,n),Ye.aura?')
one('A.skin?Math.floor(g.t*14):0].join','A.skin?Math.floor(g.t*14):0,NewenSetsJuego.cache(t,g.t)].join')
one('let{x:i,z:a}=t.sp.position;if(A||(', 'let{x:i,z:a}=t.sp.position,lifeBefore=t.hp;if(A||(')
one('t.hp=Math.max(0,t.hp-cadDamage(t,e)),t.hit=.23','t.hp=Math.max(0,t.hp-cadDamage(t,e)),NewenSetsJuego.onHit(lifeBefore,t),t.hit=.23')
one('function LE(t,A=!0){if(eA', 'function LE(t,A=!0){NewenSetsJuego.tick();if(eA')
# Different pieces can come from different selected sets. No shallow appearance merge.
one('function material(im,p,kind,base=null){\n  if(!p||!im)return im;', 'function material(im,p,kind,base=null){\n  if(p?.parts)p=p.parts[kind]||null;\n  if(!p||!im)return im;')
one('function back(c,p,x,y,h,time=0){\n  if(!p)return false;','function back(c,p,x,y,h,time=0){\n  if(p?.parts)p=p.parts.back||null;\n  if(!p)return false;')
one('paintRecurve(c,row,col,bow,!!variant,wardrobe)','paintRecurve(c,row,col,bow,!!variant,wardrobe?.parts?wardrobe.parts.weapon:wardrobe)')
one('<button data-attack>Ataque</button><span data-status>', '<button data-attack>Ataque</button><button data-wear>Probar en combate</button><span data-status>')
one('get("[data-face]").onclick=', 'get("[data-wear]").onclick=()=>{if(window.NewenSetsJuego.all(hs.value,ms.value,Number(rs.value)))panel.close();};get("[data-face]").onclick=')
one('A.hp=Math.max(0,A.hp-(CK[e]||10)),arenaMarca(eA,t,A,before-A.hp)', 'A.hp=Math.max(0,A.hp-NewenSetsJuego.arenaDamage(t,A,CK[e]||10)),arenaMarca(eA,t,A,before-A.hp)')
one('Ys[t]=pA+e.cooldown;let a=VA.userData.rider', 'Ys[t]=pA+NewenSetsJuego.arenaCooldown(Pt().id,e.cooldown);let a=VA.userData.rider')
one('t.time[A]=pA+i.cooldown,t.next=', 't.time[A]=pA+NewenSetsJuego.arenaCooldown(t.hero,i.cooldown),t.next=')
one('out.textContent=p?p.name+" · "+grades[p.g]:"Sin selección";', '''out.textContent=p?p.name+" · "+grades[p.g]:"Sin selección";
   if(p&&window.NewenOrigenEquipo){const v=window.NewenOrigenEquipo.variant(p.id,p.g);
    out.textContent+=" · "+v.source+" · Daño ×"+v.damage.toFixed(2)+" · Defensa "+(v.defense*100).toFixed(1)+"% · Recarga −"+(v.cooldown*100).toFixed(1)+"%";}
''')
Path(sys.argv[2]).write_text(s)

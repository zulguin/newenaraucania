from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('/* Newen · prototipo de vestuario; recetas locales, nunca inventario. */',(d/'temporada.js').read_text()+'\n/* Newen · prototipo de vestuario; recetas locales, nunca inventario. */')
one('bonus:{key:"set/"+setId,label:bonusNames[m.pattern],need:3},grades:grades.slice()', 'bonus:{key:"set/"+setId,label:bonusNames[m.pattern],need:3},palettes:["Principal","Alterna"],grades:grades.slice()')
one('function recipe(id,model,rank){', 'function recipe(id,model,rank,palette=0){')
# The wardrobe token includes the palette so a repaint never sticks to a cached pose.
one('return {...m,g,hero:id,token:id+"/"+model+"/"+g};','return {...m,g,hero:id,palette,colors:NewenTemporada.palette(m.pattern,palette,m.colors),token:id+"/"+model+"/"+g+"/"+palette};')
one('function resolve(id,model,rank){','function resolve(id,model,rank,palette=0){')
one('const fit=recipe(id,model,rank),spec=', 'const fit=recipe(id,model,rank,palette),spec=')
one('async function render(canvas, id, model, rank, {row=0,col=0,face=1,t=0}={}){\n  const fit=recipe(id,model,rank);', 'async function render(canvas, id, model, rank, {row=0,col=0,face=1,t=0,palette=0}={}){\n  const fit=recipe(id,model,rank,palette);')
one('<label>Calidad <select data-rank></select></label>', '<label>Calidad <select data-rank></select></label><label>Color <select data-color><option value="0">Principal</option><option value="1">Alterno</option></select></label>')
one('rs=get("[data-rank]"),out=get','rs=get("[data-rank]"),cs=get("[data-color]"),out=get')
one('recipe(hs.value,ms.value,rs.value),r=row,f=face;', 'recipe(hs.value,ms.value,rs.value,Number(cs.value)),r=row,f=face;')
one('get("[data-bonus]").textContent=spec?', '''const season=NewenTemporada.get(),can=NewenTemporada.allow(ms.value,Number(cs.value));
   get("[data-wear]").disabled=!can;
   get("[data-wear]").title=can?"Probar localmente":("Fuera de rotación. Temporada de prueba "+season.number);
   get("[data-bonus]").textContent=spec?''')
one('col:j%8,face:f,t:j*.11}', 'col:j%8,face:f,t:j*.11,palette:Number(cs.value)}')
one('NewenSetsJuego.all(hs.value,ms.value,Number(rs.value))', 'NewenSetsJuego.all(hs.value,ms.value,Number(rs.value),Number(cs.value))')
one('for(const s of [hs,ms,rs])','for(const s of [hs,ms,rs,cs])')
one('function select(hero,slot,model,grade){','function select(hero,slot,model,grade,palette=0){')
one('if(!active||!slots.includes(slot)||!valid(grade))return false;', 'if(!active||!slots.includes(slot)||!valid(grade)||!NewenTemporada.allow(model,palette))return false;')
one('next[slot]={id:piece.id,grade}', 'next[slot]={id:piece.id,grade,palette}')
one('function all(hero,model,grade){','function all(hero,model,grade,palette=0){')
one('if(!active||!valid(grade)||!locate(hero,model))return false;\n  slots.forEach(slot=>select(hero,slot,model,grade));','if(!active||!valid(grade)||!locate(hero,model)||!NewenTemporada.allow(model,palette))return false;\n  slots.forEach(slot=>select(hero,slot,model,grade,palette));')
one('NewenWardrobe.recipe(id,model.model,m.grade)','NewenWardrobe.recipe(id,model.model,m.grade,m.palette)')
Path(sys.argv[2]).write_text(s)

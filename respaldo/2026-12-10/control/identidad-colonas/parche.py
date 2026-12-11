from pathlib import Path
root=Path('/tmp/newen-colonas')
s=Path('/tmp/newen-vestidos/candidato.html').read_text()
def change(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
# Load the art helpers alongside, but before, the original renderer.
tag='<script'
idx=s.index(tag)
s=s[:idx]+'<script>\n'+(root/'identidad.js').read_text()+'</script>\n'+s[idx:]
change("  p.putImageData(image,0,0);\n  cache.set(key,cv);","  p.putImageData(image,0,0);\n  if(body)window.NewenIdentidadColona?.head(p,owner,pose,rig,row,col);\n  cache.set(key,cv);")
change("if(bt)p.drawImage(bt,0,0,rig.w,rig.h);else frame(p,d.body,col,row);\n    if(d.armor)", "if(bt)p.drawImage(bt,0,0,rig.w,rig.h);else frame(p,d.body,col,row);\n    if(!d.armor && bt)window.NewenIdentidadColona?.base(p,id,pose,row,col);\n    if(d.armor)")
change('  const split=cut===1||cut===2;\n  const len=cut===0?42:cut===1?35:52;\n  const wide=cut===0?27:cut===1?22:33;', '''  const look=window.NewenIdentidadColona?.get(id);
  const loose=look?look.cut==='libre':cut===0;
  const split=look?!loose:cut===1||cut===2;
  const len=look?(cut===0?39:cut===1?32:47)+look.length:(cut===0?42:cut===1?35:52);
  const wide=look?look.width+(cut===2?5:0):(cut===0?27:cut===1?22:33);''')
change('  const [low,lit,edge]=tones;', '  const [low,lit,edge]=tones;')
change('if(cut===2)ink(p1,"#57957445",3.1);', 'if(cut===2)ink(p1,"#57957445",3.1); if(look)ink(p1,look.gold,.65);')
change('  const top=new Path2D();top.moveTo(bend-10,chest+.2);top.quadraticCurveTo(bend,chest+(cut===1?5:8),bend+11,chest+.4);\n  top.bezierCurveTo(bend+15,chest+8,12,-9,9.5,-1.4);top.quadraticCurveTo(3,4,-9,-1.7);\n  top.bezierCurveTo(-12,-11,bend-14,chest+9,bend-10,chest+.2);top.closePath();', '''  const top=new Path2D();top.moveTo(bend-10,chest+.2);top.quadraticCurveTo(bend,chest+(loose?4:8),bend+11,chest+.4);
  top.bezierCurveTo(bend+15,chest+8,loose?15:8,-10,loose?13:9.5,-1.4);top.quadraticCurveTo(3,loose?1:4,loose?-13:-9,-1.7);
  top.bezierCurveTo(loose?-15:-8,-11,bend-14,chest+9,bend-10,chest+.2);top.closePath();''')
change('  ink(neck,cut===0?"#eadfca":edge,cut===0?2.25:1.13);','  ink(neck,loose?"#eadfca":edge,loose?2.25:1.13);')
change('  if(cut===2||cut===1){\n   c.fillStyle=cut===1?', '''  if(look&&!loose){
   for(let k=0;k<4;k++){
    const yy=-5-k*4, xx=4.3+k*.6;
    const lace=new Path2D();lace.moveTo(-xx,yy);lace.lineTo(xx,yy-2.4);lace.moveTo(xx,yy);lace.lineTo(-xx,yy-2.4);
    ink(lace,look.gold,.9);
   }
  }
  if(!loose&&(cut===2||cut===1)){
   c.fillStyle=cut===1?''')
change('a.bezierCurveTo(-5,-4.2,2.5,-5.5,5,-.5);','a.bezierCurveTo(-5,look?.head==="ribbon"?-8:-4.2,2.5,look?.head==="ribbon"?-8.5:-5.5,5,-.5);')
(root/'candidato.html').write_text(s)

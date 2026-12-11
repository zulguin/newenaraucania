from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('const NewenWardrobe=(()=>{',(d/'corte.js').read_text()+'\nconst NewenWardrobe=(()=>{')
one('return {...m,g,hero:id,palette,colors:', 'return {...m,g,hero:id,palette,corte:NewenCorteVestuario.calc(id),colors:')
one('const brush=(palette+emboss*inside)', 'const brush=(palette+(emboss+NewenCorteVestuario.relief(p.corte,xx,yy,arm,p.g))*inside)')
one('const layout=p.layout,k=.6+p.pattern*.023,drift=sway/h,w=.32+p.pattern*.017;', '''const layout=p.layout,elegant=p.corte?.fit==="entallado",strong=p.corte?.fit==="fuerte",
    tail=elegant?.115*(p.corte?.drop||.88):0;
  const k=.6+p.pattern*.023+tail,drift=sway/h*(elegant?1.48:.94),w=.32+p.pattern*.017+(strong?.045:.002);
  const crown=strong?(p.corte?.shoulder||.06):elegant?-.046:0;''')
one('[-.26,-.16,-sweep,-.12],[-sweep,.20,-sweep+.05,.25]', '[-.26,-.16-crown,-sweep,-.12-crown],[-sweep,.20+tail,-sweep+.05,.25+tail]')
one('if(layout===0)ribbon([[-.07,-.02],[-.30,.06,-w-.062,.28],','if(layout===0)ribbon([[-.07,-.02],[-.30,.06-crown,-w-.062,.28],')
Path(sys.argv[2]).write_text(s)

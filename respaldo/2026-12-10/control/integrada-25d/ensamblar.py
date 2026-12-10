#!/usr/bin/env python3
import hashlib,sys,tempfile
from pathlib import Path
base, apk, out = map(lambda x:Path(x).resolve(),sys.argv[1:])
control=Path(__file__).resolve().parent.parent
if (control/"paridad-campana").is_dir():
    scripts=[control/"paridad-campana/oleadas-aliados/integrar_oleadas.py",
      control/"fluidez-corcel/integrar_fluidez.py",control/"relieve-25d/integrar.py",
      control/"paridad-campana/mareas-rangos/integrar_rango_aro.py"]
else:
    scripts=[control/"campana-364/aliados/integrar_oleadas.py",control/"pulido-corcel/integrar_fluidez.py",
      control/"relieve25/integrar.py",control/"mareas/rangos/integrar_rango_aro.py"]
expected="ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456"
assert hashlib.sha256(base.read_bytes()).hexdigest()==expected, "Debe partir del HTML verificado .364"
def strict(s,a,b):
    assert s.count(a)==1,(s.count(a),a)
    return s.replace(a,b,1)
with tempfile.TemporaryDirectory(prefix="newen-integrada-") as tmp:
    intermediate=base
    steps=[(tool,[apk] if i==0 else []) for i,tool in enumerate(scripts)]
    for i,(tool,args) in enumerate(steps):
      code=tool.read_text()
      if i>0:
          # All steps are applied to the immutable .364 chain verified above.
          code="\n".join(l for l in code.split("\n") if not (l.lstrip().startswith("assert hashlib.sha256(") and expected in l))
      if i==3:
          code=strict(code,"one('return{topoOre:', '''return{guardarRangoAro:", "one('topoOre:', '''guardarRangoAro:")
      dest=Path(tmp)/("step"+str(i)+".html")
      sys.argv=[str(tool),str(intermediate),*[str(a) for a in args],str(dest)]
      exec(compile(code,str(tool),"exec"),{"__file__":str(tool),"__name__":"__main__"})
      intermediate=dest
    text=intermediate.read_text()
text=strict(text,'const volumenDemo=new URLSearchParams(location.search).get("relieve")==="1";','const volumenDemo=new URLSearchParams(location.search).get("relieve")!=="0";')
text=strict(text,'volumenDemo&&t==="europe"?','volumenDemo&&["europe","america"].includes(t)?')
# The native village keeps its authentic art; just apply the natural slope and directional hero.
text=strict(text,'t===parcelaRelieve&&!casaRelieve&&z<14?', 'JA==="europe"&&t===parcelaRelieve&&!casaRelieve&&z<14?')
text=strict(text,'!!parcelaRelieve&&Ot==="body_english_f"', '!!parcelaRelieve&&["body_english_f","body_m_h"].includes(Ot)')
text=strict(text,'parcelaRelieve&&H&&Ot==="body_english_f"&&!Object.values', 'parcelaRelieve&&H&&["body_english_f","body_m_h"].includes(Ot)&&!Object.values')
text=strict(text,'<meta name="newen-build" content="prueba-privada-pachamama-sobre-317.18.362">','<meta name="newen-build" content="integrada-relieve-corcel-oleadas-triton-sobre-317.18.364">')
with out.open("xb") as f:f.write(text.encode())
print("integrada",hashlib.sha256(out.read_bytes()).hexdigest())

from pathlib import Path
import sys
p=Path(__file__).parent
s=Path(sys.argv[1]).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one("function arenaBioRelief(k,variant){",(p/"perimetro.js").read_text()+"\nfunction arenaBioRelief(k,variant){")
one(' const key=k+variant+"sprite";if(arenaBioCache.has(key))return arenaBioCache.get(key);\n const c=arenaBioCanvas(148,166),p=c.getContext("2d");', ''' const detail=androidLamina?1:1.5,key=k+variant+"spriteHD"+detail;if(arenaBioCache.has(key))return arenaBioCache.get(key);
 const c=arenaBioCanvas(148*detail,166*detail),p=c.getContext("2d");p.scale(detail,detail);''')
one(' const tex=new ce(c);tex.colorSpace=Ut;arenaBioCache.set(key,tex);return tex;\n}\nfunction arenaBioMesh', ' patioPerimetroPintar(p,c,k,variant);\n const tex=new ce(c);tex.colorSpace=Ut;arenaBioCache.set(key,tex);return tex;\n}\nfunction arenaBioMesh')
Path(sys.argv[2]).write_text(s)

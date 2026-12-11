from pathlib import Path
import hashlib,json,sys
p=Path(sys.argv[1]);out=Path(sys.argv[2]);qa='--qa' in sys.argv
s=p.read_text()
here=Path(__file__).parent
js=(here/'casa.js').read_text().replace('/*malla*/[]',(here/'malla.json').read_text())
def one(a,b):
 global s
 assert s.count(a)==1,(a[:70],s.count(a))
 s=s.replace(a,b,1)
one('function construirCasaRelieve(gr,x,z,h){',js+'\nfunction construirCasaRelieve(gr,x,z,h){\n if(usarCasaSculta)return casaSculta(gr,x,z,h);')
if qa:
 one('testEspaldaAjustada:async', '''testCasaSculta:async (op,on=true,az=.31)=>{
 if(op==="load"){usarCasaSculta=on;ai="spanish_h";await co("europe",null,null,false);if(!casaRelieve)return null;}
 if(!casaRelieve)return null;
 const {x,z}=casaRelieve,ground=yA(x,z);
 W.set(x-3.5,yA(x-3.5,z+2.1),z+2.1);qt.set(0,0,0);
 const target=new b(x,ground+1.4,z);
 ut.position.set(x+Math.sin(az)*10,ground+6.3,z+Math.cos(az)*10);ni.copy(target);ut.lookAt(target);ut.updateMatrixWorld();LE(0,true);
 return {...casaRelieve,zone:JA,blockingInside:!!bloqueaCasaRelieve(x,z),outside:!!bloqueaCasaRelieve(x+5,z)};
 },testEspaldaAjustada:async''')
out.write_text(s)

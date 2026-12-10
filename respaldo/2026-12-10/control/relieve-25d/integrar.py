from pathlib import Path
import sys,hashlib
base,out=map(Path,sys.argv[1:]);raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456'
s=raw.decode()
def one(a,b):
    global s
    assert s.count(a)==1,(a[:105],s.count(a))
    s=s.replace(a,b,1)
rt=Path(__file__).with_name("relieve.js").read_text()
one('function SR(t,A,e,i){',rt+'\nfunction SR(t,A,e,i){')
one('Nt(V,A,y,L,x),qI(y,L,4.1,1.8),c.push({x:y,z:L})',
    't===parcelaRelieve&&!casaRelieve&&z<14?construirCasaRelieve(A,y,L,x):Nt(V,A,y,L,x),qI(y,L,4.1,1.8),c.push({x:y,z:L})')
one(')*e}function Rs(t,A,e,i,a,o=1){',')*e+sueloRelieve(t,A)}function Rs(t,A,e,i,a,o=1){')
one('let Q=dR(HI.graph(Ae,{},!0)),k=st.find(u=>u.id==="boss");',
    'let Q=dR(HI.graph(Ae,{},!0)),k=st.find(u=>u.id==="boss");parcelaRelieve=volumenDemo&&t==="europe"?(st.find(u=>u.kind==="village"&&u.id==="puerto")||st.find(u=>u.kind==="village")||null):null;casaRelieve=null;')
one('W.addScaledVector(qt,t);let r=xE(W.x,W.z)', 'W.addScaledVector(qt,t);if(casaRelieve&&!bloqueaCasaRelieve(s,n)&&bloqueaCasaRelieve(W.x,W.z)){if(!bloqueaCasaRelieve(W.x,n))W.z=n;else if(!bloqueaCasaRelieve(s,W.z))W.x=s;else{W.x=s;W.z=n}}let r=xE(W.x,W.z)')
one('It.rear&&Ot==="body_b_f",y=H?Fg:Pn','It.rear&&(Ot==="body_b_f"||!!parcelaRelieve&&Ot==="body_english_f"),y=(vistaRelieve=H?"espalda":"frente o perfil",H?Fg:Pn)')
one('VA.material.map=$||y,sI(BE,null,VA.material.map)', 'VA.material.map=parcelaRelieve&&H&&Ot==="body_english_f"&&!Object.values(bioEquipped).some(Boolean)?y:$||y,sI(BE,null,VA.material.map)')
one('testTopo:()=>','testRelieveSitio:(which)=>{if(!casaRelieve||!parcelaRelieve)return false;const x=which==="casa"?casaRelieve.x+2.8:parcelaRelieve.x,z=which==="casa"?casaRelieve.z+3.9:parcelaRelieve.z;W.set(x,yA(x,z),z);qt.set(0,0,0);at.x=at.y=0;return true},testRelieve:()=>({on:!!parcelaRelieve,parcela:parcelaRelieve?.id,casa:casaRelieve,altura:parcelaRelieve?sueloRelieve(parcelaRelieve.x-10,parcelaRelieve.z-15):0,vista:vistaRelieve,player:{x:W.x,z:W.z,y:W.y}}),testTopo:()=>')
with out.open('xb') as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

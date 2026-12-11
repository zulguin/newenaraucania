from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
p=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a[:110],s.count(a))
 s=s.replace(a,b,1)
one('function SR(t,A,e,i){', (p/'villa.js').read_text()+'\nfunction SR(t,A,e,i){')
one('h=yE(A[n?"paving_stone":"road_dirt"],n?"#b1a894":"#b8a071");h.map.repeat.set(3.5,3.5);',
    'h=villaEs(t)?villaPavimento(A.paving_stone.image):yE(A[n?"paving_stone":"road_dirt"],n?"#b1a894":"#b8a071");h.map.repeat.set(3.5,3.5);')
one('JA==="europe"&&t===parcelaRelieve&&!casaRelieve&&z<14?construirCasaRelieve(A,y,L,x):Nt(V,A,y,L,x),qI(y,L,4.1,1.8),c.push({x:y,z:L})',
'''JA==="europe"&&t===parcelaRelieve&&!casaRelieve&&z<14?construirCasaRelieve(A,y,L,x):Nt(V,A,y,L,x,villaEs(t)?villaTonos[c.length]:16777215),qI(y,L,4.1,1.8);
 if(villaEs(t)&&!(casaRelieve?.x===y&&casaRelieve?.z===L)){
  villaSoporte(y,L,c.length);
  if(c.length%3===0&&A.fern)Nt("fern",A,y-1.78,L+.57,.65,0xd9e0b6);
 }
 c.push({x:y,z:L})''')
one('if(ar.push({id:t.id,x:a,z:o,r:s,buildings:c.length}),!k)return;', '''if(villaEs(t)){villaBorde(a,o,s);villaHDStats={zone:JA,id:t.id,buildings:c.length,plaza:true,lights:villaLuces(a,o,c),market:!!k};}
 if(ar.push({id:t.id,x:a,z:o,r:s,buildings:c.length}),!k)return;''')
one('Nt("market",A,B+C*1.65,U-2.1,3.45),Nt("supplies",A,B+C*2.5,U-1.35,1.36);',
    'Nt("market",A,B+C*1.65,U-2.1,3.45,villaEs(t)?0xffebce:16777215),Nt("supplies",A,B+C*2.5,U-1.35,1.36,villaEs(t)?0xfff1d4:16777215);')
if '--qa' in sys.argv:
 one('testCasaSculta:async', '''testVillaHD:async(mode,shot)=>{
 villaHDActivo=!!mode;villaHDStats=null;usarCasaSculta=true;ai="french_f";
 await co("europe",null,null,false);
 const h=casaRelieve,v=parcelaRelieve;if(!h||!v)return null;
 const x=shot==="casa"?h.x:v.x,z=shot==="casa"?h.z:v.z;
 W.set(h.x-3.2,yA(h.x-3.2,h.z+2.3),h.z+2.3);qt.set(0,0,0);
 const elev=yA(x,z),f=shot==="casa"?1:1.92;
 ut.position.set(x+4.6*f,elev+6.9*f,z+9.7*f);ni.set(x,elev+(shot==="casa"?1.3:.4),z);ut.lookAt(ni);ut.updateMatrixWorld();
 LE(0,true);
 return {villa:v.label,house:h,stats:villaHDStats,villages:ar.map(e=>[e.id,e.buildings]),collision:!!bloqueaCasaRelieve(h.x,h.z)&&!bloqueaCasaRelieve(h.x+5,h.z)};
 },testCasaSculta:async''')
if (p/'casa-mejorada.js').exists():
 s=s.replace('function texturaSculta(tipo){','function texturaScultaOriginal(tipo){',1) if False else s
 base=p.parent/'sculta-casa';base=base if base.is_dir() else p.parent/'newen-sculta-casa'
 old=(base/'casa.js').read_text()
 better=(p/'casa-mejorada.js').read_text()
 malla=(base/'malla.json').read_text()
 old=old.replace('/*malla*/[]',malla)
 better=better.replace('/*malla*/[]',malla)
 legacy=old[old.index('function texturaSculta('):].replace('texturaSculta','texturaScultaVieja').replace('function casaSculta(','function casaScultaVieja(')
 one(old,better+'\n'+legacy)
 one('if(usarCasaSculta)return casaSculta(gr,x,z,h);','if(usarCasaSculta)return villaHDActivo?casaSculta(gr,x,z,h):casaScultaVieja(gr,x,z,h);')
Path(sys.argv[2]).write_text(s)

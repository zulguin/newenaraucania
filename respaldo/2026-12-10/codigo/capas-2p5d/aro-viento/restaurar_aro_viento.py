from pathlib import Path
import hashlib,sys
base,out=map(Path,sys.argv[1:])
raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="f406d7a9cf06c6f173f42ea4b28dfc6402a1fc34caff85c330f065b46135fe91"
s=raw.decode();del raw
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
one('name:"Orilla de la Cordillera"', 'name:"Aro de Agua"')
one('Aro de agua a un lado del personaje. Reemplaza las alas o la capa.', 'Gira flotando detrás de la espalda. Ocupa la misma ranura que las alas o la capa.')
one('name:"Brasas del Pukar\\xE1"','name:"Aro de Lava"')
one('Destellos c\\xE1lidos sin aro visible. No cambia estad\\xEDsticas ni efectos de combate.','Un anillo de brasas flota detrás de tu espalda. Es cosmético.')
one('Aro lunar lateral. Se libera al reclamar','Aro lunar flotante. Se libera al reclamar')
one('{id:"moon",k:"aura",name:', '{id:"wind",k:"aura",name:"Aro de Viento",tag:"Cosmética",c:"#ccebd1",blurb:"Ráfagas claras giran detrás de los hombros. No reemplaza al aro lunar."},{id:"moon",k:"aura",name:')
one('moon:"Aro lunar",ember:"Brasas"', 'moon:"Aro lunar",ember:"Aro de Lava",wind:"Aro de Viento"')
one('var ud={river:"#7bdfff",ember:"#ff9461",moon:"#cc98ff"}','var ud={river:"#7bdfff",ember:"#ff9461",moon:"#cc98ff",wind:"#ccebd1"}')
one('t.lineCap="round",E){','t.lineCap="round",e==="wind"){\n'+'''  const rx=n?.axial?49:n?.diagonal?29:24,ry=s?26:32,twice=2*Math.PI,spin=(A*3.4)%twice;
  const arc=(rx,ry,start,end,ink,w,alpha)=>{t.strokeStyle=ink;t.lineWidth=w;t.globalAlpha=alpha;t.beginPath();t.ellipse(0,0,rx,ry,h,start,end);t.stroke()};
  if(!i)arc(rx,ry,0,twice,"#a9e9bb",6,.14);
  arc(rx,ry,0,twice,"#253e37",4,.75);
  arc(rx,ry,0,twice,"#8bc6ab",1.3,.79);
  for(let j=0;j<3;j++){
   const spin2=spin+j*twice/3;
   arc(rx,ry,spin2,spin2+.91,"#b8ecd0",2.1,s?.71:.9);
   arc(rx-2,ry-2,spin2+.28,spin2+.77,"#fbffed",1.25,s?.68:.94);
  }
 }else if(E){''')
one('["","river","ember","moon"].includes(A.aura)','["","river","ember","moon","wind"].includes(A.aura)')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

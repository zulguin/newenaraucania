from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
from hashlib import sha256
w,h=1220,1020
out=Image.new('RGB',(w,h),(12,25,31));d=ImageDraw.Draw(out)
f='/usr/share/fonts/truetype/dejavu/DejaVuSans'
h1=ImageFont.truetype(f+'-Bold.ttf',38)
h2=ImageFont.truetype(f+'-Bold.ttf',26)
th=ImageFont.truetype(f+'-Bold.ttf',20)
txt=ImageFont.truetype(f+'.ttf',20)
d.text((28,22),'NEWEN · UNA CARA, EL MISMO PERSONAJE',font=h1,fill=(242,221,175))
d.text((30,78),'Capturas del selector de prueba · la estética no depende de partir equipado.',font=txt,fill=(174,202,208))
data=[('m_h','Originario · Guerrero'),('french_f','Colona · Arquera francesa')]
parts=[('retrato','RETRATO DEL SPRITE'),('base','ROPA DE INICIO'),('equipado','VISTA CON EQUIPO')]
for i,(hero,heading) in enumerate(data):
 y=135+421*i;d.text((30,y-6),heading,font=h2,fill=(237,213,173))
 for j,(suffix,title) in enumerate(parts):
  x=30+392*j;top=y+38
  d.rounded_rectangle((x,top,x+376,top+352),12,fill=(25,43,51),outline=(73,98,103),width=2)
  a=Image.open(Path(f'{hero}-{suffix}.png')).convert('RGBA')
  if suffix=='retrato':a=a.resize((230,249),Image.Resampling.LANCZOS)
  else:
   a.thumbnail((312,284),Image.Resampling.LANCZOS)
   d.ellipse((x+105,top+263,x+274,top+287),fill=(19,34,43),outline=(75,100,103))
  out.paste(a,(x+(376-a.width)//2,top+14+(279-a.height)//2),a)
  d.text((x+188,top+309),title,anchor='mt',font=th,fill=(166,229,210) if suffix=='base' else (232,222,194))
d.text((30,965),'La vista con equipo solo muestra la progresión: no cambia tu inventario.',font=txt,fill=(180,198,205))
out.save('Newen_Identidad_Retrato_Sprite_y_Equipo.jpg',quality=94,subsampling=0)

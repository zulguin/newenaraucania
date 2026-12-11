from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
p=Path(__file__).parent
F="/usr/share/fonts/truetype/dejavu/DejaVuSans"
def f(n,b=False):return ImageFont.truetype(F+("-Bold" if b else "")+".ttf",n)
out=Image.new("RGB",(1080,1025),"#122229")
d=ImageDraw.Draw(out)
d.text((29,20),"NEWEN SURVIVAL / PRUEBA DE ARTE",font=f(18,True),fill="#daba83")
d.text((27,49),"Mejorar el estilo que ya tenemos",font=f(33,True),fill="#fff2d9")
d.text((28,96),"Dos personajes del juego · mismos cuerpos, poses y equipo",font=f(18),fill="#bfd1ce")
for row,(id,name,sub) in enumerate((("m_f","Guerrera Mapuche","Tela verde petróleo, faja de tejido y mejor contraste de plata."),("spanish_h","Español","Jubón burdeos, ala del sombrero más definida y metal frío."))):
 y=143+row*422
 d.rounded_rectangle((22,y,1058,y+402),14,fill="#1b3038",outline="#466064")
 d.text((39,y+10),name,font=f(24,True),fill="#f9dd9d")
 d.text((39,y+45),sub,font=f(16),fill="#c9dcda")
 for j,(v,arm,label) in enumerate((("old",0,"Base · actual"),("new",0,"Base · prueba"),("old",1,"Equipo · actual"),("new",1,"Equipo · prueba"))):
  x=31+j*257
  a=Image.open(p/f"{id}_{v}_{arm}_1_0.png").convert("RGBA");a=a.crop(a.getbbox())
  a.thumbnail((230,254),Image.Resampling.LANCZOS)
  d.rounded_rectangle((x,y+81,x+238,y+350),10,fill="#13242b")
  out.paste(a,(x+(238-a.width)//2,y+92+(254-a.height)//2),a)
  d.text((x+12,y+366),label,font=f(16,True),fill="#f1ca8a" if v=="new" else "#b5c5cb")
out.save(p/"Newen_Sprites_Propios_Pruebas.jpg",quality=94,optimize=True)

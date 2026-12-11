from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
p=Path(__file__).parent
S="/usr/share/fonts/truetype/dejavu/DejaVuSans"
def f(n,b=False):return ImageFont.truetype(S+("-Bold" if b else "")+".ttf",n)
out=Image.new("RGB",(1040,1440),"#112029")
d=ImageDraw.Draw(out)
d.text((29,20),"NEWEN SURVIVAL  /  PvE",font=f(19,True),fill="#d8b975")
d.text((27,48),"Del jefe a la forja",font=f(41,True),fill="#f8ecda")
d.text((29,107),"Prototipo jugable · capturas del juego",font=f(19),fill="#bdd8d6")
rows=[
 ("01-cofre","1  ·  Vuelve al muelle","Lucía entrega el cofre y la Daga de Salmuera."),
 ("02-revancha","2  ·  Pelea otra vez","Odrán suma el golpe de ancla. La victoria da un fragmento."),
 ("03-receta","3  ·  Revisa la receta","La forja muestra el resultado y el costo antes de gastarlo."),
 ("04-forjada","4  ·  Equipa el arma","El original se conserva. La mejora es solo para PvE."),
 ("05-ruta","5  ·  Marca el siguiente tramo","Vuelve al portal con el camino señalado en el mapa."),
 ("06-cimitarra","Otra cadena  ·  El Aljibe","La Cimitarra se mejora en La Marca y la guía apunta a Safiya.")
]
for n,(im,t,sub) in enumerate(rows):
 x=26+(n%2)*510;y=154+(n//2)*421
 d.rounded_rectangle((x,y,x+480,y+391),12,fill="#1b333b",outline="#49636a")
 d.text((x+10,y+11),t,font=f(18,True),fill="#eed299")
 d.text((x+10,y+39),sub,font=f(13),fill="#d1dfd9")
 pic=Image.open(p/(im+".jpg")).convert("RGB")
 pic=pic.resize((478,272),Image.Resampling.LANCZOS);out.paste(pic,(x+1,y+75))
 d.line((x+1,y+348,x+478,y+348),fill="#49636a")
out.save(p/"Newen_Cadenas_Y_Forja.jpg",quality=94,optimize=True)

from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
p=Path(__file__).parent
F="/usr/share/fonts/truetype/dejavu/DejaVuSans"
def ft(n,b=False):return ImageFont.truetype(F+("-Bold" if b else "")+".ttf",n)
def pic(file,w,h):
 im=Image.open(p/file).convert("RGB")
 return im.resize((w,h),Image.Resampling.LANCZOS)
def plate(title,subtitle,w,h):
 im=Image.new("RGB",(w,h),"#101820");d=ImageDraw.Draw(im)
 d.text((25,22),"NEWEN SURVIVAL   /   ARENAS",font=ft(17,True),fill="#d4b57c")
 d.text((24,51),title,font=ft(32,True),fill="#f5eada")
 d.text((25,95),subtitle,font=ft(17),fill="#aebfc7")
 return im,d
o,d=plate("Cueva del Espejo","Comparación dentro del juego · 1 contra 1",960,1740)
for i,(file,label) in enumerate([("old-11.jpg","ANTES · Dos columnas"),("new-11.jpg","PRUEBA · Guardiana, pileta y cuatro columnas"),("cerca-11.jpg","VISTA AMPLIA · Pasos laterales y campana al fondo")]):
 y=132+i*530
 d.text((25,y),label,font=ft(18,True),fill="#e6ca98" if i else "#b1c1cb")
 o.paste(pic(file,902,489),(26,y+32))
o.save(p/"Newen_Cueva_del_Espejo_Comparativa.jpg",quality=93,optimize=True)
titles=[
 ("10","Osario","Monumento de los Caídos"),("11","Cueva del Espejo","Fuente de la Guardiana"),("12","Foso del Volcán","Obelisco de Basalto"),
 ("30","Muelle de la Guardia","Ancla de la Guardia"),("31","Ruinas Bajo el Mar","Tridente del Abismo"),("32","Forja de la Cumbre","Yunque de la Cumbre"),
 ("50","Bastión","Estandarte de la Guardia"),("51","Anillo de Hielo","Agujas de Escarcha"),("52","Santuario de los Rayos","Sello de los Rayos")]
o,d=plate("Nueve arenas, nueve centros","Capturas de la versión de prueba  ·  1v1, 3v3 y 5v5",1150,970)
for j,(code,arena,subject) in enumerate(titles):
 x=22+j%3*374;y=137+j//3*267
 file="cerca-11.jpg" if code=="11" else "new-"+code+".jpg"
 o.paste(pic(file,357,193),(x,y+35))
 d.text((x,y+1),f"{code[0]}v{code[0]} · {arena}",font=ft(16,True),fill="#f6e7cf")
 d.text((x,y+234),subject,font=ft(16),fill="#b1c1cb")
o.save(p/"Newen_Nueve_Arenas_Redisenadas.jpg",quality=92,optimize=True)

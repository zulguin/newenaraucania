from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
p=Path(__file__).parent
font='/usr/share/fonts/truetype/dejavu/DejaVuSans'
def f(n,b=False):
 return ImageFont.truetype(font+('-Bold' if b else '')+'.ttf',n)
out=Image.new('RGB',(1000,1264),'#101a21');g=ImageDraw.Draw(out)
g.text((34,24),'NEWEN SURVIVAL',font=f(18,True),fill='#dfb676')
g.text((34,53),'Más luz. La misma cámara.',font=f(38,True),fill='#f4f1e6')
g.text((35,108),'Villa de la Corona  ·  Capturas del juego en el mismo punto',font=f(19),fill='#adbfbe')
for j,(k,t,sub) in enumerate([
 ('old','ANTES','Iluminación de la beta 317.18.371'),
 ('new','PRUEBA','Piedra más clara, luz lateral y sombras al pie de las casas')]):
 y=155+j*530
 g.rounded_rectangle((22,y,978,y+497),14,fill='#18272e',outline='#30454c')
 g.text((41,y+12),t,font=f(19,True),fill='#f0c982' if k=='new' else '#cad2d1')
 g.text((143,y+14),sub,font=f(17),fill='#ccdad6')
 im=Image.open(p/f'android-{k}.jpg').convert('RGB')
 im=im.resize((952,440),Image.Resampling.LANCZOS)
 out.paste(im,(24,y+51))
g.text((31,1212),'Prueba en navegador con tamaño y perfil de Android. No es una actualización publicada.',font=f(17),fill='#a9bdba')
out.save(p/'Newen_Villa_Luz_Antes_y_Despues.jpg',quality=93,optimize=True)

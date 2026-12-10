from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from tempfile import TemporaryDirectory
import subprocess
import sys
src,dest=map(Path,sys.argv[1:3])
scenes=[
 ("osario","1v1","Osario de los Caídos","Lápidas, calaveras y restos de guerreros","#eac998"),
 ("cueva","1v1","Cueva del Espejo","Cristales y un paso lateral para cambiar de flanco","#c1abfa"),
 ("volcan","1v1","Foso del Volcán","Lava entre las rocas y un brasero activable","#ffac5e"),
 ("muelle","3v3","Muelle de la Guardia","Tablas, faroles y una catapulta de arena","#f4cc91"),
 ("mar","3v3","Ruinas Bajo el Mar","Coral, burbujas y peces sobre las ruinas","#8aece1"),
 ("forja","3v3","Forja de la Cumbre","Metal y chispas de la fragua","#ffc089"),
 ("bastion","5v5","Bastión de los Estandartes","Controla el espacio entre las coberturas","#d6b576"),
 ("hielo","5v5","Anillo de Hielo","Escarcha y nieve en suspensión","#c6e8fa"),
 ("magia","5v5","Santuario de los Rayos","Rayo al azar: sal del círculo antes del impacto","#ddb9fa"),
]
font_base=Path("/usr/share/fonts/truetype/dejavu")
def font(f,s):return ImageFont.truetype(str(font_base/f),s)
title=font('DejaVuSans-Bold.ttf',23);small=font('DejaVuSans.ttf',14);tiny=font('DejaVuSans-Bold.ttf',12)
with TemporaryDirectory() as tmp:
 out=Path(tmp)
 iv=0
 def save(im):
  global iv
  im.save(out/f'{iv:04d}.jpg',quality=88);iv+=1
 for n,(tag,mode,name,desc,accent) in enumerate(scenes,1):
  shots=sorted(src.glob(f'{tag}-*.jpg'));assert len(shots)>=22,tag
  if tag in {'forja','bastion','hielo'}:shots=shots[::2]
  template=Image.new('RGB',(864,560),'#10151a')
  p=ImageDraw.Draw(template)
  p.rectangle((0,0,864,5),fill=accent)
  p.rounded_rectangle((18,15,82,41),6,fill=accent)
  p.text((50,28),mode,font=tiny,anchor='mm',fill='#141821')
  p.text((96,16),name,font=title,fill='#f5f1ea')
  p.text((846,28),f'{n:02d} / 09',font=tiny,anchor='rm',fill=accent)
  p.text((19,539),desc,font=small,anchor='lm',fill='#f3eae4')
  p.text((844,539),'NEWEN  /  PRUEBA CONTRA CPU',font=tiny,anchor='rm',fill='#adb4bf')
  for path in shots:
   im=template.copy()
   with Image.open(path) as fr:im.paste(fr.resize((864,468),Image.Resampling.LANCZOS),(0,52))
   save(im)
  for _ in range(2):save(im)
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','12','-i',str(out/'%04d.jpg'),
  '-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],check=True)

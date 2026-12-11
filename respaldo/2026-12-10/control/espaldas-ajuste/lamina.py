from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
W=1116
cardW,cardH=356,350
bg=(10,19,32)
im=Image.new('RGB',(W,1674),bg); d=ImageDraw.Draw(im)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans'
title=ImageFont.truetype(font+'-Bold.ttf',37)
sub=ImageFont.truetype(font+'.ttf',21)
label=ImageFont.truetype(font+'-Bold.ttf',23)
tiny=ImageFont.truetype(font+'.ttf',18)
d.text((25,24),'NEWEN · ESPALDAS HECHAS A MEDIDA',font=title,fill=(237,224,192))
d.text((27,75),'Siluetas de Originarios y Colonos, hombre y mujer',font=sub,fill=(170,193,214))
grid=[('originario_h','Originario · hombre'),('originario_f','Originaria · mujer'),('colono_h','Colono · hombre'),('colono_f','Colona · mujer')]
for i,(profile,name) in enumerate(grid):
 y=132+i*376
 d.text((26,y-19),name,font=label,fill=(228,212,178))
 for j,(obj,name_text,accent) in enumerate([('phantom-pvp','Aro PvP Phantom',(187,155,250)),('phantom-wings','Alas fantasmales',(164,209,249)),('phantom-royal','Capa real estelar',(236,202,137))]):
  x=25+j*363; d.rounded_rectangle((x,y+14,x+340,y+343),13,fill=(22,36,52),outline=(50,68,89),width=2)
  d.ellipse((x+77,y+268,x+263,y+301),fill=(16,27,41),outline=(51,69,91))
  p=Path('capturas')/f'{profile}-{obj}.png'
  art=Image.open(p).convert('RGBA')
  # Fixed rig canvas/crop for fair silhouette comparison across all pieces.
  art=art.crop((0,6,512,622));art.thumbnail((296,281),Image.Resampling.LANCZOS)
  im.paste(art,(x+(340-art.width)//2,y+17+(281-art.height)),art)
  d.text((x+170,y+313),name_text,font=tiny,fill=accent,anchor='mt')
d.text((25,1644),'Capturas del motor 2.5D · versión de pruebas',font=tiny,fill=(165,183,204))
im.save('Newen_Espaldas_Originarios_y_Colonos.jpg',quality=94,subsampling=0)

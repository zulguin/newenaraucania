from PIL import Image,ImageDraw,ImageFont
paper=(13,21,30);width=1300
out=Image.new('RGB',(width,1210),paper);d=ImageDraw.Draw(out)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans'
big=ImageFont.truetype(font+'-Bold.ttf',40);body=ImageFont.truetype(font+'.ttf',22);tag=ImageFont.truetype(font+'-Bold.ttf',26)
d.text((27,20),'VILLA DE LA CORONA · PASE DE MATERIALES',font=big,fill=(245,224,181))
d.text((29,76),'Plaza, mercado, fachadas y accesos del poblado',font=body,fill=(185,207,212))
for i,(fn,label) in enumerate([('casa-antes','CASA DE PRUEBA · ANTES'),('casa-despues','CASA DE PRUEBA · DESPUÉS')]):
 p=Image.open(fn+'.jpg').crop((223,160,765,478)).resize((610,358),Image.Resampling.LANCZOS)
 x=30+i*630
 d.text((x,118),label,font=tag,fill=(224,191,141) if not i else (147,228,203))
 out.paste(p,(x,156))
d.text((30,548),'VISTA GENERAL · DESPUÉS',font=tag,fill=(147,228,203))
pan=Image.open('villa-despues.jpg').crop((16,67,1023,548)).resize((1240,593),Image.Resampling.LANCZOS)
out.paste(pan,(30,586))
d.text((30,1184),'Capturas del juego · versión de pruebas, sin publicar',font=body,fill=(169,190,206))
out.save('Newen_Villa_de_la_Corona_Texturas.jpg',quality=94,subsampling=0)

from PIL import Image, ImageDraw, ImageFont
c=Image.new('RGB',(1440,600),(14,22,31));d=ImageDraw.Draw(c)
p='/usr/share/fonts/truetype/dejavu/DejaVuSans'
big=ImageFont.truetype(p+'-Bold.ttf',38);sm=ImageFont.truetype(p+'.ttf',22);mid=ImageFont.truetype(p+'-Bold.ttf',25)
d.text((27,23),'NEWEN · PRUEBA DE VOLUMEN CON SCULTA',font=big,fill=(242,225,193))
d.text((30,73),'Villa de la Corona  /  misma parcela, misma colisión',font=sm,fill=(178,199,216))
for j,(key,label,note) in enumerate([('antes','Casa actual','Arte pintado'),('despues','Sculta · frente','Malla original de 116 triángulos'),('lateral','Sculta · costado','La pared lateral tiene volumen real')]):
 x=28+j*473
 src=Image.open(key+'.jpg')
 rect=(178,140,706,488) if key!='lateral' else (285,130,813,478)
 region=src.crop(rect).resize((438,290),Image.Resampling.LANCZOS)
 c.paste(region,(x,151))
 d.text((x,113),label,font=mid,fill=(239,211,160) if j==0 else (153,224,213))
 d.text((x,459),note,font=sm,fill=(227,233,236))
d.text((29,544),'Prototipo visual sin publicar. Sculta se usó fuera del juego; dentro solo va la geometría exportada.',font=sm,fill=(171,195,209))
c.save('Newen_Sculta_Prueba_Casa.jpg',quality=94,subsampling=0)

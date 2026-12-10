from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
def font(s,b=False):return ImageFont.truetype(F+('-Bold.ttf' if b else '.ttf'),s)
img=Image.new('RGB',(1010,1058),'#111823');d=ImageDraw.Draw(img)
d.text((26,17),"Forja de duelo",font=font(42,True),fill='#f0ede4')
d.text((27,74),"Premios PvP · metal, cuero y el sello de las hojas cruzadas",font=font(19),fill='#b8cbd8')
data=[
 ('arena-latigo-verde',"Látigo del Retador","Cadena de acero, gancho jade y agarre de cuero.",'#91f2da'),
 ('arena-castillo-violeta',"Alabarda del Duelo","Acero rayado, filo violeta y remaches.",'#d2b4ff'),
 ('arena-subsuelo-azul',"Bastón del Campeón","Cristal facetado, engaste de metal y puño trenzado.",'#a5dbff')]
def blit(name,x,y,box):
 art=Image.open(name).convert('RGBA');art=art.crop(art.getbbox());art.thumbnail(box,Image.Resampling.LANCZOS)
 img.paste(art,(x+(box[0]-art.width)//2,y+(box[1]-art.height)//2),art)
for i,(key,name,desc,c) in enumerate(data):
 y=126+i*297
 d.rounded_rectangle((20,y,989,y+276),17,fill='#1c2838')
 d.rounded_rectangle((20,y,26,y+276),2,fill=c)
 d.text((45,y+15),name,font=font(27,True),fill='#f5eee1')
 d.text((46,y+52),desc,font=font(17),fill='#b3c4d8')
 d.rounded_rectangle((821,y+17,951,y+46),11,fill='#101925')
 d.text((885,y+32),'500 tickets',font=font(15,True),anchor='mm',fill=c)
 d.rounded_rectangle((47,y+84,402,y+255),12,fill='#14202f')
 d.rounded_rectangle((416,y+84,732,y+255),12,fill='#101c2a')
 d.text((51,y+91),'TEXTURA DE ARMA',font=font(11,True),fill=c)
 d.text((423,y+91),'EQUIPADA EN NEWEN',font=font(11,True),fill=c)
 blit(key+'-tinted.png',66,y+106,(312,142))
 blit(key+'-equippedPNG.png',443,y+92,(260,154))
 d.text((750,y+130),"▰",font=font(27,True),fill=c)
 d.text((754,y+177),"Sello de duelo",font=font(15,True),fill='#f7f1dd')
 d.text((754,y+200),"Solo apariencia",font=font(14),fill='#aabfd3')
d.text((25,1041),"Prueba del próximo parche · precio provisional; mismos atributos",font=font(15),fill='#b8cbd8',anchor='ls')
img.save("Newen_Forja_PvP_Premios.jpg",quality=95)

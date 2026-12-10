from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
def font(n,b=False):return ImageFont.truetype(F+('-Bold.ttf' if b else '.ttf'),n)
im=Image.new('RGB',(960,1080),'#101722');d=ImageDraw.Draw(im)
d.text((27,20),"Armas de arena",font=font(41,True),fill='#edf6ff')
d.text((28,79),"Tintes en armas de mazmorra que ya tienes. Mismos atributos.",font=font(19),fill='#b4c4d7')
rows=[
 ('arena-latigo-verde','Látigo de Lava','Verde espectral','#9affd5'),
 ('arena-castillo-violeta','Alabarda del Bastión','Violeta de arena','#dcb4ff'),
 ('arena-subsuelo-azul','Bastón del Rey de Cristal','Azul fantasma','#9ed6ff')]
def place(filename,xy,maxsize):
 art=Image.open(filename).convert('RGBA');art=art.crop(art.getbbox());art.thumbnail(maxsize,Image.Resampling.LANCZOS)
 im.paste(art,(xy[0]+(maxsize[0]-art.width)//2,xy[1]+(maxsize[1]-art.height)//2),art)
for i,(key,wname,cname,c) in enumerate(rows):
 y=120+i*312
 d.rounded_rectangle((23,y,937,y+290),15,fill='#1d2a39')
 d.rounded_rectangle((23,y,29,y+290),3,fill=c)
 d.text((44,y+14),wname,font=font(26,True),fill='#f7f0ea')
 d.text((46,y+48),cname,font=font(18),fill=c)
 d.rounded_rectangle((769,y+15,912,y+49),13,fill='#111a28')
 d.text((839,y+32),"500 tickets",font=font(17,True),fill=c,anchor='mm')
 for j,l in enumerate(("Original","Tinte de arena","Equipado")):
  xa=49+294*j
  d.rounded_rectangle((xa,y+81,xa+269,y+263),10,fill='#14202f')
  d.text((xa+135,y+271),l,font=font(15,True),fill='#baccdc',anchor='mt')
 for j,t in enumerate(('original','tinted','equippedPNG')):place(f'{key}-{t}.png',(72+294*j,y+88),(220,166))
d.text((25,1063),"Precios de prueba  ·  Monturas: 3.000 tickets cada una",font=font(15),fill='#b6cbd7',anchor='ls')
im.save("Newen_Armas_de_Arena_Colores_y_Precios.jpg",quality=94)

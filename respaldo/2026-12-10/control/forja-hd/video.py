from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import tempfile,subprocess
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
def font(s,b=False):return ImageFont.truetype(F+('-Bold.ttf' if b else '.ttf'),s)
items=[('arena-latigo-verde','Látigo del Retador','Jade · eslabones y cuero trenzado','#a4ffe8'),('arena-castillo-violeta','Alabarda del Duelo','Violeta · acero cepillado y remaches','#edbcfc'),('arena-subsuelo-azul','Bastón del Campeón','Azul · cristal facetado y engaste de metal','#b0eeff')]
audio=Path('../newen-himno-estereo/Tribuna_de_Newen_Estadio_Estereo.mp3')
with tempfile.TemporaryDirectory() as tmp:
 dir=Path(tmp);n=0
 def hold(img,k=1):
  global n
  for _ in range(k):img.save(dir/f'{n:04d}.jpg',quality=93);n+=1
 def stamp(im,name,desc,c,status):
  p=ImageDraw.Draw(im);p.rectangle((0,0,720,52),fill='#121b29');p.rectangle((0,0,720,4),fill=c)
  p.text((14,11),name,font=font(24,True),fill='#fbf2e8')
  p.text((703,25),status,font=font(11,True),fill=c,anchor='rm')
  p.rectangle((0,476,720,525),fill='#121b29')
  p.text((15,500),desc,font=font(16),fill='#e4edf5',anchor='lm')
 def blit(im,name,x,y,box):
  a=Image.open(name).convert('RGBA');a=a.crop(a.getbbox());a.thumbnail(box,Image.Resampling.LANCZOS)
  im.paste(a,(x+(box[0]-a.width)//2,y+(box[1]-a.height)//2),a)
 for id,name,detail,c in items:
  im=Image.new('RGB',(720,526),'#1a2b3a')
  draw=ImageDraw.Draw(im)
  draw.rounded_rectangle((18,71,304,448),12,fill='#111b2a')
  draw.rounded_rectangle((319,71,702,448),12,fill='#101f2d')
  draw.text((34,87),'TEXTURA Y SELLO',font=font(13,True),fill=c)
  draw.text((337,87),'ASÍ SE VE EQUIPADA',font=font(13,True),fill=c)
  blit(im,id+'-tinted.png',38,115,(244,314));blit(im,id+'-equippedPNG.png',328,108,(366,334))
  stamp(im,name,detail,c,'FORJA DE DUELO');hold(im,23)
  frames=sorted(Path('tomas').glob(id+'-*.jpg'));assert len(frames)==20
  for j,path in enumerate(frames[:16]):
   im=Image.new('RGB',(720,526),'#101b29')
   with Image.open(path) as f:im.paste(f.crop((224,137,646,389)).resize((720,424),Image.Resampling.LANCZOS),(0,52))
   stamp(im,name,'Destellos al atacar · chispas al acertar',c,'1v1 DE PRUEBA')
   hold(im,2 if j in (5,6,7) else 1)
 args=['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','12','-i',str(dir/'%04d.jpg')]
 if audio.exists(): args+=['-ss','16.8','-i',str(audio),'-af','afade=t=in:st=0:d=0.15,afade=t=out:st=9.8:d=0.65','-c:a','aac','-b:a','128k','-shortest']
 args+=['-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart','Newen_Forja_HD_Brillos_y_Combate.mp4']
 subprocess.run(args,check=True)

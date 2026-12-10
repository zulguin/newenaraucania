from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import functools, json, subprocess
D=Path(__file__).parent; T=D/'tomas'
Q=json.loads((T/'QA.json').read_text())
W,H,F=896,504,15
@functools.cache
def font(n,b=False):
 return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
def label(im,text,frameLabel=False):
 d=ImageDraw.Draw(im,'RGBA')
 if frameLabel:
  w=d.textlength(text,font=font(15,True))
  d.rounded_rectangle((14,12,35+w,42),8,fill=(10,17,24,232),outline=(227,200,130,225),width=1)
  d.text((24,18),text,font=font(15,True),fill=(255,246,221))
 else:
  d.rounded_rectangle((14,455,882,489),8,fill=(10,17,24,236),outline=(224,199,127,180),width=1)
  d.text((26,463),text,font=font(15,True),fill=(255,247,226))
 return im
def photo(f):
 return Image.open(f).convert('RGB')
dest=D/'Newen_Survival_Las_Nueve_Arenas.mp4'
cmd=['ffmpeg','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(F),'-i','-','-c:v','libx264','-preset','fast','-crf','23','-threads','4','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)]
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as p:
 def repeat(im,n):
  b=im.tobytes()
  for _ in range(n):p.stdin.write(b)
 head=photo(T/'1-0'/'entrada.jpg')
 sh=Image.new('RGBA',head.size,(8,14,22,182));head=Image.alpha_composite(head.convert('RGBA'),sh).convert('RGB')
 h=ImageDraw.Draw(head);h.text((W//2,130),'NEWEN SURVIVAL',anchor='mt',font=font(46,True),fill=(253,227,158))
 h.text((W//2,205),'Nueve arenas',anchor='mt',font=font(28,True),fill='white')
 h.text((W//2,262),'1v1 · 3v3 · 5v5',anchor='mt',font=font(24),fill=(237,228,213))
 h.text((W//2,331),'Combates de prueba con CPU · extractos',anchor='mt',font=font(17),fill=(237,228,213))
 repeat(head,32)
 prev=0
 for j,d in enumerate(Q,1):
  dim=d['size']; src=T/f"{dim}-{d['layout']}"; name=d['map']
  repeat(label(photo(src/'entrada.jpg'),f'{j}/9  •  {dim}v{dim}  •  {name}'),20)
  for pth in sorted(src.glob('frame-*.jpg')):
   repeat(label(photo(pth),f'{j}/9 · {dim}v{dim}',True),1)
  if d['layout']==2:
   repeat(label(photo(src/'cierre.jpg'),'Prueba de cierre: avance directo al límite de 2:00'),16)
  repeat(label(photo(src/'salida.jpg'),f'Salida  •  {name}'),11)
 p.stdin.close()
 if p.wait():raise SystemExit('Error al exportar')

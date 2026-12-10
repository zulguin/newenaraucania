from pathlib import Path
from PIL import Image, ImageDraw,ImageFont
import subprocess
D=Path(__file__).parent; W,H,FPS=864,530,16
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
scenes=[('cubierta0','PIEDRA DEL DUELO  ·  Disparo contra el pilar'),('flanco0','PIEDRA DEL DUELO  ·  El mismo disparo desde el flanco'),('espejo','CRIPTA DEL ESPEJO  ·  Cambio de flanco sin hacer daño'),('cubierta2','FOSO DE LAS BRASAS  ·  Cobertura real'),('flanco2','FOSO DE LAS BRASAS  ·  Ángulo abierto')]
out=D/'Newen_Arenas_Cobertura_y_Flancos.mp4'
cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','22','-threads','4','-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
with subprocess.Popen(cmd, stdin=subprocess.PIPE) as p:
 for prefix,label in scenes:
  photos=sorted((D/'tomas').glob(prefix+'-*.jpg'));assert photos
  for j,file in enumerate(photos):
   im=Image.new('RGB',(W,H),(11,16,22));im.paste(Image.open(file).convert('RGB'),(0,0));d=ImageDraw.Draw(im);d.text((20,496),label,font=font,fill=(255,246,220));b=im.tobytes()
   for _ in range(1+(j==len(photos)-1)*9):p.stdin.write(b)
 p.stdin.close();assert p.wait()==0

from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from subprocess import run
from scipy.io import wavfile
import numpy as np
data=[
 ('arco','ARCO · FRANCESA','Tensa, apunta y suelta desde el arco.'),
 ('arpon','ARPÓN · CHONO','Una mano firme; la estela de agua sale de la punta.'),
 ('baston','BASTÓN · BRUJO','Las dos manos sostienen el bastón; el hechizo nace en la gema.')]
N=53;root=Path('montaje');root.mkdir(exist_ok=True)
bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
text=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',21)
fine=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
audio=[]
for i,(key,title,caption) in enumerate(data):
 p=Path('tomas')/key
 sr,v=wavfile.read(p/'combate.wav');assert sr==24000 and len(v)==N*1200
 a=v.astype('float32')/32768
 ramp=np.linspace(0,1,960)[:,None];a[:960]*=ramp;a[-960:]*=ramp[::-1];audio.append(a)
 for j in range(N):
  frame=Image.new('RGB',(864,582),(10,24,29))
  frame.paste(Image.open(p/f'{j:03d}.jpg'),(0,46))
  d=ImageDraw.Draw(frame)
  d.text((18,10),title,font=bold,fill=(171,222,218))
  d.text((846,15),'NEWEN  /  PRUEBA 2.5D',anchor='rt',font=fine,fill=(213,218,211))
  d.rectangle((0,530,863,532),fill=(123,180,175))
  d.text((18,545),caption,font=text,fill=(243,237,220))
  frame.save(root/f'{i*N+j:04d}.jpg',quality=92)
wavfile.write('tomas.wav',24000,np.clip(np.concatenate(audio)*32767,-32760,32760).astype('int16'))
run(['ffmpeg','-v','error','-y','-framerate','20','-i','montaje/%04d.jpg','-i','tomas.wav','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest','Newen_Arco_Arpon_y_Baston.mp4'],check=True)

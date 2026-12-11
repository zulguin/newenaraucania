from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from scipy.io import wavfile
import numpy as np
from subprocess import run
from json import loads
path=Path('tomas')
frames=sorted(path.glob('*.jpg'))
assert len(frames)==108,len(frames)
meta=loads(Path('resultado.json').read_text())
R=24000;length=7.2
N=int(R*length)
sr,game=wavfile.read('pelea.wav');assert sr==R and game.shape==(N,2)
bg=run(['ffmpeg','-v','error','-ss','7','-i','../newen-sonido-estereo/pistas/colonos_pueblo.mp3','-t',str(length),'-ar',str(R),'-ac','2','-f','f32le','pipe:1'],capture_output=True,check=True).stdout
music=np.frombuffer(bg,'<f4').reshape(-1,2)
if len(music)<N:music=np.pad(music,((0,N-len(music)),(0,0)))
mix=game/32768*.87+music[:N]*.28
ramp=np.linspace(0,1,int(R*.14))[:,None];mix[:len(ramp)]*=ramp;mix[-len(ramp):]*=ramp[::-1]
wavfile.write('duelo-audio.wav',R,np.clip(mix*32767,-32766,32766).astype(np.int16))
P=Path('montaje');P.mkdir(exist_ok=True)
top=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',23)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
for i,src in enumerate(frames):
 im=Image.new('RGB',(900,604),(13,23,33)); im.paste(Image.open(src),(0,48));d=ImageDraw.Draw(im)
 d.text((18,11),'VILLA DE LA CORONA',font=top,fill=(242,220,172))
 d.text((880,15),'NEWEN  /  PRUEBA 2.5D',font=small,fill=(185,213,222),anchor="rt")
 d.rectangle((0,557,899,559),fill=(111,180,167))
 say=('La arquera cruza el camino del poblado.' if i<12 else 'El ladrón responde: ambos pueden perder vida.' if i<62 else 'Combate fuera de arena, junto a la casa de Sculta.')
 d.text((18,572),say,font=small,fill=(236,235,219))
 im.save(P/f'{i:03d}.jpg',quality=89)
run(['ffmpeg','-v','error','-y','-framerate','15','-i','montaje/%03d.jpg','-i','duelo-audio.wav','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest','Newen_Pelea_en_Villa_de_la_Corona.mp4'],check=True)

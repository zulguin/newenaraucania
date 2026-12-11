from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from scipy.io import wavfile
import numpy as np
from subprocess import run
import json
R=24000;FPS=20;FRAMES=62;SIZE=(960,650)
SAMPLES=FRAMES*R//FPS
raw=run(['ffmpeg','-v','error','-ss','0.30','-i','../newen-coliseo-music/Ruge_Coliseo_Newen.mp3','-t','3.1','-ar',str(R),'-ac','2','-f','f32le','pipe:1'],capture_output=True,check=True).stdout
bed=np.frombuffer(raw,'<f4').reshape(-1,2)
if len(bed)<SAMPLES:bed=np.pad(bed,((0,SAMPLES-len(bed)),(0,0)))
head=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
body=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',24)
fine=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
names=[('antes','ANTES','El tajo actual', 'Captura de juego · 1v1 · Cueva del Espejo'),
 ('despues','DESPUÉS','Carga más clara y reacción al impacto','Mismo tajo y daño · la música cede al contacto'),
 ('fallo','SI NO CONECTA','No hay reacción ni sonido de confirmación','El arma conserva su sonido al pasar por el aire')]
out=Path('montaje');out.mkdir(exist_ok=True);audio=[]
for n,(key,label,explain,desc) in enumerate(names):
 p=Path('final-tomas')/key; state=json.loads((p/'estado.json').read_text())
 sr,a=wavfile.read(p/'combate.wav');assert sr==R and len(a)==SAMPLES
 f=a/32768*.89
 t=np.arange(SAMPLES)/R;duck=np.ones_like(t)
 for cue in state['cues']:
  if cue['family']!='arenaContact':continue
  age=t-cue['time'];d1=(1-np.exp(-np.maximum(age,0)/.012));d2=np.exp(-np.maximum(age-.09,0)/.065)
  duck=np.minimum(duck,1-.29*d1*d2)
 mix=f+bed[:SAMPLES]*(.23*duck[:,None]);ramp=np.linspace(0,1,int(R*.06))[:,None]
 mix[:len(ramp)]*=ramp;mix[-len(ramp):]*=ramp[::-1];audio.append(mix)
 for j in range(FRAMES):
  src=Image.open(p/f'{j:03d}.jpg').resize((960,540),Image.Resampling.LANCZOS)
  canvas=Image.new('RGB',SIZE,(11,22,27));canvas.paste(src,(0,53));d=ImageDraw.Draw(canvas)
  accent=(222,186,123) if key=='antes' else (147,232,208)
  d.text((22,13),label,font=head,fill=accent)
  d.text((960-22,19),'NEWEN  /  LABORATORIO DE COMBATE',anchor='rt',font=fine,fill=(200,216,219))
  d.rectangle((0,590,959,592),fill=accent)
  d.text((22,601),explain,font=body,fill=(247,241,225));d.text((22,630),desc,font=fine,fill=(184,202,205))
  canvas.save(out/f'{n*FRAMES+j:04d}.jpg',quality=91,subsampling=0)
# Analysis replay: same crop and same contact-relative frame, no graphics drawn over the fight.
replay=Image.new('RGB',SIZE,(11,22,27));d=ImageDraw.Draw(replay)
d.text((22,18),'EL MISMO CONTACTO, DE CERCA',font=head,fill=(247,241,225))
for i,name in enumerate(["antes","despues"]):
 p=Path("final-tomas")/name; data=json.loads((p/'estado.json').read_text())
 hit=next(x['t'] for x in data['end']['log'] if x['phase']=="damage")
 at=data['end']['now']-3.1; j=max(0,min(FRAMES-1,round((hit-at+.045)*FPS)-1))
 sample=Image.open(p/f'{j:03d}.jpg').crop((324,171,584,364)).resize((450,334),Image.Resampling.LANCZOS)
 x=22+i*466;replay.paste(sample,(x,112));d.text((x,76),name.upper(),font=body,fill=(147,232,208) if i else (222,186,123))
d.text((22,477),'Izquierda: animación anterior. Derecha: retroceso del rival.',font=body,fill=(247,241,225))
d.text((22,516),'Mismos personajes, misma cámara 2.5D y mismos 10 puntos de daño.',font=fine,fill=(184,202,205))
for j in range(36):replay.save(out/f'{FRAMES*3+j:04d}.jpg',quality=92)
tail=bed[:round(R*1.8)].copy()*.125;tail[:len(ramp)]*=ramp;tail[-len(ramp):]*=ramp[::-1];audio.append(tail)
mix=np.concatenate(audio);peak=abs(mix).max()
if peak>.92:mix*=.92/peak
wavfile.write('comparacion.wav',R,np.round(mix*32767).astype(np.int16))
run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i','montaje/%04d.jpg','-i','comparacion.wav','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest','Newen_Antes_y_Despues_Golpe_2_5D.mp4'],check=True)

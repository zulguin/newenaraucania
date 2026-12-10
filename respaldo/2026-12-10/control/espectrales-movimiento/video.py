from pathlib import Path
import subprocess,sys,tempfile
from PIL import Image,ImageDraw,ImageFont
src,dest=map(Path,sys.argv[1:3]);scenes=[
 ('arena-puma','Puma Espectral / Garra eléctrica','Agazapada, doble garra y chispas al conectar.','#95ffee'),
 ('arena-dragon','Dragón Espectral / Aliento espectral','Abre las alas y descarga el aliento desde el hocico.','#b1edff'),
 ('arena-caballo','Caballo Fantasma / Cabalgata fantasma','Carga con estelas; el impacto abre grietas en el suelo.','#d3e5ff')]
face='/usr/share/fonts/truetype/dejavu/DejaVuSans'
title=ImageFont.truetype(face+'-Bold.ttf',23)
desc=ImageFont.truetype(face+'.ttf',15)
small=ImageFont.truetype(face+'-Bold.ttf',11)
with tempfile.TemporaryDirectory() as tmp:
  dir=Path(tmp);idx=0
  def put(frame):
    global idx
    frame.save(dir/f'{idx:04d}.jpg',quality=90);idx+=1
  for i,(slug,name,detail,accent) in enumerate(scenes,1):
    pictures=sorted(src.glob(f'{slug}-*.jpg'));assert len(pictures)==38,(slug,len(pictures))
    card=Image.new('RGB',(864,562),'#101922');p=ImageDraw.Draw(card)
    p.rectangle((0,0,864,4),fill=accent)
    p.text((17,11),name,font=title,fill='#fff2de')
    p.text((848,27),f'0{i} / 03',anchor='ra',font=small,fill=accent)
    p.text((18,540),detail,font=desc,fill='#e3edf0')
    p.text((847,545),'NEWEN / CAPTURA DE PRUEBA',anchor='rs',font=small,fill=accent)
    for j,file in enumerate(pictures):
      frame=card.copy()
      with Image.open(file) as im:frame.paste(im,(0,44))
      put(frame)
      if j in (4,36):put(frame)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','15','-i',str(dir/'%04d.jpg'),'-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],check=True)

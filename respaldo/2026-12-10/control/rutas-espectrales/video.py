from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import re,sys,subprocess,tempfile
src,dest=map(Path,sys.argv[1:3])
scenes=[
 ('puma','Puma Espectral','Selva','Paso, carrera, giro y frenada','Garra eléctrica · dos golpes y aturdimiento','#a3ffe8'),
 ('caballo','Caballo Fantasma','Europa','Del paso al galope por el camino','Cabalgata fantasma · embestida y grietas','#ccdeff'),
 ('espectral','Dragón Espectral','La Marca','Aleteo al avanzar y alas en reposo al frenar','Aliento espectral · congela y aturde','#a3effd'),
 ('bravakar','Bravakar','Valle Ancestral','Aleteo en el dragón de fuego',None,'#ffc799'),
 ('averna','Averna','Cordillera','Aleteo en la dragona de hielo',None,'#c1e5ff'),
 ('espuma','Draco de la Espuma','Frontera','Aleteo con el atlas del draco',None,'#b9ffec'),
 ('cuelebre','Cuélebre','Europa','Las alas se articulan sin mover al jinete',None,'#c5f4c1'),
]
f='/usr/share/fonts/truetype/dejavu/DejaVuSans'
large=ImageFont.truetype(f+'-Bold.ttf',22);small=ImageFont.truetype(f+'.ttf',15);caps=ImageFont.truetype(f+'-Bold.ttf',12)
with tempfile.TemporaryDirectory() as tmp:
 out=Path(tmp); seq=0
 for i,(tag,name,map,road,fight,col) in enumerate(scenes,1):
  parts=[(tag,road,"RECORRIDO")]+([(tag+"-combate",fight,"EN COMBATE")] if fight else [])
  for slug,note,phase in parts:
   frames=sorted(p for p in src.iterdir() if re.fullmatch(re.escape(slug)+r'-\d{3}\.jpg',p.name))
   assert len(frames)>=27,slug
   if not fight:frames=frames[8:35]
   card=Image.new('RGB',(864,560),'#121b23');p=ImageDraw.Draw(card)
   p.rectangle((0,0,864,4),fill=col)
   p.text((18,10),name+"  /  "+map,font=large,fill='#f4f3e7')
   p.text((848,22),phase,font=caps,anchor='rm',fill=col)
   p.text((18,543),note,font=small,anchor='lm',fill='#e9f3f2')
   p.text((847,543),f'NEWEN · PRUEBA {i}/7',font=caps,anchor='rm',fill=col)
   for j,im in enumerate(frames):
    canvas=card.copy()
    with Image.open(im) as image:canvas.paste(image,(0,40))
    for _ in range(4 if j==0 else 1):
     canvas.save(out/f'{seq:04d}.jpg',quality=88);seq+=1
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','12','-i',str(out/'%04d.jpg'),'-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],check=True)

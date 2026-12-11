from pathlib import Path
import subprocess as sp
I=[
 "../../newen-villa-duelo/Newen_Pelea_en_Villa_de_la_Corona.mp4",
 "../../newen-armas-identidad/Newen_Arco_Arpon_y_Baston.mp4",
 "../../newen-pulso/Newen_Antes_y_Despues_Golpe_2_5D.mp4"]
S=[
 (0,4.86,2.29,"Duelo en Villa de la Corona","Combate 2.5D en el poblado."),
 (1,.10,2.48,"Arco","Tensa, apunta y suelta."),
 (1,2.68,2.60,"Arpón","La estela de agua sale de la punta."),
 (1,5.34,2.55,"Bastón","El hechizo sale de la gema."),
 (2,3.16,2.90,"Impacto confirmado","El rival reacciona cuando conecta el golpe."),
 (0,1.19,3.00,None,None)]
F="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
crop=["crop=900:508:0:48", "crop=864:484:0:46", "crop=960:536:0:53"]
def draw(label,size,x,y,color,face=B):
 return f"drawtext=fontfile={face}:text='{label}':fontsize={size}:fontcolor={color}:x={x}:y={y}:expansion=none"
def box(x,y,w,h,color):return f"drawbox=x={x}:y={y}:w={w}:h={h}:color={color}:t=fill"
f=[]
for i,(src,st,du,title,desc) in enumerate(S):
 common=[f"trim=start={st}:duration={du}","setpts=PTS-STARTPTS",crop[src],"scale=1280:720:flags=lanczos","setsar=1","fps=30","format=yuv420p"]
 if title:
  text=[box(52,540,720,105,"0x0e1726@0.84"),box(52,540,5,105,"0x70d4c3"),
        draw(title,41,74,546,"0xf8ebd3"),draw(desc,25,75,596,"0xe2eaf0",F),
        box(52,654,306,32,"0x0e1726@0.88"),draw("CAPTURA DE PRUEBA",19,71,658,"0x89ded2")]
 else:
  text=[box(0,0,1280,720,"0x081422@0.29"),box(56,440,1168,241,"0x0d1926@0.92"),box(56,440,1168,5,"0x70d4c3"),
        draw("NEWEN SURVIVAL",60,87,464,"0xf9e9c4"),draw("Beta pública",34,88,550,"0x86dfce"),
        draw("zulguin.github.io/newenaraucania/modo-25d/",32,88,602,"0xf3f2e5",F),draw("El video muestra una versión de prueba.",19,89,647,"0xbdd1da",F)]
 f.append(f"[{src}:v]"+','.join(common+text)+f"[v{i}]")
 f.append(f"[{src}:a]atrim=start={st}:duration={du},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.025,afade=t=out:st={du-.06:.3f}:d=0.05[a{i}]")
f.append(''.join(f'[v{i}][a{i}]' for i in range(len(S)))+f'concat=n={len(S)}:v=1:a=1[outv][outa]')
base=["ffmpeg","-v","error","-y","-filter_complex_threads","2"]
for inp in I:base+=["-i",inp]
out='Newen_Jurado_Capturas_de_Juego.mp4'
sp.run(base+["-filter_complex",";".join(f),"-map","[outv]","-map","[outa]","-threads","4","-c:v","libx264","-preset","medium","-crf","19","-maxrate","2200k","-bufsize","4200k","-pix_fmt","yuv420p","-c:a","aac","-b:a","112k","-movflags","+faststart",out],check=True)
assert Path(out).stat().st_size < 5_000_000,Path(out).stat().st_size

"""Newen 2.5D: animatic using the game's own plates and music, no runtime plugins."""
from PIL import Image,ImageDraw,ImageOps,ImageFont,ImageFilter,ImageEnhance
from pathlib import Path
import math, random, subprocess
W,H,FPS,SECONDS=1280,720,24,13
here=Path(__file__).parent
frames=[Image.open(here/(x+'.png')).convert('RGB') for x in ('sc_valle','sc_puerto','sc_volcan')]
base_font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
serif='/usr/share/fonts/truetype/artifacts/playfair-display/PlayfairDisplay_400Regular.ttf'
bold='/usr/share/fonts/truetype/artifacts/playfair-display/PlayfairDisplay_700Bold.ttf'
def font(p,n):return ImageFont.truetype(p,n)
loc,copy,title,sub=font(base_font,17),font(serif,40),font(bold,82),font(base_font,18)
badge=Image.open(here/'logo.png').convert('RGBA').resize((100,100),Image.Resampling.LANCZOS)
seed=random.Random(219); particles=[(seed.uniform(0,1),seed.uniform(0,1),seed.random(),seed.uniform(.4,2.2)) for _ in range(85)]
# Grade once, then only crop and move at render time.
stills=[ImageEnhance.Contrast(ImageOps.fit(im,(1550,872))).enhance(1.025) for im in frames]
tints=[(5,22,20),(26,18,12),(34,8,7)]
stills=[Image.blend(im,Image.new('RGB',im.size,color),.13) for im,color in zip(stills,tints)]
grad=Image.new('RGBA',(W,H));gd=ImageDraw.Draw(grad)
for y in range(H):
    u=y/H;gd.line((0,y,W,y),fill=(6,10,14,round(63*max(0,1-u*6)+185*max(0,(u-.48)/.52)**1.4)))
smooth=lambda x: (lambda v:v*v*(3-2*v))(max(0,min(1,x)))
def frame_at(i,t):
    offsets=[(.38,.43),(.54,.46),(.32,.54)]
    crop=1.00+.115*smooth(t/3.5)
    w=stills[i].width/crop;h=stills[i].height/crop
    a,b=offsets[i];x=(stills[i].width-w)*a;y=(stills[i].height-h)*b
    im=stills[i].crop((x,y,x+w,y+h)).resize((W,H),Image.Resampling.LANCZOS).convert('RGBA')
    im=Image.alpha_composite(im,grad)
    ov=Image.new('RGBA',im.size);d=ImageDraw.Draw(ov)
    if i in (0,2):
      for u,v,ph,r in particles:
        if i==0 and ph>.43:continue
        z=(v-.03*t*(.55+ph))%1; xp=((u+t*.008*math.sin(ph*10))%1)*W;yp=z*H
        alpha=int((25 if i==0 else 117)*(.35+.65*math.sin(t*2+ph*6)**2))
        rgb=(232,210,140) if i==0 else (255,141,60)
        d.ellipse((xp-r,yp-r,xp+r,yp+r),fill=(*rgb,alpha))
    return Image.alpha_composite(im,ov)
labels=[('ARAUCANÍA','El bosque guarda memoria.'),('EUROPA','La historia cruza el mar.'),('CORDILLERA','La tierra despierta.')]
cuts=[0,3.25,6.5,9.35,13.0]
def spaced(d,s,x,y,f,color,track):
 for ch in s:
   d.text((x,y),ch,font=f,fill=color,anchor='lt');x+=d.textlength(ch,font=f)+track
def center(d,line,y,f,color,shadow=True):
 if shadow:d.text((W/2,y+2),line,font=f,fill=(1,2,3,color[3]),anchor='mt',stroke_width=2)
 d.text((W/2,y),line,font=f,fill=color,anchor='mt')
def render(t):
 stage=min(3,max(i for i in range(4) if t>=cuts[i]));time=t-cuts[stage]
 if stage<3:
   im=frame_at(stage,time)
   if stage and time<.54:
    im=Image.blend(frame_at(stage-1,cuts[stage]-cuts[stage-1]+time),im,smooth(time/.54))
   alpha=round(255*smooth((time-.30)/.55)*smooth((cuts[stage+1]-t-.14)/.48))
   ov=Image.new('RGBA',im.size);d=ImageDraw.Draw(ov)
   d.rectangle((80,542,132,544),fill=(225,191,108,alpha))
   spaced(d,labels[stage][0],80,563,loc,(244,214,155,alpha),5)
   d.text((80,596),labels[stage][1],fill=(255,249,231,alpha),font=copy,anchor='lt',stroke_width=1,stroke_fill=(15,11,12,alpha))
   im=Image.alpha_composite(im,ov)
   if stage==0 and t<.55:im=Image.blend(Image.new('RGBA',im.size,(4,6,8,255)),im,smooth(t/.55))
 else:
   im=frame_at(2,3.15+time)
   dark=Image.new('RGBA',im.size,(9,13,17,255))
   im=Image.blend(im,dark,.78*smooth(time/.85))
   ov=Image.new('RGBA',im.size);d=ImageDraw.Draw(ov)
   a=int(255*smooth((time-.27)/.76)*smooth((13-t)/.53))
   if a:
    b=badge.copy();b.putalpha(b.getchannel('A').point(lambda x:x*a//255));ov.alpha_composite(b,(W//2-50,190))
    center(d,"Newen Survival",318,title,(255,239,195,a))
    d.rectangle((W//2-112,428,W//2+112,429),fill=(218,172,94,a))
    center(d,"DOS MUNDOS · UNA HISTORIA",463,sub,(251,222,157,a))
   im=Image.alpha_composite(im,ov)
 return im.convert('RGB')
if __name__=='__main__':
 command=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0',
          '-i',str(here/'colonos_camino.mp3'),'-af','volume=1.716,afade=t=in:st=0:d=0.6,afade=t=out:st=11.66:d=1.34',
          '-c:a','aac','-b:a','128k','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart','-t',str(SECONDS),str(here/'Newen_Intro_Cinematica.mp4')]
 out=subprocess.Popen(command,stdin=subprocess.PIPE)
 for i in range(SECONDS*FPS):out.stdin.write(render(i/FPS).tobytes())
 out.stdin.close()
 if out.wait()!=0:raise SystemExit('Falló el render')
 for t in (1.8,5.,7.95,11.35):render(t).resize((512,288),Image.Resampling.LANCZOS).save(here/f'still-{t}.jpg')

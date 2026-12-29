from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
from scipy.ndimage import label,find_objects,binary_dilation
from pathlib import Path
import numpy as np, math, subprocess, random
P=Path(__file__).parent; W,H=960,540; FPS=30; D=8.2
bg=ImageOps.fit(Image.open(P.parent/'newen653'/'background.png').convert('RGB'),(W,H),Image.Resampling.LANCZOS)
title=Image.open(P.parent/'newen653'/'title.png').convert('RGBA')
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def components(path,minimum=20000):
 a=np.array(Image.open(path).convert('RGBA')); lab,n=label(a[:,:,3]>50); sz=np.bincount(lab.ravel()); objs=find_objects(lab); out=[]
 for i in np.where(sz>minimum)[0]:
  if i==0:continue
  ys,xs=objs[i-1]; y0=max(0,ys.start-4);y1=min(a.shape[0],ys.stop+4);x0=max(0,xs.start-4);x1=min(a.shape[1],xs.stop+4)
  b=a[y0:y1,x0:x1].copy(); m=binary_dilation(lab[y0:y1,x0:x1]==i,iterations=3); b[:,:,3]=np.where(m,np.clip((b[:,:,3].astype(float)-6)*255/244,0,255),0).astype('uint8')
  sp=Image.fromarray(b);out.append((x0+(x1-x0)/2,y0+(y1-y0)/2,sp))
 return out
main=components(P.parent/'newen653'/'atlas.png'); rows=[[v for v in main if v[1]<350],[v for v in main if 350<=v[1]<670],[v for v in main if v[1]>=670]]
dragon,origin,colon=[[v[2] for v in sorted(row,key=lambda v:v[0])] for row in rows]; assert list(map(len,[dragon,origin,colon]))==[4,4,4]
runs=components(P.parent/'newen653'/'run_atlas.png'); runrows=[[v for v in runs if v[1]<445],[v for v in runs if v[1]>=445]]
runorigin,runcolon=[[v[2] for v in sorted(row,key=lambda v:v[0])] for row in runrows]
assert len(runorigin)==4 and len(runcolon)==4, [len(runorigin),len(runcolon)]
attacks=components(P/'attack_atlas.png'); attackrows=[[v for v in attacks if v[1]<510],[v for v in attacks if v[1]>=510]]
axe,gun=[[v[2] for v in sorted(row,key=lambda v:v[0])] for row in attackrows];assert len(axe)==3 and len(gun)==3
extra=components(P.parent/'newen653'/'enemies.png')
wolf=[v[2] for v in sorted([x for x in extra if x[1]<410],key=lambda v:v[0])]
others=sorted([x for x in extra if x[1]>=410],key=lambda v:v[0]); titan,bird,fish1,fish2=[x[2] for x in others]
assert len(wolf)==3
for k,im in enumerate(dragon+origin+colon+wolf+[titan,bird,fish1,fish2]): im.save(P/f'sprite_{k:02d}.png')
def cl(x):return max(0.,min(1.,x))
def ease(x):x=cl(x);return x*x*(3-2*x)
def lerp(a,b,t):return a+(b-a)*t
def place(im,sp,x,y,s=1,rot=0,alpha=1,flip=False,squash=1):
 if flip:sp=ImageOps.mirror(sp)
 d=(max(1,round(sp.width*s)),max(1,round(sp.height*s*squash)))
 sp=sp.resize(d,Image.Resampling.LANCZOS)
 if rot:sp=sp.rotate(rot,Image.Resampling.BICUBIC,expand=True)
 if alpha<.999:sp.putalpha(sp.getchannel('A').point(lambda v:round(v*alpha)))
 im.alpha_composite(sp,(round(x-sp.width/2),round(y-sp.height)))
def shadow(im,x,y,w,h,alpha=.55):
 sh=Image.new('RGBA',(W,H));d=ImageDraw.Draw(sh);d.ellipse((x-w/2,y-h/2,x+w/2,y+h/2),fill=(8,8,16,int(155*alpha)));im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
def polyline_energy(im,pts,col,width=8):
 fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx);d.line(pts,fill=(*col,160),width=int(width*4),joint='curve')
 im.alpha_composite(fx.filter(ImageFilter.GaussianBlur(width*1.5)))
 d=ImageDraw.Draw(im);d.line(pts,fill=(*col,235),width=width,joint='curve');d.line(pts,fill=(239,254,255,255),width=max(2,width//3),joint='curve')
def orb(im,x,y,r,col,a=1):
 fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx)
 d.ellipse((x-r*2,y-r*2,x+r*2,y+r*2),fill=(*col,int(110*a)));im.alpha_composite(fx.filter(ImageFilter.GaussianBlur(max(2,r*.7))))
 d=ImageDraw.Draw(im);d.ellipse((x-r,y-r,x+r,y+r),fill=(*col,int(185*a)));d.ellipse((x-r*.42,y-r*.42,x+r*.42,y+r*.42),fill=(238,252,255,int(255*a)))
def splash(im,t,x,y,strength):
 fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx);rr=random.Random(177)
 for i in range(80):
  phase=(t*(.68+rr.random()*.5)+rr.random())%1
  vx=rr.uniform(-1,1);dx=vx*phase*160*strength;dy=-math.sin(math.pi*phase)*rr.uniform(25,110)*strength
  r=rr.uniform(1.2,4.5)*(1-phase*.6);a=int(200*math.sin(math.pi*phase))
  d.ellipse((x+dx-r,y+dy-r,x+dx+r,y+dy+r),fill=(193,240,255,a))
 for i in range(5):
  u=(t*.8+i*.2)%1; xr=(40+u*160)*strength;yr=xr*.18
  d.arc((x-xr,y-yr,x+xr,y+yr),10,175,fill=(215,247,255,int(145*(1-u))),width=max(1,int(4*(1-u))))
 im.alpha_composite(fx)
def embers(im,t,burst=0):
 fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx);rr=random.Random(33)
 for i in range(57):
  k=(t*rr.uniform(.15,.55)+rr.random())%1
  x=(rr.random()*W+70*t)%W;y=H-(rr.random()*H*.7+k*90)%H
  r=1+rr.random()*2;d.ellipse((x-r,y-r,x+r,y+r),fill=(255,174,75,int(70*math.sin(math.pi*k))))
 im.alpha_composite(fx)
def glow_flash(im,amount):
 if amount>0:im.alpha_composite(Image.new('RGBA',(W,H),(220,243,255,int(220*cl(amount)))))
def frame(t):
 # True sprite key poses instead of whole-image deformation. Each actor has
 # independent position, size, animation state and reaction to the impact.
 im=bg.convert('RGBA')
 if t<2.15:
  rise=ease((t-.18)/1.05); idx=0 if t<.48 else 1 if t<1.17 else 2 if t<1.79 else 3
  xx=515+20*math.sin(t*2); y=390-20*rise
  s=.96+rise*.17
  place(im,dragon[idx],xx,y,s,rot=-2*math.sin(t*5),squash=1+.025*math.sin(t*7))
  # Restore foreground surf over the lowest portion of the creature.
  surf=bg.crop((0,318,W,375)).convert('RGBA');mask=Image.new('L',(W,57));md=ImageDraw.Draw(mask)
  for j in range(57):md.line((0,j,W,j),fill=int(255*ease((j-5)/44)))
  surf.putalpha(mask);im.alpha_composite(surf,(0,318))
  splash(im,t,xx,y-14,1.36)
  for i,sp in enumerate((fish1,fish2)):
   q=(t*1.1+i*.48)%1;fx=758-i*70+88*(q-.5);fy=367-125*math.sin(math.pi*q)
   place(im,sp,fx,fy,.15+q*.015,rot=20-85*q)
   splash(im,t+i*.2,fx,366,.21)
  if t>=1.2:
   a=cl((t-1.2)*4);fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx)
   for i in range(9):
    k=(t*1.4+i*.12)%1; x=345-150*k; y=116-15*k+i*7
    d.line((x,y,x-30,y+7),fill=(158,227,255,int(140*(1-k)*a)),width=2)
   im.alpha_composite(fx)
 elif t<3.75:
  u=t-2.15
  place(im,dragon[2 if u<.7 else 3],520,355,1.05,rot=-3*math.sin(u*7))
  splash(im,t,520,345,1.18)
  # Winged serpent makes a clear diagonal flight, rocks charge and wolf leaps.
  place(im,bird,lerp(1000,615,ease(u/1.45)),lerp(245,252,ease(u/1.45))+15*math.sin(u*7),.46,rot=lerp(18,-18,u/1.6),squash=1+.16*math.sin(u*11))
  tx=lerp(75,240,ease(u/1.25));ty=421+7*math.sin(u*14)
  shadow(im,tx,424,132,17);place(im,titan,tx,ty,.48,rot=5*math.sin(u*7),squash=1+.035*math.sin(u*15))
  bx=lerp(990,760,ease(u/1.25));by=435-55*max(0,math.sin(cl(u/1.2)*math.pi))
  wi=0 if u<.55 else 1 if u<1.14 else 2
  shadow(im,bx,438,155,22);place(im,wolf[wi],bx,by,.49,rot=-7*math.sin(u*4))
  embers(im,t)
 else:
  u=t-3.75
  hit=ease((u-1.73)/.18)*(1-ease((u-2.16)/.45))
  dx=hit*85; dy=-hit*28
  # Distinct roar, lunge, and knocked-back states.
  dr=2 if u<1.45 or u>2.05 else 3
  place(im,dragon[dr],489+dx,352+dy,1.04-.15*hit,rot=hit*12)
  splash(im,t,488+dx,348+dy,.95)
  # Secondary beasts move independently, recoil from the magic collision.
  place(im,bird,695+hit*90,209-hit*62,.34,rot=-10*math.sin(u*6)-hit*20,squash=1+.13*math.sin(u*9))
  place(im,titan,167-hit*90,378+4*math.sin(t*8),.35,rot=hit*14)
  place(im,wolf[2 if u<1.5 else 0],793+hit*90,388-hit*38,.35,rot=-hit*17)
  embers(im,t)
  # Sprint cycle alternating two genuine painted stride silhouettes.
  run=ease(u/1.1); x1=lerp(-160,246,run);x2=lerp(1120,714,run)
  if u<1.10: k=int(u*12)%4; stride=math.sin(u*math.tau*3);lift=7+10*abs(stride); scale=.69+.15*run
  elif u<1.48:k=2;lift=0;scale=.84
  else:k=3;lift=0;scale=.86
  surge=ease((u-1.43)/.21)*12
  x1+=surge; x2-=surge
  y=519-lift
  for x in (x1,x2):shadow(im,x,519,140,22,.65)
  if u<1.10:
   a=runorigin[k];b=runcolon[k]
   place(im,a,x1,y,scale*origin[0].height/a.height,rot=0)
   place(im,b,x2,y,scale*colon[0].height/b.height,rot=0)
  else:
   # Identical costumes, distinct illustrated wind-up, impact and recovery.
   # The weapons appear only in this cinematic as magical storytelling props.
   ai=0 if u<1.43 else 1 if u<1.82 else 2
   gi=0 if u<1.52 else 1 if u<1.79 else 2
   place(im,axe[ai],x1,y,.65)
   place(im,gun[gi],x2+(7 if gi==1 else 0),y,.56,rot=-3 if gi==1 else 0)
  if u>=1.10 and u<2.35:
   charge=ease((u-1.1)/.30); fade=1-ease((u-2.05)/.3)
   dest=(480,235)
   # Olive-cyan axe wind-up spark, painted sweeping arc and traveling crescent.
   if u<1.43:
    orb(im,x1-69,223,5+charge*9,(75,226,183),.75)
   else:
    q=ease((u-1.43)/.31);cx=lerp(x1+120,dest[0],q);cy=lerp(345,dest[1],q)
    for band,co in [(19,(25,145,133)),(9,(49,229,207)),(3,(217,255,246))]:
     pts=[]
     for j in range(29):
      r=j/28;ang=math.pi*lerp(-.75,.67,r)
      pts.append((cx+math.cos(ang)*(41+q*20),cy+math.sin(ang)*(65+q*5)))
     fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx);d.line(pts,fill=(*co,int(220*fade)),width=band,joint='curve')
     if band==19:im.alpha_composite(fx.filter(ImageFilter.GaussianBlur(9)))
     im.alpha_composite(fx)
   # The second attack is a golden fantastical shotgun burst, visibly distinct
   # from the axe's arc. Short muzzle flash, fan of magical streaks and smoke.
   muzzle=(x2-125,300 if u>=1.52 else 271)
   if u<1.52:
    orb(im,*muzzle,4+charge*6,(255,191,90),.7)
   else:
    shot=cl((u-1.52)/.22)
    if shot<.8:
     flash=1-shot;orb(im,*muzzle,10+flash*16,(255,185,60),flash)
     d=ImageDraw.Draw(im)
     for j in range(7):
      ang=j*math.tau/7;d.line((muzzle[0],muzzle[1],muzzle[0]+math.cos(ang)*28*flash,muzzle[1]+math.sin(ang)*28*flash),fill=(255,236,154),width=2)
    for j in range(7):
     r=j-3;v=cl((u-1.52-r*.008)/.25)
     if v<=0:continue
     px=lerp(muzzle[0],dest[0]+r*4,v);py=lerp(muzzle[1],dest[1]+r*4,v)
     tx=lerp(muzzle[0],dest[0]+r*4,max(0,v-.27));ty=lerp(muzzle[1],dest[1]+r*4,max(0,v-.27))
     polyline_energy(im,[(tx,ty),(px,py)],(255,167,54),3)
    fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx)
    for j in range(4):
     z=cl((u-1.52)/.38);r=5+z*15+j*2;x=muzzle[0]-j*6-z*17;y=muzzle[1]-j*4-z*22
     d.ellipse((x-r,y-r,x+r,y+r),fill=(166,169,170,int(62*(1-z))))
    im.alpha_composite(fx.filter(ImageFilter.GaussianBlur(5)))
   if u>1.66:
    z=cl((u-1.66)/.58);orb(im,480,235,8+14*z,(239,244,255),1-z)
    fx=Image.new('RGBA',(W,H));d=ImageDraw.Draw(fx);rr=random.Random(453)
    for i in range(40):
     a=rr.random()*math.tau;r=(40+rr.random()*400)*z;X=480+math.cos(a)*r;Y=235+math.sin(a)*r
     d.line((X,Y,X+math.cos(a)*25,Y+math.sin(a)*25),fill=(255,233,164,int(240*(1-z))),width=2)
    im.alpha_composite(fx)
    glow_flash(im,.63*math.sin(math.pi*z))
  if t>=6.05:
   f=ease((t-6.05)/.5)
   im.alpha_composite(Image.new('RGBA',(W,H),(5,10,21,int(226*f))))
   mw=int(700*(.94+.06*f));mh=round(title.height*mw/title.width);mark=title.resize((mw,mh),Image.Resampling.LANCZOS);mark.putalpha(mark.getchannel('A').point(lambda v:round(v*f)));im.alpha_composite(mark,((W-mw)//2,round(H*.46-mh/2)))
   
 # subtle dark edge, much less intense than previous slide
 return im.convert('RGB')
out=P/'intro.mp4'
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
pipe=subprocess.Popen(cmd,stdin=subprocess.PIPE)
samples=[.25,1.0,1.5,2.0,2.4,3.1,3.9,4.4,4.9,5.3,5.6,6.0,7.6]
for i in range(round(D*FPS)):
 t=i/FPS;im=frame(t);pipe.stdin.write(im.tobytes())
 if any(abs(t-s)<.5/FPS for s in samples):im.save(P/f'frame_{i:03d}.jpg',quality=89)
pipe.stdin.close();assert pipe.wait()==0
print('ANIMATION654',out,out.stat().st_size)

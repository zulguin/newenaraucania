import numpy as np
from scipy import signal
from scipy.io import wavfile
import re, json
from pathlib import Path
R=44100; beat=60/132; bars=34; N=round((bars*4*beat+1.2)*R); rng=np.random.default_rng(11367)
band=np.zeros((N,2)); vox=band.copy()
def put(a,t,start,gain,pan=0):
 d=round(start*R); d=max(d,0); n=min(len(a),len(t)-d)
 if n>0:t[d:d+n]+=a[:n,None]*gain*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])
def time(d):return np.arange(round(d*R))/R
def freq(n):return 440*2**((n-69)/12)
def filt(x,h,k='lowpass',o=2):return signal.sosfilt(signal.butter(o,h,btype=k,fs=R,output='sos'),x,axis=0)
def env(t,d,a=.007,r=.035):return np.sin(np.minimum(1,t/a)*np.pi/2)**2*np.sin(np.minimum(1,np.maximum(0,d-t)/r)*np.pi/2)**2
def pluck(n,d,palm,side):
 t=time(d); f=freq(n)*2**(side/450)
 phase=2*np.pi*f*t+.016*np.sin(2*np.pi*6.1*t); decay=17 if palm else 4.1
 x=sum((np.sin(phase*j+j*.12)+.12*np.sin(phase*j*1.0008+j*.19))*(1-.24*(j%3==0))*np.exp(-t*(decay+j*.48))/(j**.8) for j in range(1,22))
 x+=.07*filt(rng.standard_normal(len(t)),[1200,5700],'bandpass')*np.exp(-t*75)
 return x*env(t,d,.004,.040)
def guitar(bar,roots,full):
 for i,(offset, n,length) in enumerate(roots):
  for side in [-1,1]:
   d=length*beat; x=pluck(n,d,length<.66,side)+.53*pluck(n+7,d,length<.66,side)+.28*pluck(n+12,d,length<.66,side)
   x=filt(filt(np.tanh(x*2.4),[92,4600],'bandpass'),[800,1900],'bandstop',1)*.75
   put(x,band,(bar*4+offset)*beat+.013*(side==1),(.16 if full else .13)*(1-.11*(i%2)),side*.88)
  t=time(d); p=2*np.pi*freq(n-12)*t; x=np.tanh(1.35*(np.sin(p)+.24*np.sin(p*2)+.27*np.sin(p*3)))*env(t,d,.010,.045)
  put(x,band,(bar*4+offset)*beat,.155,0)
def drum(k,d,p):
 t=time(d); noise=rng.standard_normal(len(t))
 if k=='kick':return (np.sin(2*np.pi*(48*t+36*(1-np.exp(-28*t))/28))*np.exp(-t*14)+.18*filt(noise,[1000,3400],'bandpass')*np.exp(-t*110))*env(t,d,.002,.016)
 if k=='toms':return (.78*np.sin(2*np.pi*(p*t+29*(1-np.exp(-20*t))/20))*np.exp(-t*7)+.29*np.sin(2*np.pi*p*1.53*t)*np.exp(-t*12)+.08*noise*np.exp(-t*31))*env(t,d,.002,.04)
 if k=='snare':return (.75*filt(noise,[900,6500],'bandpass')*np.exp(-t*18)+.27*np.sin(2*np.pi*173*t)*np.exp(-t*29))*env(t,d,.002,.02)
 return filt(noise,5500,'highpass')*np.exp(-t*(5 if d>.6 else 29))*env(t,d,.004,.025)
for b in range(bars):
 full=b in list(range(10,18))+list(range(23,34))
 root=tuple(([38,34,41,36] if full else [38,38,39,36]))[(b-10)%4]
 st=b<2 or b in [22,33]
 if st:
  riff=[(0,root,2.1),(2.5,root,1.47)] if b<33 else [(0,38,3.95)]
 elif full:
  riff=[(0,root,1.44),(1.5,root,.39),(2,root,1.47),(3.5,root+7,.44)]
 else:
  riff=[(0,root,.42),(.5,root,.34),(1,root,.38),(1.5,root,.40),(2,root+12,.48),(2.75,root,.30),(3.25,root+7,.40),(3.75,root,.24)]
 guitar(b,riff,full)
 for m in ([0,2,3.5] if st else [0,.5,1.75,2,2.5,3.75] if full else [0,1.5,2,2.75,3.5]):
  put(drum('kick',.28,0),band,(b*4+m)*beat,.21 if m==0 else .143,0)
 for j in ([0,1.5,3] if st else [0,2.5] if full else ([0,3.5] if b%2 else [])):
  put(drum('toms',.52,[64,77,87][int(j)%3]),band,(b*4+j)*beat,.21 if st else .091,.4*np.sin(j))
 if not st:
  for j in [1,3]:put(drum('snare',.24,0),band,(b*4+j)*beat,.182,.025)
  for j in np.arange(0,4,.5):put(drum('cym',.115,0),band,(b*4+j)*beat,.046 if j%1==0 else .025,.47)
 if b in [0,2,10,14,18,23,27,31,33]: put(drum('cym',1.75,0),band,b*4*beat,.049,-.62)
# Exact syllables and original Spanish words, all voices generated on the same score.
verse=[
 ("Se a-bre el por-tón","Se abre el portón"),
 ("tiem-bla la pie-dra","tiembla la piedra"),
 ("la a-re-na ar-de","la arena arde"),
 ("re-tum-ba la tie-rra","retumba la tierra"),
 ("Mi-ro el sol","Miro el sol"),
 ("res-pi-ro hon-do","respiro hondo"),
 ("un pa-so al fren-te","un paso al frente"),
 ("y ru-ge el fon-do","y ruge el fondo")]
chor=[
 ("¡Ru-ge co-li-se-o!","¡Ruge, coliseo!"),
 ("¡Nue-en de pie!","¡Newen, de pie!"),
 ("Que sue-ne la tri-bu-na","Que suene la tribuna"),
 ("¡No nos van a ven-cer!","¡No nos van a vencer!"),
 ("¡Ru-ge co-li-se-o!","¡Ruge, coliseo!"),
 ("Re-sis-te el co-ra-zón","Resiste el corazón"),
 ("Tiem-bla to-da la a-re-na","Tiembla toda la arena"),
 ("¡So-mos la o-va-ción!","¡Somos la ovación!")]
bridge=[("Si cai-go en la a-re-na","Si caigo en la arena"),("me vuel-vo a le-van-tar","me vuelvo a levantar"),("los tam-bo-res me lla-man","los tambores me llaman"),("es ho-ra de lu-char","es hora de luchar")]

FORM={'a':(760,1160,2440,3210),'e':(495,1870,2490,3280),'i':(285,2220,2950,3480),'o':(500,910,2370,3150),'u':(310,820,2190,3040)}
def hf(midi,d,v,v2=None,shift=0,vib=1,reason='voice'):
 t=time(d); f0=freq(midi)*2**(shift/1200)
 vibr=(1-np.exp(-np.maximum(0,t-.08)*8))*.006*vib*np.sin(2*np.pi*(5.35+.13*shift/17)*t)
 slide=-.025*np.exp(-t*36)+.012*(t/d)**4
 P=2*np.pi*np.cumsum(f0*(1+vibr+slide))/R
 y=0*t
 fm=np.array(FORM[v],float); to=None if v2 is None else np.array(FORM[v2],float)
 bridge=np.clip((t/d-.59)/.32,0,1) if to is not None else None
 voice_shift=1+shift*.00085
 for h in range(1,min(62,int(7500/f0))):
  f=f0*h
  res=.075
  for k,(q,b,a) in enumerate(zip(fm,[99,151,255,420],[1.7,1.1,.48,.29])):
   q=(q if to is None else q+(to[k]-q)*bridge)*voice_shift
   res+=a*np.exp(-.5*((f-q)/b)**2)
  y+=np.sin(h*P+.067*h*h+shift*.014*h)*(res/h**.83)
 y+=.04*filt(rng.standard_normal(len(t)),[1200,3600],'bandpass')*(.63+.37*np.sin(P))
 return (.6 if reason=='nasal' else 1)*env(t,d,.017,min(.051,d/3))*y
def cons(c,d,nn,shift):
 t=time(d)
 if not c:return 0*t
 if c in ('m','n','l','ll','ñ','r','rr','v','b','d','g','y'):
  f=freq(nn)*2**(shift/1200); p=2*np.pi*f*t
  base=.44*np.sin(p)+.28*np.sin(2*p)+.13*np.sin(3*p)+.10*np.sin(7*p)
  if c in ('r','rr'):base*=.24+.76*np.sin(2*np.pi*28*t)**2
  if c in ('b','v','d','g'):base*=np.clip((t+.008)/.036,0,1)
  return .75*base*env(t,d,.008,.015)
 ranges={'s':[4700,9500],'z':[4800,9500],'ch':[2250,6200],'j':[950,3500],'f':[2000,6400],'p':[520,2800],'t':[1750,4800],'k':[870,3400],'c':[1050,3600],'q':[1100,3500]}
 noise=filt(rng.standard_normal(len(t)),ranges.get(c,[900,4600]),'bandpass')
 if c in ('p','t','k','c','q','ch'):noise*=np.exp(-np.maximum(0,t-.005)*32)
 return noise*.73*env(t,d,.002,.014)
def sing(s,d,n,shift):
 s=s.lower().translate(str.maketrans('áéíóúü','aeiouu'))
 s=re.sub(r'[^a-zñ]','',s)
 s=s.replace('que','ke').replace('qui','ki').replace('gue','ge').replace('gui','gi')
 mm=re.fullmatch(r'([^aeiou]*)([aeiou]+)([^aeiou]*)',s)
 if not mm:return np.zeros(round(d*R))
 pre,vs,post=mm.groups();pre=pre.replace('h','')
 lead=.031 if len(pre)==1 else .043 if pre else .003
 tail=.045 if post else .006
 if pre in ('s','ch','rr'):lead=.050
 vv=vs[0];v2=vs[1] if len(vs)>1 else None
 if len(vs)>1 and vv in 'iu' and v2 not in 'iu':vv,v2=v2,vv
 on=cons(pre if pre in ('rr','ch','ll') else pre[:1],lead,n,shift)
 trail=cons(post[-1:],tail,n,shift)
 voiced=hf(n,max(.015,d-lead-tail),vv,v2,shift)
 return np.r_[on,voiced,trail]
# Phrase pitches, emphasize bar beats and extend the last open vowel into a real melody.
melody0=[[50,50,53,52,50,50],[50,53,55,53,52,50],[51,51,55,53,51,50],[48,48,51,53,52,50]]
melody1=[[62,62,65,64,62,57,62,62],[58,58,62,65,65,62,58,58],[60,60,65,65,67,65,60,60],[60,60,67,65,64,62,60,60]]
timings=[]
for base,section,heavy in [(2,verse,False),(10,chor,True),(18,bridge,False),(23,chor,True)]:
 for idx,(syl,words) in enumerate(section):
  row=base+idx
  syll=re.split(r'[- ]+',syl); l=len(syll)
  seq=(melody1 if heavy else melody0)[idx%4]
  pickup=0.045
  durs=np.array([1.]*(l-1)+[1.45 if heavy else 1.32]); durs=durs/durs.sum()*3.66*beat
  pos=row*4*beat+pickup
  timings.append((round(pos,2),words))
  for j,(w,hold) in enumerate(zip(syll,durs)):
   note=seq[min(j,len(seq)-1)]
   put(sing(w,hold*.97,note,0),vox,pos,.51 if heavy else .52,0)
   if heavy:
    for k,(detune,pan,delay) in enumerate([(-14,-.76,.024),(12,.72,.034),(-6,-.4,.017),(6,.44,.028)]):
     put(sing(w,hold*.99,note if k<2 else note-12,detune),vox,pos+delay,.100 if k<2 else .095,pan)
   elif idx in [3,7] and j>=l-2:
    put(sing(w,hold*.97,note,-11),vox,pos+.03,.095,.55)
   pos+=hold
# Final four sustained syllables before the final unresolved->root guitar chord.
for j,(w,m) in enumerate(zip(['Nue','en','de','pie'],[62,65,64,62])):
 for cents,pan,dl,vol in [(0,0,0,.48),(-12,-.72,.018,.16),(12,.72,.037,.16)]:
  put(sing(w,beat*.96,m,cents),vox,(31*4+j)*beat+dl,vol,pan)
timings.append((round(31*4*beat,2),'¡Newen, de pie!'))
# Stadium stereo early reflections stay mostly behind the centered dry lead.
dry=vox.copy()
for delay,gain in [(.049,.08),(.097,.055),(.174,.045),(.254,.036),(.337,.024),(.510,.018)]:
 sam=round(delay*R); vox[sam:]+=dry[:-sam,::-1]*gain
dry=band.copy()
for delay,gain in [(.031,.075),(.072,.065),(.132,.047),(.239,.039),(.391,.022)]:
 sam=round(delay*R); band[sam:]+=dry[:-sam,::-1]*gain
# Leave consonants in front of guitars; the band stays powerful in the spaces.
amp=np.sqrt(np.mean(dry*0+vox**2,axis=1))
amp=filt(amp,10)
band=band*(1-.26*np.minimum(1,amp/.18))[:,None]
mix=filt(vox+band,38,'highpass'); mix=np.tanh(mix*1.32); mix*=.887/np.max(np.abs(mix))
wavfile.write('Ruge_Coliseo_48k-pre.wav',R,np.asarray(mix*32767,dtype=np.int16))
wavfile.write('Voz_Ruge_Coliseo_QA.wav',R,np.asarray((vox*.87/max(.87,np.max(abs(vox))))*32767,dtype=np.int16))
Path('Letra_Ruge_Coliseo.txt').write_text('RUGE, COLISEO\nNewen Survival — Arena PvP\n\n'+'\n'.join(f'[{seconds:05.2f}] {lyric}' for seconds,lyric in timings)+'\n',encoding='utf-8')
Path('stats.json').write_text(json.dumps({'duration_s':round(N/R,3),'bpm':132,'vocal_lines':len(timings),'stereo_r':float(np.corrcoef(mix.T)[0,1]),'lr_difference_rms':float(np.sqrt(np.mean((mix[:,0]-mix[:,1])**2))), 'peak':float(np.max(abs(mix)))},indent=2))

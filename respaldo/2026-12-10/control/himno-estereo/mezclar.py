from pathlib import Path
import subprocess,sys,wave
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
import warnings
warnings.filterwarnings('ignore',category=wavfile.WavFileWarning)
SR=44100; BPM=108; beat=60/BPM; bars=20; duration=bars*4*beat
N=round(duration*SR); out=np.zeros((N,2),dtype=np.float32); rng=np.random.default_rng(205106)
def env(t,dur,a,r):
 x=np.minimum(1,t/max(.004,a));y=np.minimum(1,np.maximum(0,(dur-t)/max(.006,r)));return x*x*(3-2*x)*y*y*(3-2*y)
def hz(m):return 440*2**((m-69)/12)
def put(sig,start,amp,pan=0):
 l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
 seg=(np.arange(len(sig))+round(start*SR))%N
 if sig.ndim==2:
  mid=sig.mean(axis=1);side=(sig[:,0]-sig[:,1])*.68
  out[seg,0]+=amp*(l*mid+side*.52);out[seg,1]+=amp*(r*mid-side*.52)
 else:
  out[seg,0]+=amp*l*sig;out[seg,1]+=amp*r*sig
def load(name,midi=0):
 sample_dir=Path(__file__).with_name("samples")
 rate,data=wavfile.read(sample_dir/(name+".wav"))
 x=data.astype(np.float32)/np.iinfo(data.dtype).max
 if x.ndim==1:x=np.repeat(x[:,None],2,axis=1)
 peak=max(.01,float(np.max(np.abs(x))));start=np.flatnonzero(np.max(np.abs(x),axis=1)>peak*.035)
 if len(start):x=x[max(0,start[0]-round(rate*.012)):]
 rms=np.sqrt(np.mean(x[:max(1,min(len(x),rate))]**2))
 return (rate,x/max(.027,rms)/3.45,midi)
BANK={"brass":[load("horn_d",74),load("horn_f",77)],"strings":[load("vln_g",79),load("vln_d",86)],"spic":[load("spic_g",79)],"timp":[load("timp")],"snare":[load("snare")]}
def acoustic(kind,m,t,d,amp,pan):
 rate,x,root=min(BANK[kind],key=lambda a:abs(a[2]-m))
 n=round(d*SR)
 ratio=2**((m-root)/12) if root else 1.
 ratio*=2**((np.random.default_rng((round(t*1e6)+int(m))%2**32).uniform(-2.2,2.2) if root else 0)/1200)
 clock=np.arange(n)/SR;time=clock*rate*ratio
 q=np.stack([np.interp(time,np.arange(len(x)),x[:,j],right=0) for j in (0,1)],axis=1)
 attack=.043 if kind=="brass" else .027 if kind=="strings" else .007
 q*=env(clock,d,attack,min(d*.39,.26))[:,None]
 if root:q*=((.90+.16*np.sin(np.pi*np.minimum(1,clock/max(d,.01))))[:,None])
 put(q,t,amp,pan)
def note(m,start,d,amp,pan,kind):
 if kind=="brass":
  acoustic("brass",m,start,d,amp*2.05,pan*1.84);return
 if kind=="strings":
  acoustic("spic" if d<.30 else "strings",m,start,d,amp*1.66,pan*1.28);return
 t=np.arange(round(d*SR))/SR;f=hz(m);p=2*np.pi*f*t
 if kind=="choir":
  sig=np.zeros_like(t)
  for cents,delay in [(-7,.10),(0,.01),(5,.15)]:
   ff=f*2**(cents/1200);pp=2*np.pi*ff*t+.064*np.sin(2*np.pi*(4.85+cents*.04)*t+cents)
   for j in range(1,14):
    fr=ff*j; form=.92*np.exp(-((fr-675)/285)**2)+.48*np.exp(-((fr-1160)/310)**2)+.15*np.exp(-((fr-2560)/820)**2)
    sig+=np.sin(j*pp+j*.17)*(form+.26*(j==1))/(j**.67)*np.minimum(1,np.maximum(0,(t-delay)/.16))
  sig*=.24
  sig*=env(t,d,.25,.62)
 elif kind=="brass":
  sig=sum(np.sin(j*p+.055*j*np.sin(2*np.pi*5.1*t))*(.82 if j==1 else (1-np.exp(-t*10))*1.2/(j**1.15)) for j in range(1,9))
  sig*=env(t,d,.065,.16)*(.79+.21*np.sin(np.pi*np.clip(t/d,0,1)))
 elif kind=="strings":
  sig=sum(np.sin(j*p+.12*j*np.sin(2*np.pi*5*t))*(.98 if j==1 else 1/(j**1.05)) for j in range(1,7))
  sig*=env(t,d,.10,.17)
 else:
  sig=(np.sin(p)+.43*np.sin(2*p)+.26*np.sin(3*p))*env(t,d,.036,.15)
 put(sig,start,amp,pan)
chords=[
 [38,45,53,57,64],[34,46,53,57,62],[43,50,55,58,64],[45,52,55,62,64],
 [38,45,53,57,64],[43,50,55,59,64],[41,48,55,57,65],[45,52,55,61,64],
 [46,53,57,62,65],[48,55,57,60,67],[43,50,55,58,65],[45,50,57,62,64],
 [41,48,53,57,65],[48,55,60,64,67],[43,50,55,58,62],[45,52,55,61,64],
 [38,45,53,57,62],[34,46,53,57,65],[43,50,55,58,64],[45,52,57,62,64]
]
motif={
 0:[(0,62,1.35),(1.5,69,.55),(2.25,65,1.18)],
 1:[(.25,67,.75),(1,72,1.05),(2.5,69,1.05)],
 2:[(0,74,1.50),(1.75,67,.55),(2.5,70,.9)],
 3:[(.25,64,1.2),(1.75,67,.74),(2.75,69,.99)],
 4:[(0,62,.6),(.75,65,.55),(1.52,69,1.12),(3.05,76,.64)],
 5:[(0,74,1.1),(1.25,71,.58),(2.07,67,1.57)],
 6:[(0,72,1.05),(1.52,69,.66),(2.5,77,1.2)],
 7:[(0,76,.88),(1.25,73,1.35),(3,69,.77)],
 8:[(0,74,1.72),(2.0,77,.63),(2.85,81,1.12)],
 9:[(0,79,1.12),(1.50,76,.88),(2.75,72,1.11)],
 10:[(.22,74,.84),(1.24,70,.94),(2.44,67,1.28)],
 11:[(0,69,1.42),(1.75,76,.75),(2.75,74,1.18)],
 12:[(0,77,1.03),(1.46,72,.98),(2.75,69,1.0)],
 13:[(0,76,1.82),(2.2,72,.65),(3.05,79,.82)],
 14:[(0,77,.90),(1.12,74,.91),(2.44,70,1.43)],
 15:[(.18,76,.81),(1.20,73,1.10),(2.55,69,1.28)],
 16:[(0,74,1.87),(2.25,81,.63),(3.14,77,.68)],
 17:[(0,74,1.15),(1.38,69,.72),(2.28,65,1.36)],
 18:[(0,67,1.00),(1.2,70,.75),(2.33,74,1.32)],
 19:[(0,76,.97),(1.25,69,1.37),(2.85,64,.98)]}
for i,ch in enumerate(chords):
 time=i*4*beat; high=i>=8 and i<18
 note(ch[0]-1 if i in [3,19] else ch[0],time,beat*3.7,.087,0,"bass")
 for j,m in enumerate(ch[1:]):
  note(m,time-.07+j*.033,beat*4.24,.030+(.017 if high else 0),[-.95,-.42,.36,.94][j],"choir")
  if high:note(m+12,time-.02+j*.011,beat*3.75,.015,[-.68,-.31,.32,.69][j],"strings")
 for k in range(8):
  m=ch[[1,3,2,4,1,2,3,4][k]]+12
  note(m,time+k*beat/2,(.37 if high else .29)*beat,(.036 if high else .022)*(1 if k%2==0 else .74),-.30 if k%2==0 else .35,"strings")
 for j,m,d in motif[i]:
  note(m,time+j*beat,d*beat,.066 if high else .056,-.27,"brass")
  note(m+(.0 if i<8 else -12),time+j*beat+.017,d*beat,.026 if i<8 else .040,.31,"brass")
  if i>=8:note(m,time+j*beat,d*beat*.99,.022,.02,"choir")
for bar in range(bars):
 for j in (0,2,3.5) if bar%2 else (0,2.5):
  t=np.arange(round(.44*SR))/SR
  sig=np.sin(2*np.pi*(68*t-16*t*t))*np.exp(-t*10.5)+.28*np.sin(2*np.pi*39*t)*np.exp(-t*6)
  acoustic("timp",0,bar*4*beat+j*beat,.47,.18 if j==0 else .11,-.06 if bar%2 else .06)
 for j in (1,3):
  t=np.arange(round(.16*SR))/SR; noise=sosfilt(butter(2,[850,3600],btype="bandpass",fs=SR,output="sos"),rng.standard_normal(len(t)))
  sig=(noise*.69+np.sin(2*np.pi*173*t)*.25)*np.exp(-t*21)
  acoustic("snare",0,bar*4*beat+j*beat,.24,.114 if bar>=8 else .081,.18 if j==1 else -.22)
 if bar in [0,4,8,12,16]:
  t=np.arange(round(1.9*SR))/SR;sig=sosfilt(butter(2,[3000,9600],btype="bandpass",fs=SR,output="sos"),rng.standard_normal(len(t)))*np.exp(-t*4.2)
  put(sig,bar*4*beat,.052,.50)
# Wrap the room tails around the loop rather than dropping the sustain at the boundary.
dry=out.copy()
for i,(delay,a) in enumerate([(.023,.15),(.039,.10),(.101,.09),(.149,.072),(.262,.056),(.369,.042),(.524,.020),(.79,.012)]):
 out+=np.roll(dry[:,::-1] if i%2==0 else dry,round(delay*SR),axis=0)*a
out=sosfilt(butter(2,33,btype="highpass",fs=SR,output="sos"),out,axis=0)
out=np.tanh(out*1.35);out*=.83/max(.001,np.max(np.abs(out)))
path=Path(sys.argv[1] if len(sys.argv)>1 else "Tribuna_Newen.mp3")
tmp=path.with_suffix(".wav")
with wave.open(str(tmp),"wb") as w:
 w.setparams((2,2,SR,0,"NONE","not compressed"));w.writeframes(np.asarray(out*32767,dtype="<i2").tobytes())
subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(tmp),"-codec:a","libmp3lame","-b:a","112k","-metadata","title=Tribuna de Newen - Estadio estereo","-metadata","artist=Newen Survival",str(path)],check=True)
tmp.unlink()

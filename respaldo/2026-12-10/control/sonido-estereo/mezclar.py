"""Original biome foley and stereo remaster, keeping the existing music compositions."""
import base64,re,sys,subprocess as sp
import tempfile
from pathlib import Path
import numpy as np
from scipy import signal
ROOT=Path(__file__).resolve().parent
RATE=32000
PROFILES={
'pueblo':('wind','birds','wood'), 'norte':('dry','grit'), 'sur':('wind','leaves','birds'),
'bosque':('leaves','birds','wood'), 'volcan':('rumble','embers'), 'submundo':('cave','drips','grit'),
'agua':('under','bubbles'), 'playa':('surf','gulls'), 'puerto':('water','wood','gulls'),
'colonos_pueblo':('wind','wood','birds'), 'colonos_camino':('dry','birds','grit'),
'colonos_umbral':('wind','wood','drips'), 'colonos_cripta':('cave','drips','rumble'),
'colonos_santuario':('cave','breeze','drips'), 'colonos_bodega':('water','wood','drips')}
def run(*args,data):
    return sp.run(['ffmpeg','-hide_banner','-loglevel','error',*args],input=data,stdout=sp.PIPE,check=True).stdout
def decode(data):
    return np.frombuffer(run('-i','pipe:0','-f','f32le','-ac','2','-ar',str(RATE),'pipe:1',data=data),'<f4').reshape(-1,2).copy()
def encode(a,b='96k'):
    with tempfile.TemporaryDirectory() as d:
        p=Path(d)/'track.mp3'
        run('-f','f32le','-ac','2','-ar',str(RATE),'-i','pipe:0','-c:a','libmp3lame','-b:a',b,str(p),data=a.astype('<f4').tobytes())
        return p.read_bytes()
def layer(kind,y,rng):
    n=len(y); t=np.arange(n)/RATE; u=t/(n/RATE)
    def noise(m,lo,hi):
        return signal.sosfilt(signal.butter(2,(lo,hi),'bandpass',fs=RATE,output='sos'),rng.standard_normal(m))
    if kind in ['birds','gulls','wood','embers','grit','bubbles','drips']:
        lo,hi,density={
          'birds':(1800,3600,.44),'gulls':(630,1000,.17),'wood':(119,610,.20),'embers':(610,3700,2.7),
          'grit':(980,2500,1.15),'bubbles':(430,1800,.7),'drips':(840,2100,.42)}[kind]
        for idx in range(max(3,int(density*n/RATE))):
            at=int(rng.uniform(.15,n/RATE-.15)*RATE); pan=rng.uniform(-.88,.88); base=rng.uniform(lo,hi)
            for j in range(int(rng.integers(2,5)) if kind=='birds' else 1):
                dur=({'gulls':.55,'wood':.47,'birds':.145,'drips':.31,'bubbles':.12}.get(kind,.055))*rng.uniform(.74,1.27)
                x=np.arange(int(RATE*dur))/RATE; v=x/dur
                snd=noise(len(x),max(50,base*.44),base*1.8)*(.035 if kind in ['birds','gulls'] else .13)
                if kind in ['birds','gulls','drips','bubbles','wood']:
                    f=base*(1+(.19 if kind in ['birds','gulls'] else .065)*np.sin(2*np.pi*(v+rng.random()))-.11*v)
                    phase=np.cumsum(f)*2*np.pi/RATE
                    snd+=.20*(np.sin(phase)+.19*np.sin(2.13*phase))
                env=np.sin(np.pi*v)**(2.5 if kind in ['birds','gulls'] else .85)
                if kind in ['drips','embers','grit']:env*=np.exp(-v*4)
                sound=snd*env*({'birds':.43,'gulls':.4,'wood':.49,'drips':.52,'bubbles':.41,'embers':.53,'grit':.43}[kind])
                inds=(at+j*int(.15*RATE)+np.arange(len(sound)))%n
                y[inds,0]+=sound*np.sqrt((1-pan)/2);y[inds,1]+=sound*np.sqrt((1+pan)/2)
                if kind in ['drips','wood','gulls']:
                    y[(inds+int(.061*RATE))%n,0]+=sound*.12
                    y[(inds+int(.099*RATE))%n,1]+=sound*.10
        return
    lo,hi,amp,speed={
       'leaves':(550,4500,.062,6),'wind':(90,840,.077,4),'dry':(170,1540,.065,3),
       'surf':(180,3500,.100,6),'water':(270,2100,.089,8),'under':(52,740,.093,5),
       'breeze':(420,1750,.042,3),'rumble':(41,250,.18,4),'cave':(73,530,.105,3)}[kind]
    common=noise(n+4096,lo,hi)[4096:]
    env=.52+.30*np.sin(2*np.pi*(speed*u+.12))+.16*np.sin(2*np.pi*((speed+3)*u+.33))
    for ch in range(2):
        side=noise(n+4096,lo,hi)[4096:]
        wave=common*.46+side*.72
        y[:,ch]+=amp*wave*(env+.17*np.sin(2*np.pi*((speed+5)*u+.31*ch)))
def stereo(m,scene):
    m=signal.sosfilt(signal.butter(2,46,'highpass',fs=RATE,output='sos'),m,axis=0)
    mid=m.mean(1); side=(m[:,0]-m[:,1])*.5
    side=signal.sosfilt(signal.butter(2,140,'highpass',fs=RATE,output='sos'),side)
    return np.stack((mid*.83+side*1.20,mid*.83-side*1.20),1)+scene
def smooth_loop(a):
    # Match the encoded buffer at both ends with a short overlap, without a full fade to silence.
    k=int(RATE*.09); fade=(.5-.5*np.cos(np.linspace(0,np.pi,k)))[:,None]
    return np.concatenate((a[-k:]*(1-fade)+a[:k]*fade,a[k:-k]),axis=0)
def norm(a,target=.16):
    rms=np.sqrt(np.mean(a*a))
    return a*min(target/max(rms,1e-6),.86/max(np.max(abs(a)),1e-6))
def measure(a):
    return 20*np.log10(np.sqrt(np.mean(np.diff(a,axis=1)**2))/max(1e-8,np.sqrt(np.mean(np.sum(a,axis=1)**2))))
def main(source):
    raw=Path(source).read_bytes(); p=re.search(rb'var jp=\{([^}]+)\};jp\.arena=',raw)
    prev={k.decode():base64.b64decode(v) for k,v in re.findall(rb'(\w+):"([a-zA-Z0-9+/=]+)"',p[1])}
    assert set(prev)==set(PROFILES)
    dest=ROOT/'pistas';dest.mkdir(exist_ok=True)
    sizes=[0,0]; report=['id\tsegundos\tantes_bytes\tdespues_bytes\tlado_centro_antes_dB\tlado_centro_despues_dB\tcapas'];demo={}
    for i,(key,profile) in enumerate(PROFILES.items()):
        old=decode(prev[key]); oldr=np.sqrt(np.mean(old*old))
        scene=np.zeros_like(old);rg=np.random.default_rng(95204+i*97)
        for kind in profile:layer(kind,scene,rg)
        # Audible ambience alongside the original score, not on top of the combat channel.
        weight={'bosque':.72,'sur':.55,'agua':.58,'playa':.57,'puerto':.58}.get(key,.47)
        scene*=max(.035,oldr)*weight/max(.0001,np.sqrt(np.mean(scene*scene)))
        mix=smooth_loop(norm(stereo(old,scene),np.clip(oldr,.06,.17)))
        sec=len(mix)/RATE; rate=max(40,min(112,int(len(prev[key])*8/sec/1000)))
        valid=min([x for x in [40,48,56,64,80,96,112] if x>=rate])
        out=encode(mix,str(valid)+'k'); measured=decode(out)
        assert np.isfinite(measured).all() and np.max(abs(measured))<1 and measure(measured)>-32, key
        (dest/(key+'.mp3')).write_bytes(out); report.append(f'{key}\t{sec:.2f}\t{len(prev[key])}\t{len(out)}\t{measure(old):.1f}\t{measure(measured):.1f}\t{", ".join(profile)}')
        sizes[0]+=len(prev[key]);sizes[1]+=len(out);demo[key]=(old,measured)
    (ROOT/'mediciones.tsv').write_text('\n'.join(report)+'\n')
    print(*sizes)
    clips=[]
    for key in ['bosque','sur','playa','puerto','agua','volcan','colonos_cripta','colonos_santuario']:
        for clip in (demo[key] if key=='bosque' else [demo[key][1]]):
            a=clip[int(RATE*2):int(RATE*(11 if key=='bosque' else 8))].copy()
            ramp=np.linspace(0,1,int(.16*RATE))[:,None];a[:len(ramp)]*=ramp;a[-len(ramp):]*=ramp[::-1]
            clips.extend([norm(a,.145),np.zeros((int(.33*RATE),2))])
    (ROOT/'Newen_Ambientes_En_Estereo.mp3').write_bytes(encode(np.concatenate(clips),'128k'))
if __name__=='__main__':main(sys.argv[1])

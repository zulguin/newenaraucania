import re,sys,hashlib,base64
from pathlib import Path
root=Path(__file__).parent
source,dest=map(Path,sys.argv[1:3]);raw=source.read_bytes()
qa='--qa' in sys.argv
if not qa:assert hashlib.sha256(raw).hexdigest()=='6788cb98cb219f7451a9b28cb14dccffcb23487dc17d923d17d2684152058f12'
tracks=root/'pistas'
expected={x.stem for x in tracks.glob('*.mp3')}
def zone(m):
    done=set()
    def track(k):
        name=k[1].decode();data=(tracks/(name+'.mp3')).read_bytes();done.add(name)
        return k[1]+b':"'+base64.b64encode(data)+b'"'
    mapped=re.sub(rb'(\w+):"[a-zA-Z0-9+/=]+"',track,m[1])
    assert done==expected and len(done)==15
    return b'var jp={'+mapped+b'};jp.arena='
raw,count=re.subn(rb'var jp=\{([^}]+)\};jp\.arena=',zone,raw);assert count==1
def once(a,b):
    global raw
    assert raw.count(a)==1,a[:120]
    raw=raw.replace(a,b,1)
once(b'function IQ(t,A,e,i){',(root/'efectos.js').read_bytes()+b'\nfunction IQ(t,A,e,i){')
once(b'else g.connect(A);if(MQ(t,g,i,o))return;',b'else g.connect(A);ambienteFxEstereo(t,A,i,o);if(MQ(t,g,i,o))return;')
if qa:
    once(b'testZoneAudio:XI.state,',b'testZoneAudio:XI.state,testStereoTracks:()=>({...jp}),testStereoChoose:(key,node,wet=false,mode="surface")=>XI.tick(2,{key,node,wet,mode}),')
dest.write_bytes(raw)

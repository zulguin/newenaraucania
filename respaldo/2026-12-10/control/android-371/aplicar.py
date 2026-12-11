"""Patch only audio against the public .370 build; preserve game rules and network protocol."""
from pathlib import Path
from zipfile import ZipFile
import hashlib,base64,re,sys
APK,OUT=map(Path,sys.argv[1:3])
with ZipFile(APK) as z:
 candidates=[x for x in z.namelist() if x.endswith('/modo-25d/index.html')]
 assert len(candidates)==1,candidates
 raw=z.read(candidates[0])
assert hashlib.sha256(raw).hexdigest()=='1533074ddc4b6e0af6372cb8b0663a23a36dd937e29827eaf0e8197c3a6d6414'
root=Path(__file__).resolve().parent
def uri(file):
 q=(root/'pistas'/file).read_bytes()
 assert q.startswith((b'ID3',b'\xff')) and 100000<=len(q)<=1200000,file
 return b'"data:audio/mpeg;base64,'+base64.b64encode(q)+b'"'
def once(a,b):
 global raw
 assert raw.count(a)==1,a[:90]
 raw=raw.replace(a,b,1)
def music(m):
 keys=re.findall(rb'(\w+):"[a-zA-Z0-9+/=]+"',m[1])
 assert len(keys)==len(set(keys))==15
 pieces=[k+b':'+uri(k.decode()+'.mp3') for k in keys]
 pieces.extend([b'arena:'+uri('Ruge_Coliseo_Newen.mp3'),b'marcha_colonos:'+uri('Tribuna_de_Newen_Estadio_Estereo.mp3')])
 return b'var jp={'+b','.join(pieces)+b'};'
raw,n=re.subn(rb'var jp=\{([^}]+)\};',music,raw);assert n==1
once(b'var Kk={pueblo:',b'var Kk={arena:"Ruge, Coliseo",pueblo:')
once(b'function yk({key:t,mode:A,node:e,wet:i}){',b'function yk({key:t,mode:A,node:e,wet:i}){if(t==="arena-practica-local")return "arena";')
once(b'let O=Uint8Array.from(atob(F),X=>X.charCodeAt(0)),f=s.decodeAudioData(O.buffer);',b'let f=(F.startsWith("data:audio/mpeg;base64,")?Promise.resolve(Uint8Array.from(atob(F.slice(23)),X=>X.charCodeAt(0)).buffer):fetch(F).then(r=>{if(!r.ok)throw Error("Pista no encontrada: "+K);return r.arrayBuffer()})).then(O=>s.decodeAudioData(O));')
assert len('data:audio/mpeg;base64,')==23
once(b'try{p.src||(p.src=Ih),await p.play(),c=!0}catch{}',b'try{let tema=sl(I)?jp.marcha_colonos:Ih;if(p.getAttribute("src")!==tema){p.pause();p.src=tema}await p.play(),c=!0}catch{}')
once(b'function IQ(t,A,e,i){',(root/'efectos.js').read_bytes()+b'\nfunction IQ(t,A,e,i){')
once(b'else g.connect(A);if(MQ(t,g,i,o))return;',b'else g.connect(A);ambienteFxEstereo(t,A,i,o);if(MQ(t,g,i,o))return;')
once(b'content="newen-arenas-317.18.370"',b'content="newen-estereo-317.18.371"')
assert b'var da=false' in raw and b'newen-arena-370' in raw
OUT.write_bytes(raw)

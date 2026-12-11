from pathlib import Path
import base64,hashlib,re,sys
src,dst,mp3=map(Path,sys.argv[1:4])
raw=src.read_bytes()
qa='--qa' in sys.argv
if not qa:assert hashlib.sha256(raw).hexdigest()=='60837a74b8ae46d3e70b11cba7a13c24198c3385c1f888d7076d3038b6d45280'
title='Ruge, Coliseo'
mp3=mp3.read_bytes()
assert 200000<=len(mp3)<=1600000
pattern=rb'jp\.arena="([a-zA-Z0-9+/=]+)";var Kk=\{arena:"Tribuna de Newen - Estadio",'
raw,n=re.subn(pattern,lambda m:b'jp.marcha_colonos="'+m[1]+b'";jp.arena="'+base64.b64encode(mp3)+b'";var Kk={arena:"'+title.encode()+b'",',raw)
assert n==1
original=b'try{p.src||(p.src=Ih),await p.play(),c=!0}catch{}'
changed=b'try{let tema=sl(I)?"data:audio/mpeg;base64,"+jp.marcha_colonos:Ih;if(p.getAttribute("src")!==tema){p.pause();p.src=tema}await p.play();c=!0}catch{}'
assert raw.count(original)==1
raw=raw.replace(original,changed,1)
dst.write_bytes(raw)

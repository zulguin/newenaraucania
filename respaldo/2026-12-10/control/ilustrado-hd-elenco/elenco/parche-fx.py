import sys
from pathlib import Path
src,dst=map(Path,sys.argv[1:3]);s=src.read_text();d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
one('</head>','<script>'+(d/'fx.js').read_text()+'</script></head>')
one('a.width=256,a.height=128,i(a.getContext("2d"));let o=new ce(a);','a.width=newenFxHD?384:256,a.height=newenFxHD?192:128;const p=a.getContext("2d");p.scale(a.width/256,a.height/128);i(p);newenPincelFX(p,e);let o=new ce(a);')
one('w.material.opacity=V.alpha*X*(V.tag===','w.material.opacity=V.alpha*X*newenPulsoFX(V.tag,V.stage,K)*(V.tag===')
dst.write_text(s)

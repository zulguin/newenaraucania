from pathlib import Path
from sys import argv
src,out=map(Path,argv[1:3]);s=src.read_text()
a='let o=we[t.bestiary]?.height??(t.id.endsWith("-original")?4:t.kind==="ambush"?2.5:4.4),s=LB(e[0]);'
b='''// Wildlife-only render scale; do not move the sprite position or modify the atlas/ground pivot.
 const pumaSilvestre=e[0]==="best_puma"&&!t.boss&&!VE[JA+"/"+t.id]&&(t.bestiary==="puma"||(t.kind==="ambush"&&WE(JA)==="puma"));
 let o=pumaSilvestre?2.85:(we[t.bestiary]?.height??(t.id.endsWith("-original")?4:t.kind==="ambush"?2.5:4.4)),s=LB(e[0]);'''
if s.count(a)!=1:raise SystemExit(f"Ancla del tamaño visual ausente o ambigua: {s.count(a)}")
out.write_text(s.replace(a,b,1))

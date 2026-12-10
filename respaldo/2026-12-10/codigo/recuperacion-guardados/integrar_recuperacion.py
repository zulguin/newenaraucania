#!/usr/bin/env python3
from pathlib import Path
import hashlib,sys
src,out=map(Path,sys.argv[1:]); raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="f39cf908e6dfde13dbfc24e2c07df777f28b4f590ce0158eef446f7f60b4b87c"
s=raw.decode();del raw
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
once('<script type="module">','<script>'+Path(__file__).with_name("puente-clasico.js").read_text()+'</script><script type="module">')
once('$i=window.localStorage','$i=(()=>{const normal=window.localStorage;try{return NewenRecuperacion.storage(normal,window.sessionStorage)}catch{return normal}})()')
once('yo.open();else try{await co("america",null,null,!1)}','yo.open(),(()=>{try{NewenRecuperacion.installMenu(window.localStorage,window.sessionStorage)}catch{}})();else try{await co("america",null,null,!1)}')
once('i.harvest[f]=Math.min(X,(i.harvest[f]||0)+(f==="maqui"?1:2))','i.harvest[f]=Math.max(i.harvest[f]||0,Math.min(X,(i.harvest[f]||0)+(f==="maqui"?1:2)))')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

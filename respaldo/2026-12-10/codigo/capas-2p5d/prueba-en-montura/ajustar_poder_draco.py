from pathlib import Path
import hashlib,sys
base,out=map(Path,sys.argv[1:])
raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="bb132bdc4a4ca6caa4b9324b2e37ae4fbad1cade0a126e9db400d856d2cf181d"
s=raw.decode();del raw
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
one('var Ld=[["c"', 'var Ld=[["pirate-dragon","Aliento de espuma","breaker","boca",[4,15,25,44]],["c"')
one('fd={cadejo:', 'fd={"pirate-dragon":[.35,.59,.024],cadejo:')
one('vd=QE(Object.fromEntries([dt("c",','vd=QE(Object.fromEntries([dt("pirate-dragon","wings","Estela de espuma","agua",11789311,"wake",1.98,1.26),dt("c",')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

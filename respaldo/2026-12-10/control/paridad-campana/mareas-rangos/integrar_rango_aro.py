from pathlib import Path
import hashlib,sys
base,out=map(Path,sys.argv[1:])
raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456'
s=raw.decode()
def one(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b,1)
one('return{topoOre:', '''return{guardarRangoAro:(back)=>{
     if(!["aro_cecaelia","aro_elemental"].includes(back?.id)||!Number.isInteger(back.rank)||back.rank<1||back.rank>5)return;
     const row=i.loot[back.id]??i.pendingBackpackLoot[back.id];
     if(!row)return;
     const rank=Math.max(Number(row.rank)||1,back.rank);
     row.rank=rank;
     row.level=1+5*(rank-1);
     a();
 },topoOre:''')
one('return Ya(dA.award(s))||"Ritual terminado \\xB7 vuelve en 24 h."','const found=dA.award(s);dA.guardarRangoAro(o.back);return Ya(found)||"Ritual terminado \\xB7 vuelve en 24 h."')
with out.open('xb') as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())

#!/usr/bin/env python3
"""Ajusta exclusivamente el jinete del Puma del Vado; no modifica el sprite de la montura."""
import argparse, hashlib
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("entrada",type=Path); p.add_argument("salida",type=Path)
a=p.parse_args()
raw=a.entrada.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="829049f8019de12c8e9a5e88a516d3f08cc7239d5e58a5ad8902bccb78495179"
s=raw.decode(); del raw
def sub(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
sub('let EA=nA.progress;tA.visible=!0,','''let EA=nA.progress;
 if(F.id==="biobio-puma"){
  // Cabeza hacia la marcha, cadera clavada en la manta, rodillas flexionadas.
  const forward=YE<0?-1:1;
  const profile=vt.view==="perfil"?1:vt.view?.startsWith("diagonal")?.82:.6;
  const pace=Math.min(1,Math.max(0,m/4));
  nA.lean-=forward*profile*EA*(.20+.075*pace+.056*nA.brace);
  nA.rise-=.09*EA;
  nA.knee+=forward*profile*14*EA;
  nA.boot-=forward*profile*5*EA;
  nA.bend+=6*EA;
  nA.short+=6*EA;
 }
 tA.visible=!0,''')
sub('flip:YE,render:()=>null','flip:YE,tilt:VA.userData.rider?.material.rotation,render:()=>null')
with a.salida.open("xb") as f:
 f.write(s.encode())
print(hashlib.sha256(a.salida.read_bytes()).hexdigest())

#!/usr/bin/env python3
from pathlib import Path
import subprocess,tempfile,sys,hashlib
base,apk,out=map(lambda p:Path(p).resolve(),sys.argv[1:])
here=Path(__file__).resolve().parent;root=here.parent
with tempfile.TemporaryDirectory(prefix="newen-hud-") as t:
    tmp=Path(t)
    integrated=(root/"integrada-25d"/"ensamblar.py")
    if not integrated.exists():integrated=root/"integrada"/"ensamblar.py"
    steps=[(integrated,[base,apk,tmp/"integrada.html"]),(root/"camara-paralaje"/"integrar_planos.py",[tmp/"integrada.html",tmp/"planos.html"]),(here/"integrar_hud.py",[tmp/"planos.html",out])]
    for script,args in steps:subprocess.run([sys.executable,str(script),*map(str,args)],check=True)
print("Final",hashlib.sha256(out.read_bytes()).hexdigest())

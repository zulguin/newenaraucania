#!/usr/bin/env python3
from pathlib import Path
import subprocess,tempfile,sys,hashlib
base,apk,out=map(lambda p:Path(p).resolve(),sys.argv[1:])
here=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(prefix="newen-iconos-") as d:
  hud=Path(d)/"hud.html"
  root=here.parent/"hud-camaras"
  subprocess.run([sys.executable,str(root/"ensamblar_candidata.py"),str(base),str(apk),str(hud)],check=True)
  subprocess.run([sys.executable,str(here/"integrar_iconos.py"),str(hud),str(out)],check=True)
digest=hashlib.sha256(out.read_bytes()).hexdigest()
print("Candidata iconos",digest)

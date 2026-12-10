"""Reconstruct the exact approved Android QA payload, without test hooks."""
from pathlib import Path
import hashlib, subprocess, sys, tempfile, zipfile

apk, dest = map(Path, sys.argv[1:])
control = Path(__file__).resolve().parents[1]
steps = [
 "prueba-marcha/parche.py", "prueba-marcha/aviso.py", "prueba-marcha/escoltas/parche.py",
 "prueba-marcha/escoltas/escoltas.py", "prueba-marcha/escoltas/atuendos.py",
 "familias-sombra/parche.py", "familias-sombra/empacar-v2.py", "giro-combate/parche.py",
 "avisos-vitral/parche.py", "cara-a-cara/parche.py", "peso-golpe/parche.py", "fx-claros/parche.py",
 "android-fluidez/fluidez.py",
]
def verify(path, want):
    assert hashlib.sha256(path.read_bytes()).hexdigest()==want, path
verify(apk,"ac9a55811030b728b5b3cc86b1f03cab9df49379bf6c16fb043c76185b93f6e3")
with tempfile.TemporaryDirectory(prefix="newen-369-") as temp:
    p=Path(temp)/"in.html"; q=Path(temp)/"out.html"
    with zipfile.ZipFile(apk) as z:
        p.write_bytes(z.read("assets/public/modo-25d/index.html"))
    verify(p,"40aaa5ea056e52bdacabf26ff9584faf1863bf2d9ea0cc03589030b27271bf2b")
    for step in steps:
        subprocess.run([sys.executable,str(control/step),str(p),str(q)]+(["--packed"] if "empacar" in step else []),check=True)
        q.replace(p)
    verify(p,"5c26368810985cc762edbd9f574ea1259daf2fb51cca86d3291b6dc80a4d7c78")
    s=p.read_bytes()
    old=b'content="newen-prueba-fx-claros"'
    assert s.count(old)==1 and b'testVitralAndroid:()' not in s
    dest.write_bytes(s.replace(old,b'content="newen-android-fluidez-317.18.369"'))
    verify(dest,"08025437d934ad47b77e81da3867a17908a8f918cccbc480ef06507aac1115e8")

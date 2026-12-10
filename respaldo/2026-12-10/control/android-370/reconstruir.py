"""Build the tested candidate from the public .368 APK; never publishes by itself."""
from pathlib import Path
import hashlib, subprocess, sys, tempfile, zipfile

source, dest = map(Path, sys.argv[1:])
control = Path(__file__).resolve().parents[1]
steps = [
 "prueba-marcha/parche.py", "prueba-marcha/aviso.py", "prueba-marcha/escoltas/parche.py",
 "prueba-marcha/escoltas/escoltas.py", "prueba-marcha/escoltas/atuendos.py",
 "familias-sombra/parche.py", "familias-sombra/empacar-v2.py", "giro-combate/parche.py",
 "avisos-vitral/parche.py", "cara-a-cara/parche.py", "peso-golpe/parche.py", "fx-claros/parche.py",
 "sabueso-acecho/parche.py", "vitral-altar/parche.py", "android-fluidez/fluidez.py",
 "lectura-jefe/parche.py", "impacto-arena/parche.py", "nueve-arenas/parche.py",
 "arena-tactica/parche.py", "arena-biomas/parche.py",
]
def hash_of(data): return hashlib.sha256(data).hexdigest()
def seal(data):
    assert hash_of(data)=="8d36f29f8eeabf10bf2ab50590fce642419ed50d90b9470d196afa47114fee86"
    for old,new in (
       (b'<meta name="newen-build" content="newen-prueba-vitral-altar"', b'<meta name="newen-build" content="newen-arenas-317.18.370"'),
       (b'var da=new URLSearchParams(location.search).has("test")',b'var da=false'),
       (b'Mk[kp.indexOf(t)].map((i,a)=>new Option(i,String(a)))',b'arenaBiomas.slice(kp.indexOf(t)*3,kp.indexOf(t)*3+3).map((i,a)=>new Option(i[1],String(a)))'),
       (b'var Up="newen-arena-1"',b'var Up="newen-arena-370"'),
    ):
        assert data.count(old)==1,old
        data=data.replace(old,new)
    dest.write_bytes(data)
    print(hash_of(data))

if source.suffix==".html":  # local sealing; same strict final input hash
    seal(source.read_bytes())
else:
    assert hash_of(source.read_bytes())=="ac9a55811030b728b5b3cc86b1f03cab9df49379bf6c16fb043c76185b93f6e3"
    with tempfile.TemporaryDirectory(prefix="newen-370-") as temp:
        p=Path(temp)/"in.html"; q=Path(temp)/"out.html"
        with zipfile.ZipFile(source) as z: p.write_bytes(z.read("assets/public/modo-25d/index.html"))
        assert hash_of(p.read_bytes())=="40aaa5ea056e52bdacabf26ff9584faf1863bf2d9ea0cc03589030b27271bf2b"
        for step in steps:
            subprocess.run([sys.executable,str(control/step),str(p),str(q)]+(["--packed"] if "empacar" in step else []),check=True)
            q.replace(p)
        seal(p.read_bytes())

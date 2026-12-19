import hashlib
import io
import shutil
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen
from zipfile import ZipFile

BYTES=1351038273
FULL="b8469c093e25fab3b78c8e3e12474cd962550116ba363eac7bb83adc9c730c78"
FILE={
    "version.txt":"e176cfdca00931c30c1f60a3958fd0003733c662b59e8d60e551c20c71373d4f",
    "windows_release_x86_64.exe":"582330ed96d4981bc408e6db5cf2c46033c5e46c43254f229a6ab1ee1711f9eb",
    "windows_release_x86_64_console.exe":"807045fc41f3a28a2340e142399b9985c39de764fee3f07dcd682da0596e9abe",
}

class RemoteZip(io.RawIOBase):
    def __init__(self,url):
        self.url=url
        self.offset=0
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.offset
    def seek(self,offset,whence=0):
        self.offset=(0,self.offset,BYTES)[whence]+offset
        if self.offset<0:
            raise ValueError("Seek negativo")
        return self.offset
    def read(self,n=-1):
        start=self.offset
        n=min(BYTES-start,n if n>=0 else BYTES-start)
        if n<=0:
            return b""
        if n>170_000_000:
            raise OSError("Rango inesperado")
        end=start+n-1
        req=Request(self.url,headers={"Range":f"bytes={start}-{end}","Accept-Encoding":"identity"})
        with urlopen(req,timeout=70) as r:
            if r.status!=206 or r.headers.get("Content-Range")!=f"bytes {start}-{end}/{BYTES}":
                raise OSError("CDN no sirvió el rango exacto")
            data=r.read(n+1)
        if len(data)!=n:
            raise OSError("Rango incompleto")
        self.offset+=n
        return data

def stream_sha(p):
    with p.open("rb") as f:
        return hashlib.file_digest(f,"sha256").hexdigest()

def extract(z, dest):
    dest.mkdir(parents=True,exist_ok=True)
    for name,expected in FILE.items():
        path=dest/name
        with path.open("wb") as out, z.open("templates/"+name) as src:
            shutil.copyfileobj(src,out,1024*1024)
        if stream_sha(path)!=expected:
            raise ValueError("Plantilla individual inválida: "+name)

url=sys.argv[1]
dest=Path(sys.argv[2])
try:
    with ZipFile(RemoteZip(url)) as z:
        extract(z,dest)
except (OSError,ValueError) as error:
    if not isinstance(error,OSError):
        raise
    print("Rangos no disponibles, descargando ZIP oficial completo:",error,flush=True)
    with TemporaryDirectory() as tmp:
        blob=Path(tmp)/"templates.tpz"
        with blob.open("wb") as out,urlopen(url,timeout=120) as src:
            if src.headers.get("Content-Length") not in (None,str(BYTES)):
                raise OSError("Tamaño de ZIP no coincide")
            shutil.copyfileobj(src,out,1024*1024)
        if blob.stat().st_size!=BYTES or stream_sha(blob)!=FULL:
            raise ValueError("ZIP oficial inválido")
        with ZipFile(blob) as z:
            extract(z,dest)
print("PLANTILLA_WINDOWS_OK")

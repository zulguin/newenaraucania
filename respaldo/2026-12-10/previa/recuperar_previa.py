"""Recreate the runnable private Newen preview from a verified GitHub .359 ZIP."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import argparse,json,re,subprocess,tempfile,urllib.request

BASE='9824bbc3c96ab58d91e1066937d27bdb38f87a2f9ed0e2961eeb28c05b57cf52'
BASE_ZIP='4dbeeb9aa94e230cece0efc658f7f699db2db75a94a12f8ccd216a5ae408205d'
URL='https://github.com/zulguin/newenaraucania/releases/download/v317.18.359/Newen_Survival_317.18.359_Web.zip'
HERE=Path(__file__).resolve().parent

def shafile(p):
 with p.open('rb') as f:return __import__('hashlib').file_digest(f,'sha256').hexdigest()
def reconstruct(p):
 assert shafile(p)==BASE_ZIP,'El ZIP fuente .359 no coincide con el publicado.'
 with ZipFile(p) as z:
  def restore(m):
   name=m[1].decode('ascii');b=z.read('newen-media/'+name)
   assert sha256(b).hexdigest()==name.split('.')[0]
   kind=b'image/webp' if name.endswith('.webp') else b'audio/mpeg'
   return b'data:'+kind+b';base64,'+b64encode(b)
  src,n=re.subn(rb'(?<=")\./newen-media/([a-f0-9]{64}\.(?:webp|mp3))(?=")',restore,z.read('index.html'))
  assert n==333 and sha256(src).hexdigest()==BASE
  return src
def main():
 cli=argparse.ArgumentParser(description=__doc__)
 cli.add_argument('--base-zip',type=Path,help='Copia de Newen_Survival_317.18.359_Web.zip')
 cli.add_argument('--out',type=Path,default=Path('Newen_2.5D_Respaldo/index.html'))
 a=cli.parse_args()
 meta=json.loads((HERE/'paridad-preview.json').read_text())
 with tempfile.TemporaryDirectory() as name:
  d=Path(name);base=a.base_zip
  if base is None:
   base=d/'download.zip'
   with urllib.request.urlopen(URL,timeout=70) as r, base.open('wb') as f:
    while b:=r.read(1024*1024):f.write(b)
  (d/'base.html').write_bytes(reconstruct(base))
  data=subprocess.check_output(['zstd','-q','-d','--long=27','--patch-from='+str(d/'base.html'),'-c',str(HERE/'paridad-preview.zst')])
 assert sha256(data).hexdigest()==meta['game_sha256'] and len(data)==meta['game_bytes']
 a.out.parent.mkdir(parents=True,exist_ok=True)
 with a.out.open('xb') as f:f.write(data)
 print(a.out,meta['version'],len(data))
if __name__=='__main__':main()

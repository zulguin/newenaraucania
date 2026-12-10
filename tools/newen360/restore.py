from base64 import b64encode,b64decode
from zipfile import ZipFile
from hashlib import sha256
from pathlib import Path
import re,sys
with ZipFile(sys.argv[1]) as z:
 def restore(m):
  name=m[1].decode('ascii')
  data=z.read('newen-media/'+name)
  assert sha256(data).hexdigest()==name.split('.')[0]
  return b'data:'+(b'image/webp' if name.endswith('.webp') else b'audio/mpeg')+b';base64,'+b64encode(data)
 original,n=re.subn(rb'(?<=")\./newen-media/([a-f0-9]{64}\.(?:webp|mp3))(?=")',restore,z.read('index.html'))
 assert n==333 and sha256(original).hexdigest()=='9824bbc3c96ab58d91e1066937d27bdb38f87a2f9ed0e2961eeb28c05b57cf52'
Path('base.html').write_bytes(original)
Path('index.zst').write_bytes(b64decode(Path('tools/newen360/index.zst.b64').read_text()))

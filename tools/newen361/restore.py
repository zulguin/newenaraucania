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
 assert n==333 and sha256(original).hexdigest()=='266e2e725364ed5c240048f000b6e3a5ee0ccb2daabb96f198e2fcbd0e6daf42'
Path('base.html').write_bytes(original)
Path('index.html').write_bytes(original.replace(b'317.18.360',b'317.18.361'))

from pathlib import Path
from zipfile import ZipFile, ZipInfo
from hashlib import sha256
import json
p=Path(__file__).resolve().parent
out=Path('Newen_Survival_317.18.356_Musica_Colonos.zip')
with ZipFile(out,'w') as z:
 for row in json.loads((p/'metadata.json').read_text()):
  n=row.pop('filename'); info=ZipInfo(n,tuple(row.pop('date_time')))
  for k,v in row.items():setattr(info,k,v)
  f=Path(n) if n=='index.html' else p/'docs'/n
  z.writestr(info,f.read_bytes(),compresslevel=8)
 assert z.testzip() is None
 assert sha256(z.read('index.html')).hexdigest()=='df9d92a3ca2eeaf1566c9b7548a9d7b0947f74b68b699fa6deae50316bd587c5'
h=sha256(out.read_bytes()).hexdigest()
if h!='2e1e3830e1f8633e280a75c9dab26e07b1d0df3ab9541fe6052e21e0c99e3c8c':print('ZIP metadata/compression may differ; playable HTML matches exactly')

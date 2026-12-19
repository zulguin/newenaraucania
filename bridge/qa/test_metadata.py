"""Move only this test copy's native version forward; preserve .378 export schema."""
from pathlib import Path
import json,re,sys
d=Path(sys.argv[1]); web=d/'web'
p=web/'index.html'
page=p.read_text()
pattern=r'(<script\b[^>]*\bsrc="(?:\./)?nuevo-aviso-android\.js"[^>]*\bdata-version=")317\.18\.378(")'
page,count=re.subn(pattern,r'\g<1>317.18.379\2',page)
assert count==1,'unexpected updater version hook'
p.write_text(page)
path=web/'version.json'
meta=json.loads(path.read_text())
assert meta['version']=='v317.18.378'
meta.update(version='v317.18.379',previous='317.18.378',channel='isolated-test',
            motivo='Prueba privada de exportación optativa para un personaje clásico',androidVersion='317.18.379')
path.write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')

from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from pathlib import Path
import sys
root=Path(sys.argv[1]); dest=Path(sys.argv[2]); native='--native' in sys.argv
with ZipFile(dest,'x',ZIP_DEFLATED,compresslevel=6) as out:
    out.write(root/'index.html','index.html')
    rest=Path('tools/newen360/docs') if native else root
    names=['Grab3D-CC0.txt','newen356_jefas_LICENSE.md','RECURSOS.md','Three.js-LICENSE.txt','VERSION.json','LEEME.txt']
    for n in names: out.write(rest/n,n)
    if not native:
        media=sorted((root/'newen-media').glob('*'))
        assert len(media)==328
        for p in media: out.write(p,'newen-media/'+p.name,compress_type=ZIP_STORED)
with ZipFile(dest) as z: assert z.testzip() is None
print(dest.name,dest.stat().st_size)

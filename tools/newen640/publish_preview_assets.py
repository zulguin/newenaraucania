"""Stage only explicitly approved full .640 preview files, not APKs, source or saves."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from stat import S_ISLNK
import hashlib,json,sys
pkg=Path(sys.argv[1]); out=Path(sys.argv[2])
pck='c42afbccade7ece60328e6b0e5b5ed4cc89f9e3fd72c8f52e5dff7a5f31ea368'
sha='e9f83a81c114f357187757f8af82fce129cac8596c10372dd23170e2be62d3af'
assert pkg.stat().st_size==332006889
with pkg.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==sha
assert not out.exists()
out.mkdir(parents=True)
prefix='builds/web-000640-opt/'
with ZipFile(pkg) as z:
 entries=z.infolist(); names=[x.filename for x in entries]; assert len(names)==27==len(set(names))
 assert sum(i.file_size for i in entries)==354692054 and max(i.file_size for i in entries)<35_000_000
 for i in entries:
  pp=PurePosixPath(i.filename); assert not i.is_dir() and not pp.is_absolute() and '..' not in pp.parts and '\\' not in i.filename and not S_ISLNK(i.external_attr>>16)
 assert z.testzip() is None
 meta=json.loads(z.read(prefix+'manifest.json')); assert meta['raw_sha256']==pck and meta['raw_bytes']==465047668 and len(meta['parts'])==14 and len(meta['copies'])==74
 for p in meta['parts']:
  filename=p['file']; assert filename in {f'part-{i:02}.pck.gz' for i in range(14)}
  data=z.read(prefix+filename); assert len(data)==p['gzip_bytes'] and hashlib.sha256(data).hexdigest()==p['gzip_sha256']
  (out/filename).write_bytes(data)
 assert sum(p['gzip_bytes'] for p in meta['parts'])==322173422
 h=z.read('index.html'); assert b'data-newen-web-build="640"' in h and pck.encode() in h and b'window.NewenSaveMirror' in h
 feed=json.loads(z.read('web-version.json')); assert feed=={'schema':1,'channel':'newen-3d-web','state':'ready','build':640}
 (out/'index.html').write_bytes(h); (out/'web-version.json').write_bytes(z.read('web-version.json'));(out/'manifest.json').write_bytes(z.read(prefix+'manifest.json'))
 (out/'sha256.txt').write_text(sha+'  Newen640_Web_Privado_OptLossless.zip\n'+pck+'  runtime.pck\n')
 print('PREVIEW640_ASSETS_VERIFIED',len(list(out.iterdir())),sum(p.stat().st_size for p in out.iterdir()))

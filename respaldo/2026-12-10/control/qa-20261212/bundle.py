from pathlib import Path, PurePosixPath
import shutil, sys, hashlib, json, zipfile
base, overlay, out = map(Path, sys.argv[1:])
def extract(z, names):
    assert len(names)==len(set(names))
    for name in names:
        rel=PurePosixPath(name)
        assert not rel.is_absolute() and '..' not in rel.parts and '\\' not in name
        target=out.joinpath(*rel.parts)
        if name.endswith('/'):
            target.mkdir(parents=True, exist_ok=True)
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            with z.open(name) as src, target.open('wb') as dest:
                shutil.copyfileobj(src,dest)
with zipfile.ZipFile(base) as z:
    extract(z,z.namelist())
with zipfile.ZipFile(overlay) as z:
    extract(z,[x for x in z.namelist() if not x.startswith('verificacion/') and x!='LEEME-REVISION.txt'])
m=json.loads((out/'VERSION.json').read_text())
files={'index.html':m['sha256'], **m['new_assets']}
for n,h in files.items():
    assert hashlib.sha256((out/n).read_bytes()).hexdigest()==h,n
print(f'{len(files)} del parche verificadas; total {len([p for p in out.rglob("*") if p.is_file()])} archivos.')

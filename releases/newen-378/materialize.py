from pathlib import Path, PurePosixPath
import sys,json,hashlib,shutil,tarfile,zipfile
base,delta,css,output=map(Path,sys.argv[1:])
def check(path, expected):
    with path.open('rb') as f:
        assert hashlib.file_digest(f,'sha256').hexdigest()==expected, path.name
check(base,'d9d24227dd35256a1e755bfcabe00032a5c8e8c4bf2dfedfc861594235428993')
check(delta,'d672d338fe016002e46ffcabc7d954fcbe8fbf99ff01d9d2c4f0dfc60005a322')
expected={'index.html','version.json','newen-liana.svg','newen-liana-derecha.svg','newen-crest.svg','newen-inicio-media/marcha-de-la-corona.mp3','newen-inicio-media/la-cordillera-despierta.mp3'}
changes={}
with tarfile.open(delta) as tar:
    for m in tar:
        if m.isdir():continue
        name=m.name.removeprefix('./')
        assert name in expected and name not in changes and m.isfile()
        changes[name]=tar.extractfile(m).read()
assert changes.keys()==expected
page=changes['index.html'].decode()
assert page.count('</head>')==1 and '<meta name="newen-build" content="317.18.378">' in page
page=page.replace('</head>','<style id="newen-entry-touch-378">\n'+css.read_text()+'</style>\n</head>',1)
changes['index.html']=page.encode()
assert hashlib.sha256(changes['index.html']).hexdigest()=='5cfa6343c875b04bfae7eaf3c609e383444d5621035b841a0be68f1cb288b3ab'
assert json.loads(changes['version.json'])['version']=='v317.18.378'
with zipfile.ZipFile(base) as old, zipfile.ZipFile(output,'x',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
    names=set()
    for n in old.infolist():
        p=PurePosixPath(n.filename)
        assert not p.is_absolute() and '..' not in p.parts and '\\' not in n.filename and n.filename not in names
        names.add(n.filename)
        if n.filename not in changes:
            if n.is_dir():z.writestr(n,b'')
            else:
                with old.open(n) as src,z.open(n.filename,'w') as dst:shutil.copyfileobj(src,dst)
    for n,data in changes.items():z.writestr(n,data)
with zipfile.ZipFile(output) as z:
    assert z.testzip() is None
    files=[i for i in z.infolist() if not i.is_dir()]
    assert len(files)<=1000 and sum(i.file_size for i in files)<500_000_000
    print(len(files), 'archivos, CRC intactos')
with output.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
output.with_name(output.name+'.sha256').write_text(f'{digest}  {output.name}\n')

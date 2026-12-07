import base64,hashlib,io,json,shutil,sys,zipfile
from pathlib import Path

def sha(blob):
    return hashlib.sha256(blob).hexdigest()

parts=sorted(Path('tools/newen18355').glob('pack_*.b64'))
assert parts and len(parts)==int(sys.argv[3]),'overlay chunks incomplete'
raw=base64.b64decode(''.join(p.read_text().strip() for p in parts),validate=True)
assert sha(raw)==sys.argv[4],'overlay digest mismatch'
with zipfile.ZipFile(io.BytesIO(raw)) as delta, zipfile.ZipFile(sys.argv[1]) as base, zipfile.ZipFile(sys.argv[2], 'w') as output:
    plan=json.loads(delta.read('overlay.manifest.json'))
    files=plan['files']
    assert set(delta.namelist())==set(files)|{'overlay.manifest.json'}
    for name,digest in files.items():assert sha(delta.read(name))==digest
    old=base.read('index.html')
    assert sha(old)==plan['indexBase']
    lines=old.decode().splitlines(keepends=True)
    result=[]; position=0
    for i,j,replacement in plan['indexEdits']:
        assert position<=i<=j<=len(lines)
        result.extend(lines[position:i]);result.append(replacement);position=j
    result.extend(lines[position:])
    patched=''.join(result).encode()
    assert sha(patched)==plan['indexNew']
    for entry in base.infolist():
        if entry.filename=='index.html' or entry.filename in files:continue
        with base.open(entry) as src,output.open(entry,'w') as dst:
            shutil.copyfileobj(src,dst)
    output.writestr('index.html',patched,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
    for name in files:output.writestr(delta.getinfo(name),delta.read(name))
with zipfile.ZipFile(sys.argv[2]) as z:
    assert len(set(z.namelist()))==len(z.namelist())
    assert not any(p.startswith('game/') or 'city_depth' in p for p in z.namelist())
    assert json.loads(z.read('version.json'))['version']=='v317.18.355'

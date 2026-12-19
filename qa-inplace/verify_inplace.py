"""Read only signed build outputs. No key operations; no artifact publishing."""
import hashlib,json,os,re,subprocess,sys,zipfile
from pathlib import Path

old,new,web=map(Path,sys.argv[1:])
sdk=Path(os.environ.get('ANDROID_SDK_ROOT') or os.environ['ANDROID_HOME'])
tools=list((sdk/'build-tools').glob('*'))
tools.sort(key=lambda p:tuple(map(int,re.findall(r'\d+',p.name))),reverse=True)
t=next(p for p in tools if (p/'apksigner').is_file() and (p/'aapt').is_file())
app='cl.zulguin.newenaraucania'
pin='b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c'
capconf={'appId':app,'appName':'Newen Araucanía','webDir':'web'}
run=lambda exe,*args:subprocess.check_output([str(t/exe),*map(str,args)],text=True,stderr=subprocess.STDOUT)
def inspect(p):
    output=run('apksigner','verify','--verbose','--print-certs',p)
    sha=set()
    for line in output.splitlines():
        m=re.fullmatch(r'\s*(?:Signer\s+(?:#\d+|\([^)\r\n]+\))\s+|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^)\r\n]+\)))?:\s*)certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*',line,re.I)
        if m:sha.add(m[1].replace(':','').lower())
    assert sha=={pin},'wrong classic signing certificate'
    ident=re.search(r"(?m)^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']*)'",run('aapt','dump','badging',p))
    assert ident
    return ident.groups(),run('aapt','dump','permissions',p)
a,p=inspect(old); b,q=inspect(new)
assert a==(app,'317018378','317.18.378') and b==(app,'317018380','317.18.380')
assert p==q,'Android manifest permissions changed'
assert new.stat().st_size<=min(2_000_000_000,old.stat().st_size+5*1024*1024)
with zipfile.ZipFile(old) as z,zipfile.ZipFile(new) as w:
    name='assets/capacitor.config.json'
    before=z.read(name);after=w.read(name)
    assert json.loads(before)==json.loads(after)==capconf
    assert json.loads(z.read('assets/capacitor.plugins.json'))==json.loads(w.read('assets/capacitor.plugins.json'))
    expected={'assets/public/'+x.name:x.read_bytes() for x in web.iterdir()}
    listed={n for n in w.namelist() if n.startswith('assets/public/') and not n.endswith('/')}
    # Capacitor sync emits two empty JavaScript shims; the verified official
    # 378 used both. They are not a second game runtime or export payload.
    for stub in ('assets/public/cordova.js','assets/public/cordova_plugins.js'):
        if stub in listed:
            assert z.read(stub)==w.read(stub)==b'',stub
            listed.remove(stub)
    assert set(expected)==listed, sorted(set(expected)^listed)
    for n,raw in expected.items():assert w.read(n)==raw,n
    assert {'assets/public/index.wasm','assets/public/index.pck','assets/public/newen-classic-upgrade.js'}.issubset(expected)
    assert 'assets/public/nuevo-aviso-android.js' not in w.namelist()
    assert w.testzip() is None
with new.open('rb') as f: sha=hashlib.file_digest(f,'sha256').hexdigest()
print(f'Verified QA APK: {app}, code 317018380, official matching signer, unchanged config/plugins/permissions, only 3D local web assets, no updater. {new.stat().st_size} bytes SHA256 {sha}')
print('Packaging result only: require native WebView localStorage migration test before any distribution.')

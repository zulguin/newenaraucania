from pathlib import Path
import os,re,subprocess,sys,zipfile,hashlib
old,new,web=map(Path,sys.argv[1:])
sdk=Path(os.environ.get('ANDROID_SDK_ROOT') or os.environ['ANDROID_HOME'])
possible=sorted((sdk/'build-tools').glob('*'),key=lambda p:tuple(map(int,re.findall(r'\d+',p.name))),reverse=True)
build=next(p for p in possible if (p/'apksigner').is_file() and (p/'aapt').is_file())
PIN='b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c'
APP='cl.zulguin.newenaraucania'
def run(*args):
    return subprocess.check_output(tuple(map(str,args)),text=True,stderr=subprocess.STDOUT)
def metadata(apk):
    cert=run(build/'apksigner','verify','--verbose','--print-certs',apk)
    matches=[]
    for line in cert.splitlines():
        m=re.fullmatch(r'\s*(?:Signer\s+(?:#\d+|\([^)\r\n]+\))\s+|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^)\r\n]+\)))?:\s*)certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*',line,re.I)
        if m:matches.append(m[1].replace(':','').lower())
    assert set(matches)=={PIN},'certificate mismatch'
    badging=run(build/'aapt','dump','badging',apk)
    ident=re.search(r"(?m)^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']*)'",badging)
    perms=run(build/'aapt','dump','permissions',apk)
    result=(*ident.groups(),perms)
    return result
old_bytes=old.stat().st_size
new_bytes=new.stat().st_size
cap=min(2_000_000_000,old_bytes+5*1024*1024)
assert 0<new_bytes<=cap, f'APK size {new_bytes} exceeds allowed {cap} bytes'
print(f'APK size: {new_bytes} bytes; baseline: {old_bytes}; limit: {cap}')
a,b=metadata(old),metadata(new)
assert a[:3]==(APP,'317018378','317.18.378'),a[:3]
assert b[:3]==(APP,'317018379','317.18.379'),b[:3]
assert a[3]==b[3],'permissions changed'
with zipfile.ZipFile(new) as z:
    for f in ('index.html','newen-378-portable-bootstrap.js','newen-378-portable-exporter.js','version.json'):
        assert z.read('assets/public/'+f)==(web/f).read_bytes(),f
    assert any(b'Lcl/zulguin/newenaraucania/NewenPortableSavePlugin;' in z.read(n) for n in z.namelist() if re.fullmatch(r'classes[0-9]*\.dex',n)),'native bridge missing'
with new.open('rb') as handle:
    print('APK SHA256:',hashlib.file_digest(handle,'sha256').hexdigest())
print('PASS: same signer + package (317018378 -> 317018379), manifest permissions unchanged, exact Web bridge and native plugin packaged.')
print('Scope: pipeline checks only. Android document chooser, saved JSON, cancellations and in-place migration on a device are still required.')

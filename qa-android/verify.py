import hashlib,re,subprocess,sys,zipfile
from pathlib import Path

tools,pin,arm,x86=sys.argv[1:]
def run(exe,*args):
 return subprocess.check_output([str(Path(tools)/exe),*args],text=True)
assert re.fullmatch('[a-f0-9]{64}',pin)
assert pin not in {'b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c','c622ad6d751fe9606c4a78ee03dfd51e6dbaab4af4274d723dca74d689d1f324'}
for abi,apk,debug in [('arm64-v8a',arm,False),('x86_64',x86,True)]:
 p=Path(apk)
 assert 0<p.stat().st_size<=180*1024*1024,p.stat().st_size
 b=run('aapt','dump','badging',apk)
 assert re.search(r"(?m)^package: name='cl\.newen\.survival\.tresd\.qa' versionCode='24' versionName='0\.6\.3'",b)
 assert bool(re.search(r"(?m)^application-debuggable",b))==debug
 assert re.search(rf"(?m)^native-code: '{abi}'\s*$",b)
 perms=run('aapt','dump','permissions',apk)
 assert not re.search(r'(?m)^uses-permission',perms),perms
 cert=run('apksigner','verify','--verbose','--print-certs',apk)
 picks=set()
 for ln in cert.splitlines():
  m=re.fullmatch(r'\s*(?:Signer\s+(?:#\d+|\([^)\r\n]+\))\s+|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^)\r\n]+\)))?:\s*)certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*',ln,re.I)
  if m:picks.add(m[1].replace(':','').lower())
 assert picks=={pin},'test certificate mismatch'
 with zipfile.ZipFile(p) as z: assert z.testzip() is None
 with p.open('rb') as f: apk_hash=hashlib.file_digest(f,'sha256').hexdigest()
 print(f'{p.name}: sha256={apk_hash}; bytes={p.stat().st_size}; QA ID, 0.6.3/24, {abi}, signed with this run’s disposable key, zero requested permissions.')
print('Not a published build or an upgrade track. Emulator x86 debug artifact is separate from the ARM64 phone APK.')

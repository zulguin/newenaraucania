import re,sys,shutil
from pathlib import Path

src,dst,abi=Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3]
assert src.is_dir() and not dst.exists()
assert abi in ('arm64-v8a','x86_64')
assert re.search(r'(?m)^config/version="0\.6\.[23]"$',(src/'project.godot').read_text())
shutil.copytree(src,dst,ignore=shutil.ignore_patterns('.godot','.git'))
f=dst/'export_presets.cfg'
s=f.read_text()
assert not any(x not in ('""',"''") for x in re.findall(r'(?m)^keystore/[^=]+=(.*)$',s))
i=s.index('name="Android"')
a=s.rfind('[preset.',0,i)
z=s.find('\n[preset.',s.index('gradle_build/use_gradle_build',i))
b=s[a:z if z>=0 else len(s)]
assert 'package/unique_name="cl.newen.survival.tresd.prueba"' in b
assert 'gradle_build/use_gradle_build=false' in b
for k,v in {
 'package/unique_name':'"cl.newen.survival.tresd.qa"',
 'package/name':'"Newen 3D · Prueba 0.6.3"',
 'version/name':'"0.6.3"',
 'version/code':'24',
 'architectures/arm64-v8a':str(abi=='arm64-v8a').lower(),
 'architectures/x86_64':str(abi=='x86_64').lower(),
 'architectures/armeabi-v7a':'false',
 'architectures/x86':'false',
 'package/signed':'true',
}.items():
 pat='(?m)^'+re.escape(k)+r'=.*$'
 b,n=re.subn(pat,k+'='+v,b)
 assert n<2,k
 if n==0: b=b.rstrip()+'\n'+k+'='+v+'\n'
f.write_text(s[:a]+b.rstrip()+'\n'+(s[z:] if z>=0 else ''))
print(f'Staged Android test identity {abi}, package .qa, code 24')

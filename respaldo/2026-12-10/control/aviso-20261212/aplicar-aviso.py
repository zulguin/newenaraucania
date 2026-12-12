from pathlib import Path
import hashlib, re, sys
p=Path(sys.argv[1])
notice=Path(sys.argv[2])
s=p.read_bytes()
assert hashlib.sha256(s).hexdigest()=="9ad06d591123dbe177870e6bf06a3cab9f4d0f7ad2c7176d324057a729060338"
a=b'content="newen-candidato-privado-20261212"'
assert s.count(a)==1
s=s.replace(a,b'content="newen-aviso-android-317.18.373"',1)
hooks=b'<script defer src="./nuevo-aviso-android.js" data-version="317.18.373"></script>\n'
assert re.search(rb'</body>\s*</html>\s*$',s)
s=re.sub(rb'</body>(\s*</html>\s*)$',lambda m:hooks+b'</body>'+m.group(1),s,count=1)
(p.parent/notice.name).write_bytes(notice.read_bytes())
p.write_bytes(s)
print(hashlib.sha256(s).hexdigest(),len(s))

#!/usr/bin/env python3
"""Compose .696 browser transport from immutable .640/.693 chunks plus small exact delta.
No duplication of the 114 MB .693 literals or second full browser target allocation."""
from pathlib import Path
import sys,json,re,bisect,mmap,gzip,hashlib,urllib.request,concurrent.futures,importlib.util,subprocess
site=Path(sys.argv[1]).resolve(); transport=Path(sys.argv[2]).resolve(); work=Path(sys.argv[3]).resolve()
work.mkdir(parents=True,exist_ok=True); cache=work/'cache';cache.mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
old=json.loads((site/'prueba693/jugar/delta693.json').read_text())
assert old['build']==693 and old['target_sha256']=='e28e711f59fa1e65947e7821510504a724c284793e0c45eb6408c54a0fa0af3b'
oldhtml=(site/'prueba693/jugar/index.html').read_text()
prior_url=json.loads(re.search(r'const literalBase = (.+);',oldhtml).group(1))
assert prior_url=='https://raw.githubusercontent.com/zulguin/newenaraucania/d79e175dc0d5eeb2454946a3f1ea77618d43aa17/web693-data/'
assert old['base_url']=='https://raw.githubusercontent.com/zulguin/newenaraucania/cfde4164ccc440e4b1f09285e69216e4f38ca3bc/'
def download(job):
    url,name,size,checksum=job;out=cache/name
    for i in range(3):
        try:
            if not out.is_file():
                tmp=Path(str(out)+'.tmp')
                subprocess.run(['curl','-fL','--retry','2','--max-time','150','-sS',url,'-o',str(tmp)],check=True)
                tmp.rename(out)
            if size is not None:assert out.stat().st_size==size and digest(out)==checksum,(name,out.stat().st_size,digest(out))
            return out
        except Exception:
            if out.exists():out.unlink()
            if i==2:raise
jobs=[(old['base_url']+name,name,None,None) for name,_ in old['base_parts']]
jobs +=[(prior_url+p['file'],p['file'],p['gzip_bytes'],p['gzip_sha256']) for p in old['literal_parts']]
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(download,jobs))
base=work/'base640.pck'
with base.open('wb') as f:
    for name,size in old['base_parts']:
        b=gzip.decompress((cache/name).read_bytes());assert len(b)==size
        f.write(b)
assert base.stat().st_size==old['base_raw_bytes']
prev_gz=work/'old693.literal.gz';prev_raw=work/'old693.literal.bin'
with prev_gz.open('wb') as f:
    for part in old['literal_parts']:f.write((cache/part['file']).read_bytes())
with gzip.open(prev_gz,'rb') as src,prev_raw.open('wb') as dst:
    while (b:=src.read(2**20)):dst.write(b)
assert prev_raw.stat().st_size==old['literal_raw_bytes']
oldpack=work/'index693.pck'
def allocate(path,size):
    with path.open('wb') as f:f.truncate(size)
allocate(oldpack,old['target_raw_bytes'])
with oldpack.open('r+b') as f,mmap.mmap(f.fileno(),0) as target,base.open('rb') as g,mmap.mmap(g.fileno(),0,access=mmap.ACCESS_READ) as b,prev_raw.open('rb') as p,mmap.mmap(p.fileno(),0,access=mmap.ACCESS_READ) as lit:
    for src,dst,n in old['spans']:target[dst:dst+n]=b[src:src+n]
    at=0
    for dst,n in old['literals']:target[dst:dst+n]=lit[at:at+n];at+=n
    assert at==len(lit)
    target.flush()
assert digest(oldpack)==old['target_sha256']
print('WEB696_PREVIOUS_EXACT',oldpack.stat().st_size,digest(oldpack),flush=True)
manifest=json.loads((transport/'manifest.json').read_text())
delta=transport/'part-000.bin'; repack=transport/'repack_pck696.py'
assert digest(delta)==manifest['sha256']=='1d9b44b86ee36fb64cca36ec6b2cae3b3b823aa5666ad86f06303df079cb5186'
assert digest(repack)==manifest['repacker_sha256']
newpack=work/'index696.pck'
subprocess.run([sys.executable,str(repack),str(oldpack),str(delta),str(newpack)],check=True)
expect='1249c1a7863026f64adef8787fa6f83f763f443a57683fab2fe6aa8e2813e918'
assert newpack.stat().st_size==573397264 and digest(newpack)==expect
spec=importlib.util.spec_from_file_location('repack',repack)
mod=importlib.util.module_from_spec(spec);sys.modules['repack']=mod;spec.loader.exec_module(mod)
with oldpack.open('rb') as f:_,rows=mod.readpck(f)
with newpack.open('rb') as f:_,newrows=mod.readpck(f)
# For any unchanged resource, carry old transport mapping directly to its new offset.
# Old source type 0 = original base stream, 1 = previous literal stream.
oldmap=[(dst,src,n,0) for src,dst,n in old['spans']]
at=0
for dst,n in old['literals']:oldmap.append((dst,at,n,1));at+=n
oldmap.sort()
assert all(v[0]>=u[0]+u[2] for u,v in zip(oldmap,oldmap[1:]))
starts=[x[0] for x in oldmap]
maps=[]
for k,n in newrows.items():
    o=rows.get(k)
    if o is None or n.size!=o.size or n.md5!=o.md5:continue
    a=o.pos;z=a+o.size;j=max(0,bisect.bisect_right(starts,a)-1)
    while j<len(oldmap):
        d,s,l,t=oldmap[j]
        if d>=z:break
        lo=max(d,a);hi=min(d+l,z)
        if lo<hi:maps.append((n.pos+lo-a,s+lo-d,hi-lo,t))
        j+=1
maps.sort()
assert all(v[0]>=u[0]+u[2] for u,v in zip(maps,maps[1:]))
merged=[]
for d,s,n,t in maps:
    if merged and merged[-1][3]==t and merged[-1][0]+merged[-1][2]==d and merged[-1][1]+merged[-1][2]==s:
        d0,s0,n0,t0=merged.pop();merged.append((d0,s0,n0+n,t0))
    else:merged.append((d,s,n,t))
base_spans=sorted((s,d,n) for d,s,n,t in merged if t==0)
prior_spans=sorted((s,d,n) for d,s,n,t in merged if t==1)
out=site/'prueba696';play=out/'jugar';play.mkdir(parents=True,exist_ok=True)
newliteral=play/'literals696.bin.gz';new_spans=[];at=0
with newpack.open('rb') as f,mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as m,newliteral.open('wb') as file,gzip.GzipFile(filename='',mode='wb',fileobj=file,mtime=0,compresslevel=9) as gz:
    for d,s,n,t in merged+[(len(m),0,0,0)]:
        if d>at:
            b=m[at:d]
            if b.strip(b'\0'):new_spans.append((at,d-at));gz.write(b)
        at=d+n
assert newliteral.stat().st_size<3_000_000,newliteral.stat().st_size
m={'schema':2,'build':696,'base_url':old['base_url'],'base_parts':old['base_parts'],'base_raw_bytes':old['base_raw_bytes'],'base_spans':base_spans,'prior_url':prior_url,'prior_parts':old['literal_parts'],'prior_raw_bytes':old['literal_raw_bytes'],'prior_spans':prior_spans,'target_raw_bytes':newpack.stat().st_size,'target_sha256':expect,'new_literals':new_spans,'new_literal_raw_bytes':sum(n for d,n in new_spans),'new_literal_gzip_bytes':newliteral.stat().st_size,'new_literal_sha256':digest(newliteral)}
(play/'delta696.json').write_text(json.dumps(m,separators=(',',':'))+'\n')
# Reconstruct a second target solely from the resources the browser will consume.
check=work/'verified696.pck';allocate(check,m['target_raw_bytes'])
with check.open('r+b') as f,mmap.mmap(f.fileno(),0) as dst,base.open('rb') as g,mmap.mmap(g.fileno(),0,access=mmap.ACCESS_READ) as b,prev_raw.open('rb') as p,mmap.mmap(p.fileno(),0,access=mmap.ACCESS_READ) as lit:
    for rows,src in [(base_spans,b),(prior_spans,lit)]:
        for a,d,n in rows:dst[d:d+n]=src[a:a+n]
    with gzip.open(newliteral,'rb') as z:
        for d,n in new_spans:
            data=z.read(n);assert len(data)==n
            dst[d:d+n]=data
        assert not z.read(1)
    dst.flush()
assert digest(check)==expect
check.unlink();print('WEB696_STREAM_RECONSTRUCTION_PASS',m['target_raw_bytes'],expect,'new gzip',m['new_literal_gzip_bytes'],'bytes; reused',len(base_spans)+len(prior_spans),'spans',flush=True)
# Exact previous engine, introduction and save bridge; only loader replaced.
html=oldhtml.replace('data-newen-web-build="693"','data-newen-web-build="696"').replace('src="index.png?boot=693"','src="../../prueba693/jugar/index.png?boot=696"').replace('src="newen-name-647.js"','src="../../prueba693/jugar/newen-name-647.js"')
html=html.replace('src="newen-intro650.js"','src="newen-intro696.js"')
intro=(site/'prueba693/jugar/newen-intro650.js').read_text().replace('url(intro650/','url(../../prueba693/jugar/intro650/')
(play/'newen-intro696.js').write_text(intro)
begin=html.index("        const pack = ");end=html.index("\t\tboot693().then",begin)
code=(Path(__file__).with_name('loader696.js')).read_text()
html=html[:begin]+code+html[end:];html=html.replace('boot693().then','boot696().then')
assert 'NewenSaveMirror' in html and 'NewenWebLaunch' in html
(play/'index.html').write_text(html)
assert (site/'prueba693/jugar/index.html').read_text()==oldhtml
landing=(site/'prueba693/index.html').read_text()
a=landing.index('<h1>');b=landing.index('<p><small>',a)
landing=landing[:a]+'''<h1>Beta web .696</h1><p>La misma revisión que Android y Windows: mapas 3D, monturas, diario, equipo modular, cámara más fluida, vegetación con niveles de detalle y selector de personaje corregido.</p><ul><li>Primera carga aproximada de 437 MB más motor y video (Wi-Fi recomendado). Reutiliza los archivos de las betas anteriores en caché. Las descargas completas se comprueban por SHA-256.</li><li>Rendimiento y memoria en móviles físicos: pendiente de medición.</li><li>Antes de actualizar, guarda y cierra otras pestañas de Newen. Tu partida se mantiene en el mismo sitio; recomendamos descargar una copia. Volver a versiones antiguas después de guardar podría ser incompatible.</li></ul><a class="go" href="jugar/index.html?actualizar=696">Jugar beta .696</a><a href="jugar/index.html?actualizar=696&amp;sinCache=1">Recargar sin caché (conservar guardado)</a><a href="../prueba693/">Web anterior .693</a><a href="../prueba654/">Web .654</a><a href="../prueba-3d/jugar/index.html">Respaldo web .420</a><a href="../">Sitio oficial</a><a href="QA.md">Pruebas de esta compilación</a>'''+landing[b:]
landing=landing.replace('Vista previa 3D .693','Beta web .696').replace('Victoria Interactive Game Studios · Vista previa de Newen.','Victoria Interactive Game Studios · Beta de Newen.')
(out/'index.html').write_text(landing)
(out/'web-version.json').write_text('{"schema":1,"channel":"newen-3d-web","state":"ready","build":696}\n')
print('WEB696_STAGED',out,flush=True)

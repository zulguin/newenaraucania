"""Replace only web payload in a temporary prepared classic Capacitor project."""
from pathlib import Path
import hashlib,json,re,shutil,sys
src,project,helpers=map(Path,sys.argv[1:4])
src,project,helpers=(p.resolve() for p in (src,project,helpers))
old=project/'web'
cfg=project/'capacitor.config.json'
expected='cl.zulguin.newenaraucania'
settings=json.loads(cfg.read_text())
assert settings=={'appId':expected,'appName':'Newen Araucanía','webDir':'web'},'Classic origin/identity must match the exact .378 config'
assert hashlib.sha256((old/'index.html').read_bytes()).hexdigest()=='5cfa6343c875b04bfae7eaf3c609e383444d5621035b841a0be68f1cb288b3ab','prepared classic WebView origin/assets not traced to .378'
page=(src/'index.html').read_text()
assert re.search(r'const\s+GODOT_THREADS_ENABLED\s*=\s*false\b',page),'Require no threads/COOP/COEP on Android WebView'
assert not re.search(r'<script[^>]+src=["\'](?:https?:)?//',page),'No remote runtime scripts'
for name in ['index.html','index.pck','index.wasm','index.js']:
 assert (src/name).is_file() and (src/name).stat().st_size>0,name
assert all(p.is_file() and not p.is_symlink() and re.fullmatch(r'index\.[A-Za-z0-9_.-]+',p.name) for p in src.iterdir()),'Expected only local, self-contained Godot files'
pair=['newen-classic-378-exporter.js','newen-classic-upgrade.js']
insert='\n'+''.join(f'<script src="{n}"></script>\n' for n in pair)
assert page.count('<head>')==1
page=page.replace('<head>','<head>'+insert,1)
assert page.index(pair[-1])<page.index('index.js')
packed=project/'wrapped-web.new';backup=project/'classic-web.qa-backup'
assert not packed.exists() and not backup.exists()
packed.mkdir()
for p in src.iterdir():
 if p.name!='index.html': shutil.copyfile(p,packed/p.name)
for a,b in zip(('classic-378-exporter.js','classic-upgrade.js'),pair):shutil.copyfile(helpers/a,packed/b)
(packed/'index.html').write_text(page)
(project/'native-qa-source-version.txt').write_text('0.6.3 Godot / classic package bridge QA / no OTA\n')
# Retain staging source outside Android web assets; no device files are touched.
old.rename(backup)
packed.rename(old)
assert json.loads(cfg.read_text())==settings
print('Prepared local Godot Web payload only; Capacitor config untouched, no download updater, and classic .378 runtime absent.')

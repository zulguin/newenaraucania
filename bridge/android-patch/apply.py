#!/usr/bin/env python3
"""Apply bridge to an already prepared isolated Capacitor Android project."""
import argparse
from pathlib import Path
import json
import re

here=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('project',type=Path,help='project with capacitor.config.json, web/, and android/')
p.add_argument('--check',action='store_true',help='validate without writing files')
args=p.parse_args()
project=args.project.resolve()
cfg=json.loads((project/'capacitor.config.json').read_text())
APP='cl.zulguin.newenaraucania'
if cfg.get('appId')!=APP or cfg.get('webDir')!='web':
    raise SystemExit('Wrong app or web root. Patch only the classic Newen Capacitor project.')
if cfg.get('server',{}).get('url'):
    raise SystemExit('Refusing server.url: patch must be served from packaged game assets.')
web=project/'web'
java=project/'android/app/src/main/java'/Path(*APP.split('.'))
main=java/'MainActivity.java'
html=web/'index.html'
page=html.read_text()
before_main=main.read_text()
if not all(t in page for t in ['newen-25d-rutas-eventos-20261208-v1','newen25d-entry-v1','NewenRecuperacion','entrySaved']):
    raise SystemExit('The supplied HTML does not match the classic .378 source family.')
if not re.search(r'(?m)^package\s+cl\.zulguin\.newenaraucania\s*;',before_main):
    raise SystemExit('MainActivity.java declares another package.')
mark='<!-- Newen portable backup bridge -->'
scripts=f'{mark}\n<script src="newen-378-portable-exporter.js"></script>\n<script src="newen-378-portable-bootstrap.js"></script>\n'
if mark in page:
    if page.count(scripts)!=1:
        raise SystemExit('Conflicting existing export hook.')
    new_page=page
else:
    if any(n in page for n in ('newen-378-portable-exporter.js','newen-378-portable-bootstrap.js')):
        raise SystemExit('Conflicting pre-existing exporter script.')
    i=page.lower().rfind('</body>')
    if i<0:raise SystemExit('No closing body in source HTML.')
    new_page=page[:i]+scripts+page[i:]

reg='registerPlugin(NewenPortableSavePlugin.class);'
if reg in before_main:
    if before_main.count(reg)!=1:
        raise SystemExit('Multiple native backup registrations.')
    new_main=before_main
elif 'NewenPortableSavePlugin' in before_main:
    raise SystemExit('Conflicting native backup registration.')
elif re.search(r'\bonCreate\s*\(',before_main):
    sig=re.search(r'(?m)^(?P<indent>[ \t]*)super\.onCreate\s*\(\s*\w+\s*\)\s*;',before_main)
    if not sig:
        raise SystemExit('Unrecognized onCreate; register plugin immediately before super.onCreate by hand.')
    new_main=before_main[:sig.start()]+sig['indent']+reg+'\n'+before_main[sig.start():]
else:
    match=re.search(r'\bclass\s+MainActivity\s+extends\s+BridgeActivity\s*\{',before_main)
    if not match:raise SystemExit('Unrecognized MainActivity; register plugin by hand.')
    method='\n    @Override\n    public void onCreate(android.os.Bundle savedInstanceState) {\n        '+reg+'\n        super.onCreate(savedInstanceState);\n    }\n'
    new_main=before_main[:match.end()]+method+before_main[match.end():]

writes={html:new_page.encode(),main:new_main.encode()}
for src,dest in [
    (here/'NewenPortableSavePlugin.java',java/'NewenPortableSavePlugin.java'),
    (here.parent/'exporter.js',web/'newen-378-portable-exporter.js'),
    (here/'bootstrap.js',web/'newen-378-portable-bootstrap.js'),
]:
    data=src.read_bytes()
    if dest.exists() and dest.read_bytes()!=data:
        raise SystemExit('Refusing to replace unexpected existing file: '+dest.name)
    writes[dest]=data

if not args.check:
    for dest,data in writes.items():
        if dest.exists() and dest.read_bytes()==data:continue
        tmp=dest.with_name(dest.name+'.newen-patch-tmp')
        if tmp.exists():raise SystemExit('Unexpected temporary path: '+tmp.name)
        try:
            tmp.write_bytes(data)
            tmp.replace(dest)
        finally:
            if tmp.exists():tmp.unlink()
print(('Validated' if args.check else 'Integrated')+
      ' Android save bridge; no manifest, signing, SDK or package changes.')

#!/usr/bin/env python3
"""Comprueba qué fuentes clásicas están recuperables; no cuenta mapas como jugables."""
from pathlib import Path
from hashlib import file_digest
from zipfile import ZipFile
import json, re, sys
def sha(p):
 with Path(p).open('rb') as f: return file_digest(f,'sha256').hexdigest()
old, candidate = sys.argv[1:3]
assert sha(old)=='3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6', 'APK clásico no coincide'
s=Path(candidate).read_text()
route = re.findall(r'europe:\{embarque:"[^"]+",rosa:"([^"]+)"',s)
assert route==['subsoil-4'], route
base='assets/public/assets/'
with ZipFile(old) as z:
 rose=z.read(base+'newen18212_rose_dungeon.js').decode()
 siege=z.read(base+'newen18267_castillo.js').decode()
 rose_ids=re.findall(r"^ (rose_\w+):\{name:'([^']+)'",rose,re.M)
 castle_ids=re.findall(r"^ \['(\w+)','([^']+)'",siege,re.M)
 assert len(rose_ids)==5 and len(castle_ids)==9
 files=['princesa18212.webp','vicky18215_mamadero.webp','demonios18215.webp','capilla18215_oscura.webp','capilla18215_purificada.webp','padre18214_elias.webp','cripta18212.webp','templo18214_portal.webp']
 files+=['castillo18267/'+k+'.webp' for k in [*(k for k,_ in castle_ids),'rey','reina','corcel']]
 art={name:z.getinfo(base+name).file_size for name in files}
runtime_rosa='Newen18212Rose' in s
runtime_castillo='Newen18267Siege' in s
assert not runtime_rosa and not runtime_castillo
print(json.dumps({'candidate_sha256':sha(candidate),'classic_sha256':sha(old),
 'rosa':{'route_now':route[0],'classic_gate_level':10,'classic_bosses':dict(rose_ids),'classic_purify_threshold':0.05,'classic_title':'Reconocimiento Real','classic_runtime_present':runtime_rosa},
 'castillo':{'classic_map':5,'classic_gate_levels':[60,80,100],'classic_bosses':dict(castle_ids),'classic_runtime_present':runtime_castillo},
 'art_bytes':art,'status':'fuentes_clasicas_recuperables_integracion_pendiente'},ensure_ascii=False,indent=2))

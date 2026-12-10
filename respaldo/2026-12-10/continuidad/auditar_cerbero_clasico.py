#!/usr/bin/env python3
"""Audit the classic Cérbero chain against the current declared game catalogue."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('apk_clasica',type=Path)
p.add_argument('catalogo',type=Path)
a=p.parse_args()
catalog=json.loads(a.catalogo.read_text(encoding='utf8'))
with a.apk_clasica.open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()=='3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6'
ref='assets/public/assets/'
parts=['newen1875_subsoil.js','newen1877_cerberus.js','cerberus1877/rider.webp','cerberus1877/pet.webp',
 'cerberus1877/mount.webp','cerberus1877/wings.webp','cerberus1877/halo.webp',
 *[f'cerberus1877/whip{i}.webp' for i in range(1,5)]]
with ZipFile(a.apk_clasica) as source:
    preserved={x:hashlib.sha256(source.read(ref+x)).hexdigest() for x in parts}
    logic=source.read(ref+'newen1877_cerberus.js').decode()
    assert 'PET_STAR_BASE[key]=3' in logic and "['Cerberus mascota','Cerberus montura','Alas de Lava','Aro de Lava']" in logic
def cerb(x): return 'cerber' in json.dumps(x,ensure_ascii=False).lower() or 'cérber' in json.dumps(x,ensure_ascii=False).lower()
mounts=[x['id'] for x in catalog['mounts'] if cerb(x)]
pets=[x['id'] for x in catalog['pets'] if cerb(x)]
riders=[f"{m['id']}/{x['id']}" for m in catalog['maps'] for x in m['anchors'] if cerb(x)]
events=[x['id'] for x in catalog['events'] if cerb(x)]
subsoil=[dict(id=m['id'],name=m['title'],bosses=[x['label'] for x in m['anchors'] if x['boss']]) for m in catalog['maps'] if m['id'].startswith('subsoil-')]
print(json.dumps({"classic_assets_preserved":preserved,
  "classic_rewards_in_order":["Mascota Cérbero 3★ + Látigo de Lava I","Montura Cérbero + Látigo de Lava II","Alas de Lava + Látigo de Lava III","Aro de Lava + Látigo de Lava Mítico"],
  "candidate_sha256":catalog["gameSHA256"],"candidate_catalogue":{"mounts":mounts,"pets":pets,"rider_anchors":riders,"events":events,"subsoil":subsoil},
  "parity_verified":False,"release_blocker":"El catálogo no demuestra el recorrido, los cuatro premios ni su conservación. Validar combate y progresión antes de publicar."},ensure_ascii=False,indent=2))

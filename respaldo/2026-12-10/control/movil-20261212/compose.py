from pathlib import Path
import argparse,hashlib,subprocess,sys,tempfile
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
actual=hashlib.sha256(a.source.read_bytes()).hexdigest()
assert actual=='432f0d5bdeb681c7d38d9c983d6a4fccdca3a50c1f7f0aa58389c021bdecba8d',actual
base=Path(__file__).resolve().parent
steps=['selector/aplicar.py','save/patch.py','motion/apply_motion.py','mounts/apply.py','inventory/patch.py','stable/apply.py','layout/patch.py']
with tempfile.TemporaryDirectory() as t:
 work=a.source.resolve()
 for n,script in enumerate(steps):
  nxt=Path(t)/f'step{n}.html'
  subprocess.run([sys.executable,base/script,work,nxt],check=True)
  work=nxt
 a.output.resolve().parent.mkdir(parents=True,exist_ok=True)
 data=work.read_bytes()
 old=b'content="newen-aviso-android-317.18.373"'
 v=b'data-version="317.18.373"'
 assert data.count(old)==1 and data.count(v)==1
 data=data.replace(old,b'content="newen-movil-qa-317.18.374"',1).replace(v,b'data-version="317.18.374"',1)
 a.output.write_bytes(data)
 print(hashlib.sha256(a.output.read_bytes()).hexdigest())

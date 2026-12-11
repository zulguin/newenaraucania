from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import run
from urllib.parse import quote
root=Path(__file__).resolve().parent
d=root/'samples';d.mkdir(exist_ok=True)
base='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/28092772094b2d9f1148d84cea97f4545b8c687d/'
def fetch(item):
 name,path=item.split('\t')
 run(['curl','-fsSL','--retry','3',base+quote(path,safe='/'),'-o',str(d/(name+'.wav'))],check=True)
with ThreadPoolExecutor(max_workers=7) as pool:
 list(pool.map(fetch,(root/'muestras.tsv').read_text().splitlines()))

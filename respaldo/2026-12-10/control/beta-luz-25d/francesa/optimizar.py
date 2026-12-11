"""Compare lossy WebP variants against an RGBA texture master; never rewrite it."""
from pathlib import Path
from PIL import Image
import numpy as np
import argparse, json, hashlib
p=argparse.ArgumentParser()
p.add_argument('original',type=Path);p.add_argument('master',type=Path);p.add_argument('salida',type=Path)
a=p.parse_args();a.salida.mkdir(parents=True,exist_ok=True)
master=Image.open(a.master).convert('RGBA');x=np.asarray(master).astype('float64')
orig=np.asarray(Image.open(a.original).convert('RGBA'))
w=x[:,:,3]/255.
assert master.size==(orig.shape[1],orig.shape[0]) and np.array_equal(x[:,:,3],orig[:,:,3])
target=np.any(x[:,:,:3]!=orig[:,:,:3],axis=2)&(w>0)
def weighted(v,w):return float(np.sum(v*w)/np.sum(w))
def score(img):
 y=np.asarray(img.convert('RGBA')).astype('float64')
 assert np.array_equal(x[:,:,3],y[:,:,3]),"El codificador alteró el alfa"
 d=x[:,:,:3]-y[:,:,:3];rgb=np.mean(np.abs(d),axis=2);err=np.mean(d**2,axis=2)
 rms=np.sqrt(weighted(err,w));luma=np.abs(d@np.array([.2126,.7152,.0722]))
 return dict(alpha_exact=True,mae_rgb=round(weighted(rgb,w),3),mae_visible_edit=round(weighted(rgb,w*target),3),
             psnr_visible_db=round(20*np.log10(255/rms),2),mae_luma=round(weighted(luma,w),3),
             p95_rgb_opaco=round(float(np.percentile(rgb[w>.9],95)),3))
base=a.original.stat().st_size;rows=[]
for q in [88,90,92,95]:
 f=a.salida/f'francesa-q{q}.webp'
 master.save(f,"WEBP",quality=q,method=6,alpha_quality=100,exact=True)
 raw=f.read_bytes();rows.append(dict(q=q,nbytes=len(raw),delta_original=len(raw)-base,sha256=hashlib.sha256(raw).hexdigest(),**score(Image.open(f))))
report=dict(original_bytes=base,master_bytes=a.master.stat().st_size,pixels_editados=int(target.sum()),metricas='RGB y luma ponderados 0..255 por cobertura alfa; p95 en alfa > 90%; compara con master sin pérdida',variants=rows)
(a.salida/'mediciones.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(report,indent=2,ensure_ascii=False))

"""Francesa de la beta 317.18.371: retoque de textura, no importación ni rerig."""
from pathlib import Path
import numpy as np, hashlib, re, sys, json, base64
from PIL import Image, ImageFilter
import io
BASE='6b02d3592dd57b7e2a30f4e2564474475802f59a2514027443260a5c550d3c9b'
ASSET='f662fe2a0c22b471de74fa2b5d1bd8dcdb153c4c8bb8756d38e38823879d6b64'
def sha(raw):return hashlib.sha256(raw).hexdigest()
def soft(a,lo,hi):return np.clip((a-lo)/(hi-lo),0,1)
def band(a,lo,hi,q):return soft(a,lo-q,lo)*soft(-a,-hi-q,-hi)
def refine(original):
 im=Image.open(io.BytesIO(original)).convert("RGBA")
 assert im.size==(1280,1000)
 out=np.asarray(im).copy()
 YY,XX=np.mgrid[0:200,0:160]
 for row in range(5):
  for col in range(8):
   sy,sx=row*200,col*160
   fr=np.array(im.crop((sx,sy,sx+160,sy+200)))
   x=fr[:,:,:3].astype(float);a=fr[:,:,3]
   r,g,b=x.transpose(2,0,1)
   l=r*.299+g*.587+b*.114
   inner=soft(a,177,250)
   cobalt=soft(b-r,8,29)*soft(b-g,13,34)*band(l,30,132,23)*inner
   torso=cobalt*band(YY,56,114,7)*band(XX,58,105,10)
   boot=cobalt*band(YY,155,185,5)*band(XX,48,111,10)
   # Local seams follow the visible cloth, not screen position or a separate sheet.
   cv=torso[:,:,None]
   Ys=np.arange(200); good=torso.sum(1)>.7; safe=torso.sum(1)+.001
   centers=(torso*XX).sum(1)/safe
   center=np.interp(Ys,Ys[good],centers[good]) if good.any() else np.full(200,84)
   center=np.array(Image.fromarray(center.astype('float32')[:,None]).resize((1,200)))[:,0]
   local=XX-center[:,None]
   blur=np.array(Image.fromarray(np.rint(l).clip(0,255).astype("uint8")).filter(ImageFilter.GaussianBlur(.89))).astype(float)
   edge=np.clip(l-blur,-18,18)
   # Better fold separation, warm silver piping and cobalt fabric thread.
   fabric=np.clip(5.8*np.sin((local*1.9+YY*1.18)*3.14159/2)+3.5*np.sin((local*.8-YY*1.8)*3.14159/2),-7,7)
   sheen=np.exp(-((local-(.152*(YY-73)+1.1))/1.3)**2)*band(YY,63,91,4)
   piping=np.exp(-((local-(.141*(YY-73)-6.5))/.85)**2)*band(YY,62,91,4)
   stitch=((np.floor(YY+.4*local)%5)<2)*piping
   shade=np.exp(-((local+7-.19*(YY-80))/2.9)**2)*band(YY,69,109,5)
   x+=cv*((.33*edge+.40*fabric-9.3*shade)[:,:,None]+np.array([1.1,2.6,6.8]))
   x+=cv*(sheen[:,:,None]*np.array([6,10,16])+stitch[:,:,None]*np.array([42,30,15]))
   x+=boot[:,:,None]*(.31*edge[:,:,None]+np.array([.2,3.3,5.4]))
   # Hat feather: preserve purple, add short combed ridges and warmer brim glints.
   plume=band(XX,53,81,9)*band(YY,14,33,6)*soft(b-r,2,20)*band(l,95,237,28)*inner
   barb=np.sin((YY*.87+XX*.39)*np.pi*1.38)*np.sin((XX-53)*.16)*2.6
   x+=plume[:,:,None]*((.48*edge+barb)[:,:,None]+np.array([3.8,3.9,2.9]))
   # Strengthen existing eyebrow/cheek microcontrast without repainting facial features.
   skin=soft(r-b,15,38)*soft(r-g,5,22)*band(l,76,207,25)*inner
   face=band(XX,80,92,3)*band(YY,33,47,3)*skin
   x+=face[:,:,None]*(.30*edge)[:,:,None]
   # Tight mask prevents stray colors, alpha rim and lower-energy unchanged areas.
   out[sy:sy+200,sx:sx+160,:3]=np.rint(np.clip(x,0,255)).astype('uint8')
 dst=Image.fromarray(out)
 bio=io.BytesIO();dst.save(bio,format="WEBP",lossless=True,method=6,exact=True)
 final=bio.getvalue(); decoded=np.array(Image.open(io.BytesIO(final)).convert('RGBA')); prior=np.asarray(im)
 assert np.array_equal(decoded[:,:,3],prior[:,:,3])
 for j in range(5):
  for i in range(8):
   p=(slice(j*200,(j+1)*200),slice(i*160,(i+1)*160))
   assert np.count_nonzero(np.any(decoded[p][:,:,:3]!=prior[p][:,:,:3],2)&(prior[p][:,:,3]>0))>=120
 changed=np.any(decoded[:,:,:3]!=prior[:,:,:3],2)&(prior[:,:,3]>0)
 print(json.dumps(dict(modo='retoque atlas de cuerpo',celdas=40,dimensiones=list(im.size),alpha_exacto=True,
   pixeles_cambiados=int(changed.sum()),pixeles_visibles=int(np.count_nonzero(prior[:,:,3])),delta_bytes=len(final)-len(original),sha256=sha(final))))
 return final
def main():
 mode=sys.argv[1]
 if mode=='recurso':
  original=Path(sys.argv[2]).read_bytes();assert sha(original)==ASSET
  Path(sys.argv[3]).write_bytes(refine(original));return
 if mode=='embebido':
  original=Path(sys.argv[2]).read_bytes();assert sha(original)==BASE
  match=list(re.finditer(rb'"body_french_f":"data:image/webp;base64,([A-Za-z0-9+/=]+)"',original))
  assert len(match)==1
  a,b=match[0].span(1);body=base64.b64decode(original[a:b],validate=True);assert sha(body)==ASSET
  Path(sys.argv[3]).write_bytes(original[:a]+base64.b64encode(refine(body))+original[b:]);return
 raise SystemExit("Modo recurso ORIG WEBP | embebido INDEX NUEVO")
if __name__=='__main__':main()

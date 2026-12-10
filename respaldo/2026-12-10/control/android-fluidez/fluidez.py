"""Keep gameplay ticks unchanged; adjust only the Android world canvas."""
from pathlib import Path
from hashlib import sha256
import sys

base, dest = map(Path, sys.argv[1:])
raw = base.read_bytes()
known = {
    "bd337b7498288319dbbe46c2f4735553f36f2d7e007174ea42e051a1f8823a13", # Android QA, visual effects
    "44d8a4ee2d48efc9b1b35e667921bc601bde3388a1de56d9dbb015ebf8694726", # newer private boss/guard work
}
assert sha256(raw).hexdigest() in known, "Unexpected source"
s = raw.decode()
def once(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new, 1)

once('var $g=null,ho=new ig({antialias:!0,powerPreference:"high-performance"})',
     'const androidLamina=/Android/i.test(navigator.userAgent);var $g=null,ho=new ig({antialias:!androidLamina,powerPreference:"high-performance"})')
once('function sp(){const w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;ut.aspect=w/h,ut.updateProjectionMatrix(),ho.setSize(w,h,false),ho.setPixelRatio(Math.min(devicePixelRatio,tt<40?1:1.35))}', '''
// This changes the backing buffer, never CSS sizing, hitboxes, telegraphs or simulation clocks.
const escalasAndroid=[1,.86,.73,.62];
let lamNivel=0,lamUltimo=0,lamVistos=0,lamLentos=0,lamRapidos=0,lamDescanso=0;
function lamDpr(w,h){
 const d=Math.min(devicePixelRatio,tt<40?1:1.35);
 return androidLamina?Math.min(d,Math.sqrt(660000/Math.max(1,w*h)))*escalasAndroid[lamNivel]:d;
}
function sp(){
 const w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;
 ut.aspect=w/h;ut.updateProjectionMatrix();
 ho.setPixelRatio(lamDpr(w,h));ho.setSize(w,h,false);
}
function lamMedir(now){
 if(!androidLamina)return;
 const dt=now-lamUltimo;lamUltimo=now;
 if(document.hidden||dt<=0||dt>550){lamVistos=lamLentos=lamRapidos=0;return;}
 if(now<lamDescanso)return;
 lamVistos++;if(dt>28)lamLentos++;
 if(lamVistos<20)return;
 if(lamLentos>=9&&lamNivel<escalasAndroid.length-1){
  lamNivel++;lamRapidos=0;lamDescanso=now+650;sp();
 }else if(lamLentos<=1&&lamNivel>0){
  if(++lamRapidos>=5){lamNivel--;lamRapidos=0;lamDescanso=now+1400;sp();}
 }else lamRapidos=0;
 lamVistos=lamLentos=0;
}
'''.strip())
once('A&&($g?.step(W.x,W.z,pA,Math.min(.09,t),','A&&(lamMedir(performance.now()),$g?.step(W.x,W.z,pA,Math.min(.09,t),')
# Avoid recomputing layout text every animation frame when the current path hint is unchanged.
once('Zt||(RE=null,oS.textContent=Ae.mode==="surface"?"Sigue los caminos se\\xF1alizados":"Recorre las galer\\xEDas")',
     'Zt||(()=>{RE=null;const hint=Ae.mode==="surface"?"Sigue los caminos se\\xF1alizados":"Recorre las galer\\xEDas";if(oS.textContent!==hint)oS.textContent=hint})()')
dest.write_bytes(s.encode())
print("Optimized Android canvas SHA-256:",sha256(dest.read_bytes()).hexdigest())

#!/usr/bin/env bash
set -euo pipefail
backup=respaldo/2026-12-10/control
target=out-vitral
mkdir -p "$target"
url='https://github.com/zulguin/newenaraucania/releases/download/v317.18.368/Newen-Araucania-317.18.368-beta-debug.apk'
curl -fsSL --retry 3 "$url" -o "$target/base.apk"
unzip -p "$target/base.apk" assets/public/modo-25d/index.html > "$target/in.html"
echo '40aaa5ea056e52bdacabf26ff9584faf1863bf2d9ea0cc03589030b27271bf2b  out-vitral/in.html' | sha256sum -c
python - <<'PY'
from pathlib import Path
import subprocess
b=Path('respaldo/2026-12-10/control')
t=Path('out-vitral'); stages=[
 'prueba-marcha/parche.py','prueba-marcha/aviso.py','prueba-marcha/escoltas/parche.py','prueba-marcha/escoltas/escoltas.py','prueba-marcha/escoltas/atuendos.py',
 'familias-sombra/parche.py','familias-sombra/empacar-v2.py','giro-combate/parche.py','avisos-vitral/parche.py','cara-a-cara/parche.py','peso-golpe/parche.py','fx-claros/parche.py']
p=t/'in.html'
for step in stages:
 q=t/'stage.html';subprocess.run(['python',str(b/step),str(p),str(q)]+(['--packed'] if 'empacar-' in step else []),check=True)
 q.replace(p)
sha=__import__('hashlib').sha256(p.read_bytes()).hexdigest()
assert sha=="bd337b7498288319dbbe46c2f4735553f36f2d7e007174ea42e051a1f8823a13",sha
print('Exact candidate SHA-256:',sha)
Path(t/'candidate-sha.txt').write_text(sha+'\n')
q=t/'optimizado.html'
subprocess.run(['python',str(b/'android-fluidez/fluidez.py'),str(p),str(q)],check=True)
optimized=__import__('hashlib').sha256(q.read_bytes()).hexdigest()
assert optimized=="5c26368810985cc762edbd9f574ea1259daf2fb51cca86d3291b6dc80a4d7c78",optimized
(t/'candidate-opt-sha.txt').write_text(optimized+'\n')
for label,source in [('base',p),('opt',q)]:

 s=source.read_bytes().decode()
 k='testLegacyProfile:(t,A,e,i=0,a=0)=>'
 assert s.count(k)==1 and len(sha)==64
 s=s.replace(k,'''testFluidezAndroid:()=>({width:ho.domElement.width,height:ho.domElement.height,cssWidth:document.documentElement.clientWidth,cssHeight:document.documentElement.clientHeight,antialias:ho.getContextAttributes().antialias,ratio:ho.getPixelRatio()}),testVitralAndroid:()=>{
  const foe=Jt.find(x=>x.n.id==="jefe"),p=foe?.warning?.plan,pos=foe?.sp.position;
  if(!foe)return null;
  const dx=(p?.end.x??pos.x)-pos.x,dz=(p?.end.z??pos.z)-pos.z,n=Math.hypot(dx,dz)||1;
  return {life:foe.hp,hp:fA,shape:p?.shape,inside:p?!!p.impacts(W):false,clock:foe.clock,windup:p?.windup,perp:[-dz/n,dx/n],x:W.x,z:W.z};
 },'''+k)
 out=t/label/'assets/public/modo-25d/index.html';out.parent.mkdir(parents=True);out.write_bytes(s.encode())
 root=out.parent.parent/"index.html"
 root.write_text('<!doctype html><meta charset="utf-8"><script>location.replace("./modo-25d/index.html?test")</script>',encoding="utf-8")
PY
btools="$ANDROID_HOME/build-tools/35.0.0"
keytool -genkeypair -alias vitral-qa -keyalg RSA -keysize 2048 -validity 14 -storepass ephemeral-only -keypass ephemeral-only -dname 'CN=Newen Fluidez QA, O=Ephemeral Test' -keystore "$target/qa.p12"
for label in base opt; do
 cp "$target/base.apk" "$target/$label/raw.apk"
 (
  cd "$target/$label"
  zip -q -d raw.apk 'META-INF/*.SF' 'META-INF/*.RSA' 'META-INF/*.DSA' 'META-INF/MANIFEST.MF' || [ "$?" = 12 ]
  zip -q -X raw.apk assets/public/index.html assets/public/modo-25d/index.html
 )
 "$btools/zipalign" -f 4 "$target/$label/raw.apk" "$target/$label/aligned.apk"
 "$btools/apksigner" sign --ks "$target/qa.p12" --ks-pass pass:ephemeral-only --out "$target/$label/test.apk" "$target/$label/aligned.apk"
 "$btools/apksigner" verify "$target/$label/test.apk"
done

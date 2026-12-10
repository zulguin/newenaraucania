from pathlib import Path
from base64 import b64decode
import io,json,sys
from PIL import Image
project=Path(sys.argv[1])
orig=Image.open(io.BytesIO(b64decode(Path(__file__).with_name('newen-icon.png.b64').read_text()))).convert('RGBA')
assert orig.size==(180,180)
# Same original art on all launcher densities, no game sprite or engine change.
def png(i,path):
 path.parent.mkdir(parents=True,exist_ok=True)
 i.quantize(colors=256,method=Image.Quantize.FASTOCTREE).save(path,optimize=True)
if sys.argv[2]=='android':
 root=project/'android/app/src/main/res'
 for density,s in zip(('mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'),(48,72,96,144,192)):
  where=root/('mipmap-'+density)
  classic=orig.resize((s,s),Image.Resampling.LANCZOS)
  fg=Image.new('RGBA',(round(s*2.25),round(s*2.25)))
  panel=orig.resize((round(s*1.30),round(s*1.30)),Image.Resampling.LANCZOS)
  xy=(fg.width-panel.width)//2;fg.alpha_composite(panel,(xy,xy))
  for name in ('ic_launcher.png','ic_launcher_round.png'):
   png(classic,where/name)
  png(fg,where/'ic_launcher_foreground.png')
  png(Image.new('RGBA',classic.size,'#111a27'),where/'ic_launcher_background.png')
 adapt=root/'mipmap-anydpi-v26';adapt.mkdir(parents=True,exist_ok=True)
 for name in ('ic_launcher.xml','ic_launcher_round.xml'):
  (adapt/name).write_text('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@android:color/black"/>\n  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
 print('Original Newen icon: 5 Android densities, square + round + adaptive.')
elif sys.argv[2]=='windows':
 dest=project/'build/icon.ico';dest.parent.mkdir(parents=True,exist_ok=True)
 orig.resize((256,256),Image.Resampling.LANCZOS).save(dest,sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
 pkg=project/'package.json';d=json.loads(pkg.read_text())
 w=d.setdefault('build',{}).setdefault('win',{});w['icon']='build/icon.ico'
 n=d['build'].setdefault('nsis',{});n['installerIcon']='build/icon.ico';n['uninstallerIcon']='build/icon.ico'
 pkg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
 print('Original Newen icon: Windows app, installer + uninstaller.')
else:
 raise SystemExit('android or windows')

"""Guard Android build boundaries, not an installer or cryptographic verifier."""
from hashlib import sha256
from pathlib import Path
import json, sys, zipfile
import io
from PIL import Image

APK_LIMIT = 125_000_000
PUBLISHED_APK_BYTES = 1_271_669_109
EXPECTED_GAME = '5e6fe5d66caf0c19e9aeb132c5051d3b711176446936b3739e12d48f82f24e2a'
ROOT = 'assets/public/'
BRIDGE, GAME = ROOT+'index.html', ROOT+'modo-25d/index.html'

def check(apk):
    size = apk.stat().st_size
    if size > APK_LIMIT:
        raise ValueError(f'APK exceeds the {APK_LIMIT:,}-byte budget ({size:,} bytes)')
    with zipfile.ZipFile(apk) as z:
        files = [i for i in z.infolist() if not i.is_dir()]
        if len({i.filename for i in files}) != len(files):
            raise ValueError('Duplicate archive members')
        bridge = z.read(BRIDGE)
        if len(bridge) > 1100 or b"location.replace('./modo-25d/index.html')" not in bridge:
            raise ValueError('Expected a single fixed 2.5D entry point')
        digest = sha256()
        with z.open(GAME) as f:
            for block in iter(lambda:f.read(1024*1024), b''):
                digest.update(block)
        if digest.hexdigest() != EXPECTED_GAME:
            raise ValueError('Packaged game does not match the reviewed 360 build')
        brand = Image.open(io.BytesIO(z.read('res/mipmap-xxxhdpi-v4/ic_launcher.png'))).convert('RGB')
        assert brand.size==(192,192)
        rgb=list(brand.getdata())
        assert sum(1 for r,g,b in rgb if r>180 and 80<g<235 and b<g*.79)>1000, 'Launcher does not contain Newen gold'
        other = [i for i in files if i.filename.startswith(ROOT) and i.filename not in (BRIDGE,GAME)]
        if any('/assets/' in i.filename or '/game/' in i.filename for i in other):
            raise ValueError('Unexpected legacy or duplicate web assets')
        if sum(i.file_size for i in other) >= 2*1024**2:
            raise ValueError('Unexpectedly large additional web assets')
        return {"apk_bytes":size,"baseline_apk_bytes":PUBLISHED_APK_BYTES,
                "reduction_pct":round(100*(1-size/PUBLISHED_APK_BYTES),1),
                "compressed_game_bytes":z.getinfo(GAME).compress_size,
                "additional_web_bytes":sum(i.file_size for i in other)}
if __name__ == '__main__':
    print(json.dumps(check(Path(sys.argv[1])), indent=2))

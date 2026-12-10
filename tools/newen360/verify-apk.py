"""Guard Android build boundaries, not an installer or cryptographic verifier."""
from hashlib import sha256
from pathlib import Path
import json, sys, zipfile

APK_LIMIT = 125_000_000
PUBLISHED_APK_BYTES = 1_271_669_109
EXPECTED_GAME = '1c5eb5069d07c1b41f36f894c1aee7ba05f7203782d82bdeb9378f0bf6a79b12'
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

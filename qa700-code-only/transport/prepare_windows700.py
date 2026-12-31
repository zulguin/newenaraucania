#!/usr/bin/env python3
"""Build input for same-identity Electron QA from pinned official sources."""
import argparse,hashlib,json,mmap,re,struct,zipfile,shutil,io
from pathlib import Path
from PIL import Image
BASE_SHA='c9b827929f3bce9cc9a54782bc1e4769b2a1feb3a72b08ea1e4a918b5372bd2e'
APK_SHA='3ea52bbe7542fa87031a0ac326f7d3696f8a4e9d00fbe503ee90ac4ba2f9260e'
PCK_SHA='efbae948430c23d9e9b9c79a1a4e990cc29fff41f851115304a30614b2d06d88'
PKG_SHA='5303ac9e5752337584253b8067996fe3797a8dc771f5c5e883d912433ceb5624'
MAIN_SHA='91e02bed2f336df31c2d6febcfef84316760d53aa0038315e822917fbbc0909a'
ASSETS={
'index.html':'57e884a2fff70f41242ec0b2b6fd720c70ca0778a3a9327880bbf1c3746c8ef3',
'index.js':'c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16',
'index.wasm':'ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0',
'index.audio.worklet.js':'5b476a9c9ce642c0ee4256436d1bc31d9c38f868aca0f9a8e2a57c18d2dec2a3',
'index.audio.position.worklet.js':'9563a71ccf01e408b2ca37f5a0c9945a49f03c24971c3c7b88bc0c8f047a74a9',
'newen-classic-378-exporter.js':'5f0d2b8b42a0af109d406e4a1ffd000859114aa1786d255e3ee0560dabb01b15',
'newen-classic-upgrade.js':'45d5ca0ceee9ef6ae94d0697fde37ea0fbabb371162211e8080703b8096ab7dd',
'index.icon.png':'70e1135497e13de5c9cb808caa84476369754b5ebc411ae4fcce31b675bbc0f3',
'index.png':'3cb4495c0b98dfbe4b663cbf2b6836473572339beb66d902367893162a70be0e',
}
def sha(p):
    with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def h(b):return hashlib.sha256(b).hexdigest()
def asset_from_pck(p, asset_name, sha256):
    with open(p,'rb') as f,mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as mm:
        assert mm[:4]==b'GDPC' and struct.unpack_from('<IIII',mm,4)==(4,4,8,0)
        base,directory=struct.unpack_from('<QQ',mm,24);assert base==128 and base<directory<len(mm)
        count,=struct.unpack_from('<I',mm,directory);pos=directory+4
        for _ in range(count):
            l,=struct.unpack_from('<I',mm,pos);pos+=4;assert 0<l<4096
            name=mm[pos:pos+l].rstrip(b'\0').decode('utf8');pos+=l
            off,size=struct.unpack_from('<QQ',mm,pos);pos+=16
            digest=mm[pos:pos+16];pos+=16;flags,=struct.unpack_from('<I',mm,pos);pos+=4
            if name==asset_name:
                b=mm[base+off:base+off+size];assert flags==0 and hashlib.md5(b).digest()==digest
                assert h(b)==sha256
                return b
    raise AssertionError('Missing audited asset '+asset_name)
def build(base,apk,pck,out,source,video,webm,metadata_only=False):
    assert sha(apk)==APK_SHA and sha(pck)==PCK_SHA
    if metadata_only:
        assert sha(base/'package.json')==PKG_SHA and sha(base/'main.cjs')==MAIN_SHA
        pkg=json.loads((base/'package.json').read_text())
    else:
        assert sha(base)==BASE_SHA
        with zipfile.ZipFile(base) as z:
            b=z.read('package.json');assert h(b)==PKG_SHA
            assert h(z.read('main.cjs'))==MAIN_SHA
            pkg=json.loads(b)
    assert pkg['name']=='newen-araucania' and pkg['build']['appId']=='cl.zulguin.newenaraucania'
    assert pkg['build']['productName']=='Newen Araucania' and pkg['build']['nsis']=={'oneClick':False,'perMachine':False}
    pkg['version']='317.18.700'
    pkg['description']='Newen Araucanía · beta QA privada'
    pkg['devDependencies']={'electron':'^42.0.0','electron-builder':'^26.0.0'}
    # Same asar path for original file-scheme Local Storage; no installer data delete.
    pkg['build']['files']=['main.cjs','preload.cjs','web/**/*']
    pkg['build']['asarUnpack']=['web/index.pck','web/intro653/intro.mp4','web/intro653/intro654.webm']
    pkg['build']['win']['icon']='newen.ico'
    pkg['build']['nsis'].update(installerIcon='newen.ico',uninstallerIcon='newen.ico',installerHeaderIcon='newen.ico',deleteAppDataOnUninstall=False)
    # Never auto-publish from electron-builder.
    out.mkdir();w=out/'web';w.mkdir()
    (out/'package.json').write_text(json.dumps(pkg,ensure_ascii=False,indent=2),encoding='utf8')
    shutil.copyfile(source/'main654.cjs',out/'main.cjs');shutil.copyfile(source/'preload654.cjs',out/'preload.cjs')
    with zipfile.ZipFile(apk) as z:
        for name,expected in ASSETS.items():
            b=z.read('assets/public/'+name);assert h(b)==expected,(name,h(b),expected)
            (w/name).write_bytes(b)
    html=(w/'index.html').read_text(encoding='utf8')
    assert html.count('"index.pck":77364580')==1
    html=html.replace('"index.pck":77364580','"index.pck":'+str(pck.stat().st_size))
    html,n=re.subn(r'<script defer src="nuevo-aviso-android.js" data-version="317.18.393"></script>','',html);assert n==1
    # Integrate the .654 browser preloader into the original file-scheme entry.
    # Name bridge drives visual viewport resizing and leaves desktop text entry unchanged.
    engine_tag='<script src="index.js"></script>'
    assert html.count(engine_tag)==1
    html=html.replace(engine_tag,'<script src="newen-name-647.js"></script>\n<script src="newen-intro650.js"></script>\n'+engine_tag)
    assert html.count('"canvasResizePolicy":2')==1
    html=html.replace('"canvasResizePolicy":2','"canvasResizePolicy":0')
    assert html.count('background-color: #242424;')==1
    html=html.replace('background-color: #242424;','background-color: #060b13;')
    assert html.count("if (mode === 'hidden') {")==1 and html.count("statusMode = mode;")==1
    html=html.replace("if (mode === 'hidden') {","if (mode === 'hidden') {\n window.NewenIntro650?.stop('handoff');")
    html=html.replace("statusMode = mode;","statusMode = mode;\n if(mode === 'progress')window.NewenIntro650?.start();\n if(mode === 'notice')window.NewenIntro650?.stop();")
    (w/'index.html').write_text(html,encoding='utf8',newline='\n')
    for name,expected in {
      'newen-name-647.js':'5cbf24003564217c0e2cd99eeecd82ba19db2f4d7a6cc5382f81a4b204ce76bc',
      'newen-intro650-windows.js':'b1b07144b62c329f28596a8e16b81bf94221ab9431ae890b00663dfa8872e9c7',
    }.items():
        b=(source/name).read_bytes().replace(b'\r\n',b'\n');assert h(b)==expected
        (w/('newen-intro650.js' if name.endswith('-windows.js') else name)).write_bytes(b)
    for n,pin in {
      'boot649.png':'a753b32163104416fd009bb94359b5290f0942306cae9ea7e10426769b7b790e',
      'intro650/OFL-Noto-CJK.txt':'849f4ea9c214fa4ac3593b770c699f387534b11ce671264c1b10d85bdcb5997b',
      'intro650/jp.otf':'c3f5ed25a8c1286c629bde96f41787ad908a7cd1cff50fdb75e4be5d34d972a1',
      'intro650/sc.otf':'c6062df8174b1cc60726b5b3f53cbeac192283dac8c163da5fd5e650da662b1c',
    }.items():
        dest=w/('index.png' if n=='boot649.png' else n);dest.parent.mkdir(exist_ok=True)
        dest.write_bytes(asset_from_pck(pck,'vigs638/'+n,pin))
    assert sha(video)=='6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108'
    (w/'intro653').mkdir();shutil.copyfile(video,w/'intro653'/'intro.mp4')
    assert sha(webm)=='d14052c1d19b601bfa3a3ccc7316544bf978c39be44e9295c34f048041fbfe8d'
    shutil.copyfile(webm,w/'intro653'/'intro654.webm')
    bridge=(w/'newen-classic-upgrade.js').read_text(encoding='utf8')
    old="const cap=window.Capacitor;\n  return cap?.getPlatform?.()==='android'&&cap?.isNativePlatform?.()===true&&location.origin==='https://localhost';"
    new="return window.NewenWindowsShell?.available===true&&location.protocol==='file:';"
    assert bridge.count(old)==1
    (w/'newen-classic-upgrade.js').write_text(bridge.replace(old,new),encoding='utf8')
    # Use the exact approved gold N retained from .654; ICO resampling changes format, not design.
    icon=asset_from_pck(pck,'newen-icono-oficial.png','bc26223a1661c9b5b51213bde9b13a7490ae8bcdff28371dcd67df3c77552a0a');(w/'index.icon.png').write_bytes(icon);(w/'index.apple-touch-icon.png').write_bytes(icon)
    image=Image.open(io.BytesIO(icon)).convert('RGBA').resize((256,256),Image.Resampling.LANCZOS)
    image.save(out/'newen.ico',sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
    if metadata_only:
        # Local test fixture uses a hard link: leave the immutable PCK unchanged.
        import os;os.link(pck,w/'index.pck')
    else:shutil.move(str(pck),str(w/'index.pck'))
    assert sha(w/'index.pck')==PCK_SHA
    print('WINDOWS_BUILD_INPUT_PASS',pkg['name'],pkg['build']['appId'],pkg['build']['productName'],pkg['version'])
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--base',required=True,type=Path);p.add_argument('--apk',required=True,type=Path)
    p.add_argument('--pck',required=True,type=Path);p.add_argument('--out',required=True,type=Path)
    p.add_argument('--source',required=True,type=Path);p.add_argument('--video',required=True,type=Path);p.add_argument('--webm',required=True,type=Path);p.add_argument('--metadata-only',action='store_true')
    a=p.parse_args();build(a.base,a.apk,a.pck,a.out,a.source,a.video,a.webm,a.metadata_only)


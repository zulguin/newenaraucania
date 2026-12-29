"""Post-signing byte audit of the exact APK, no alternate key accepted."""
import hashlib, re, sys, zipfile
from pathlib import Path
from repack_android import (sha, OFFICIAL_SHA, NAME647_ASSET, boot649_assets,
                            intro650_assets, entrymap, manifest_update, new_html, signed_metadata)
PIN='b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c'
def certs(path):
    pattern=re.compile(r"^\s*(?:Signer\s+(?:#\d+|\([^)\r\n]+\))\s+|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^)\r\n]+\)))?:\s*)certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*$",re.I|re.M)
    found={m.group(1).replace(':','').lower() for m in pattern.finditer(Path(path).read_text())}
    assert found=={PIN},found
def eq_sha(z1,z2,name):
    with z1.open(name) as f,z2.open(name) as g:
        while True:
            a,b=f.read(1024*1024),g.read(1024*1024);assert a==b,name
            if not a:return
def verify(oldpath,newpath,pck_sha):
    assert sha(oldpath)==OFFICIAL_SHA
    with zipfile.ZipFile(oldpath) as old,zipfile.ZipFile(newpath) as z:
        om,nm=entrymap(old),entrymap(z)
        splash=boot649_assets(old);intro=intro650_assets()
        extras={NAME647_ASSET}|set(intro)
        changes={'AndroidManifest.xml','assets/public/index.html','assets/public/index.pck','assets/public/nuevo-aviso-android.js'}|set(splash)|extras
        assert {n for n in nm if not signed_metadata(n)}=={n for n in om if not signed_metadata(n)}|extras
        same=0
        for n in nm:
            if n in changes or signed_metadata(n):continue
            eq_sha(old,z,n);same+=1
        assert z.read('AndroidManifest.xml')==manifest_update(old.read('AndroidManifest.xml'))
        assert z.read('assets/public/index.html')==new_html(old.read('assets/public/index.html'),nm['assets/public/index.pck'].file_size)
        assert z.read('assets/public/nuevo-aviso-android.js')==Path(__file__).with_name('nuevo-aviso-android.js').read_bytes()
        assert z.read(NAME647_ASSET)==Path(__file__).with_name('newen-name-647.js').read_bytes()
        for n,b in {**splash,**intro}.items():assert z.read(n)==b
        with z.open('assets/public/index.pck') as f:
            h=hashlib.sha256()
            for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
        assert h.hexdigest()==pck_sha
        html=z.read('assets/public/index.html').decode()
        assert html.index('<script src="newen-name-647.js">')<html.index('<script src="index.js">')
        assert html.index('<script src="newen-intro650.js">')<html.index('<script src="index.js">')
        assert 'window.NewenIntro650?.stop("handoff");' in html
        assert 'window.NewenIntro650?.stop();' in html
        assert '"canvasResizePolicy":0' in html
        assert same==459,same
        print('ANDROID654_FINAL_BYTES_PASS',same,'unchanged_entries','APK',Path(newpath).stat().st_size,sha(newpath),'PCK',pck_sha,flush=True)
if __name__=='__main__':
    old,new,pck,oldcert,newcert=sys.argv[1:]
    certs(oldcert);certs(newcert);print('ANDROID654_BOTH_ORIGINAL_CERTIFICATES_PASS',PIN)
    verify(old,new,pck)

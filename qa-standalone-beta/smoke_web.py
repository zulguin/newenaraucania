"""Smoke-test Web assets extracted from the exact signed standalone beta APK.
Does not simulate package installation, Android authorization or an Android device.
"""
import hashlib, io, mimetypes, os, sys
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
file=Path(sys.argv[1])
want=sys.argv[2]
with file.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==want
with ZipFile(file) as z:
 files={n[len("assets/public/"):]:z.read(n) for n in z.namelist() if n.startswith("assets/public/") and not n.endswith("/")}
 assert all(n.startswith("index.") or n in ("cordova.js","cordova_plugins.js") for n in files)
 assert all(n in files for n in ("index.html","index.pck","index.wasm"))
def request(route):
 from urllib.parse import urlparse
 p=urlparse(route.request.url)
 if p.scheme!="https" or p.hostname!="localhost" or p.port is not None:return route.abort()
 n=p.path.lstrip("/")
 data=files.get(n)
 if data is None:return route.fulfill(status=404,body="")
 t={"pck":"application/octet-stream","wasm":"application/wasm"}.get(n.split(".")[-1],mimetypes.guess_type(n)[0] or "application/octet-stream")
 return route.fulfill(status=200,content_type=t,body=data)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[3],headless=True,args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"])
 p=b.new_page(viewport={"width":1152,"height":648})
 p.route("**/*",request)
 hit=[]
 p.on("request",lambda r:hit.append(r.url))
 p.goto("https://localhost/index.html",wait_until="domcontentloaded",timeout=60000)
 p.wait_for_function("!document.querySelector('#status') && !!document.querySelector('canvas')",timeout=90000)
 assert p.evaluate("typeof window.NewenClassicUpgrade")=="undefined"
 p.mouse.click(420,486)
 p.wait_for_function("""()=>{const item=localStorage.getItem('newenaraucania.survival3d.browser-save.v1.presentation');return item&&JSON.parse(item).age===0}""",timeout=16000)
 p.mouse.click(963,569)
 p.wait_for_timeout(2400)
 assert p.evaluate("!!document.querySelector('canvas') && !document.querySelector('#status')")
 assert not any("api.github.com" in h or "nuevo-aviso-android" in h or "newen-classic" in h for h in hit)
 if len(sys.argv)>4:p.screenshot(path=sys.argv[4],timeout=30000)
 b.close()
 print("PASS exact signed APK Web payload starts in Chromium, actual age/language choice persisted locally, title/new game interaction stayed live, no classic bridge or updater requests.")

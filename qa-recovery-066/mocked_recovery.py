"""Synthetic Chromium harness for the real .066 Web game and Android wrapper, no Android claims."""
import io,json,os,sys,mimetypes
from pathlib import Path
from playwright.sync_api import sync_playwright

base=Path(sys.argv[1]); chromium=sys.argv[2]
old=json.loads((base/"fixture.json").read_text())
prefix="newenaraucania.survival3d.browser-save.v1."
hero=prefix+"f0.h08"; receipt=prefix+"classic378.done.2.5d"
arch=prefix+"classic378.archive."
legacy_key="newen25d-entry-v1"
body=(base/"site/index.html").read_text().replace("<head>",'<head><script src="classic-378-exporter.js"></script><script src="classic-upgrade.js"></script>',1)
cfg=json.dumps({"age":1,"lang":0})
def run(case):
 def route(r):
  path=r.request.url.split("/",3)[-1].split("?")[0]
  if path=="index.html":return r.fulfill(content_type="text/html",body=body)
  f=(base/"wrapper"/path) if path.startswith("classic-") else (base/"site"/path)
  if f.is_file():
   ct={"pck":"application/octet-stream","wasm":"application/wasm"}.get(f.suffix[1:],mimetypes.guess_type(f.name)[0] or "application/octet-stream")
   return r.fulfill(content_type=ct,path=str(f))
  return r.fulfill(status=404,body="")
 p=browser.new_page(viewport={"width":1152,"height":648})
 p.route("https://localhost/**",route)
 start=dict(old)
 start[prefix+"presentation"]=cfg
 if case=="conflict":
  # A stale same-class marker is not evidence that the existing modern save
  # is the migrated one. Keep it human-visible but protected from overwrite.
  start[hero]=json.dumps({"world":0,"point":0,"hero":8,"tree":[0]*9,"mount":5,"xp":475,"nick":"CacuModernQA","coins":222,"_newen_web_revision":1797700000000})
  start[receipt]=json.dumps({"v":1,"source":"a"*64,"code":"b_h"})
 p.add_init_script(f"""(()=>{{
   window.Capacitor=Object.freeze({{getPlatform:()=>"android",isNativePlatform:()=>true}});
   if(!sessionStorage.getItem("qa-seeded")){{
    for (const [k,v] of Object.entries({json.dumps(start)}))localStorage.setItem(k,v);
    sessionStorage.setItem("qa-seeded","1");
   }}
   window.__qaBlocked={str(case=="retry").lower()} && !sessionStorage.getItem("qa-unblocked");
   const get=Storage.prototype.getItem;
   Storage.prototype.getItem=function(k){{
    if(this===window.localStorage && k==="{legacy_key}" && window.__qaBlocked)throw new DOMException("mock read blocked","SecurityError");
    return get.call(this,k);
   }};
  }})();""")
 p.goto("https://localhost/index.html",wait_until="domcontentloaded",timeout=60000)
 def ready():
  p.wait_for_function("!document.querySelector('#status') && !!document.querySelector('canvas')",timeout=80000)
  p.wait_for_timeout(800)
 def state():
  return p.evaluate("(a)=>({hero:localStorage.getItem(a.hero),receipt:localStorage.getItem(a.receipt),archives:Object.keys(localStorage).filter(k=>k.startsWith(a.arch)),storage:NewenClassicUpgrade.storage_state()})",{"hero":hero,"receipt":receipt,"arch":arch})
 def originals():
  return p.evaluate("(ks)=>Object.fromEntries(ks.map(k=>[k,localStorage.getItem(k)]))",list(old))
 def tap_btn(x,y):
  p.mouse.click(x,y);p.wait_for_timeout(500)
 ready()
 if case=="retry":
  initial=state()
  assert initial=={"hero":None,"receipt":None,"archives":[],"storage":"unavailable"}
  tap_btn(570,45) # Persistent recovery entry despite unreadable storage.
  p.screenshot(path=str(base/"retry-unavailable.png"))
  p.evaluate("window.__qaBlocked=false;sessionStorage.setItem('qa-unblocked','1')")
  tap_btn(643,391) # “Revisar otra vez”: refreshes the selector, no mutation.
  p.screenshot(path=str(base/"retry-preview.png"))
  assert state()["hero"] is None and state()["receipt"] is None and not state()["archives"]
  tap_btn(650,426) # Explicit manual recovery confirmation.
  try:p.wait_for_function("(k)=>!!localStorage.getItem(k)",arg=receipt,timeout=12000)
  except Exception:p.screenshot(path=str(base/"retry-confirm-failed.png"));raise
  recovered=state()
  assert recovered["hero"] and recovered["receipt"] and len(recovered["archives"])==1
  assert originals()==old
  p.reload(wait_until="domcontentloaded",timeout=60000);ready()
  assert state()==recovered and originals()==old
  print("PASS read-blocked startup → manual rescan stays read-only → explicit import → unchanged original/archive/receipt across restart",flush=True)
 else:
  before=state();assert before["hero"]==start[hero] and before["receipt"]==start[receipt] and not before["archives"]
  tap_btn(570,45)
  tap_btn(650,426)
  assert state()==before and originals()==old
  print("PASS same-class independent 3D save and stale receipt remain unchanged; original classic retained",flush=True)
 p.close()

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=chromium,headless=True,args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"])
 for case in ("retry","conflict"):run(case)
 browser.close()

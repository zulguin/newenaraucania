#!/usr/bin/env python3
"""Optional native WebView mirror retention smoke for isolated CI emulator.
This validates storage bridge/JSON retention, not actual gameplay load or phone.
Only debug CDP on the ephemeral simulator; no other browser/session accessed.
"""
import json,re,subprocess,sys,time,urllib.request,hashlib
from contextlib import closing
from pathlib import Path
PKG="cl.zulguin.newenaraucania";PREFIX="newenaraucania.survival3d.browser-save.v1."; KEY=PREFIX+"f0.h00"
FILE=Path("tools/newen696-android/fixture654.json")
OLD=Path("tools/newen696-android/fixture393.json")
OLD_KEY=PREFIX+"f1.h13"
def adb(*args):return subprocess.check_output(["adb",*args],text=True).strip()
def cdp():
 try:import websocket
 except ImportError:raise RuntimeError("optional WebSocket client unavailable")
 subprocess.run(["adb","shell","monkey","-p",PKG,"-c","android.intent.category.LAUNCHER","1"],check=True,stdout=subprocess.DEVNULL)
 deadline=time.monotonic()+150
 while time.monotonic()<deadline:
  try:
   pids=set(adb("shell","pidof",PKG).split())
   if not pids:raise RuntimeError("app process not ready")
   # Android 10+ restrict /proc/net/unix; derive standard WebView socket from app PID.
   t=None
   for pid in sorted(pids):
    if not pid.isdigit():continue
    subprocess.run(["adb","forward","tcp:9224","localabstract:webview_devtools_remote_"+pid],check=True,stdout=subprocess.DEVNULL)
    try:
     with urllib.request.urlopen("http://127.0.0.1:9224/json/list",timeout=3) as f:t=json.load(f)
     break
    except Exception:continue
   if t is None:raise RuntimeError("WebView debug socket not ready")
   page=next(x for x in t if x.get("type")=="page" and x.get("url","").startswith("https://localhost"))
   ws=websocket.create_connection(page["webSocketDebuggerUrl"],timeout=30,suppress_origin=True)
   def call(expr):
    ws.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{"expression":expr,"returnByValue":True,"awaitPromise":True}}))
    while True:
     x=json.loads(ws.recv())
     if x.get("id")==1:
      if "error" in x or "exceptionDetails" in x.get("result",{}):raise RuntimeError("CDP evaluation failed")
      return x["result"]["result"].get("value")
   val=call("({origin:location.origin,bridge:!!window.NewenSaveMirror,proof:!!window.Capacitor?.isNativePlatform?.()})")
   if val=={"origin":"https://localhost","bridge":True,"proof":True}:return ws,call
   ws.close()
  except Exception:pass
  time.sleep(3)
 raise RuntimeError("optional native WebView CDP not ready")
def main():
 action=sys.argv[1]
 expected=json.loads((OLD if action in ("seed_old","verify_old") else FILE).read_text())
 key=OLD_KEY if action in ("seed_old","verify_old") else KEY
 try:ws,call=cdp()
 except RuntimeError as ex:
  print("ANDROID696_MIRROR_NOT_VERIFIED",str(ex),flush=True);return 2
 with closing(ws):
  print("ANDROID696_BRIDGE_META",action,call("({origin:location.origin,native:window.Capacitor?.isNativePlatform?.(),count:localStorage.length,old:(localStorage.getItem("+json.dumps(OLD_KEY)+")||[]).length,modern:(localStorage.getItem("+json.dumps(KEY)+")||[]).length})"))
  if action in ("seed","seed_old"):
   # Genuine runtime fixture with valid browser receipt; not user data.
   expected["_newen_web_revision"]=int(time.time()*1000)-60000
   expected["_newen_web_prior"]=""
   raw=json.dumps(expected,ensure_ascii=False,separators=(",",":"))
   assert call("window.NewenSaveMirror.write("+json.dumps(key)+","+json.dumps(raw)+")") is True
   got=call("window.NewenSaveMirror.read("+json.dumps(key)+")")
   assert json.loads(got)==expected
   time.sleep(12) # Chromium batches localStorage LevelDB commits; do not kill immediately.
   assert json.loads(call("window.NewenSaveMirror.read("+json.dumps(key)+")"))==expected
   print("ANDROID696_EMULATOR_MIRROR_SEED_PASS",action,len(expected),"fields")
  elif action in ("verify","verify_old"):
   got=call("window.NewenSaveMirror.read("+json.dumps(key)+")")
   assert isinstance(got,str) and got,"No persisted native mirror under expected key"
   actual=json.loads(got)
   assert actual.get("_newen_web_revision",0)>0
   # Runtime may add web receipts/schema defaults; every prior field must survive.
   for field,value in expected.items():
    assert actual.get(field)==value,field
   print("ANDROID696_EMULATOR_MIRROR_RETENTION_PASS",action,len(expected),"fields")
  elif action=="update_ui":
   assert call("!!window.NewenAndroidUpdates?.available()") is True
   status=call("new Promise(resolve=>{if (!window.NewenAndroidUpdates.check_now(0,resolve)) resolve('unavailable')})")
   observed=call("({official:document.querySelector('#newen-official-website')?.href, title:document.querySelector('#newen-update-manual strong')?.textContent})")
   assert status in ("current","failed","offline","available"),status
   assert observed=={"official":"https://zulguin.github.io/newenaraucania/","title":"Actualizaciones de Newen"},observed
   print("ANDROID696_EMULATOR_UPDATE_PANEL_PASS",status)
  else:raise RuntimeError("bad action")
 return 0
if __name__=="__main__":sys.exit(main())

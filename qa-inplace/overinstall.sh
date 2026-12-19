set -euo pipefail
: "${ANDROID_HOME:?Runner SDK must already be approved}"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
test -c /dev/kvm
test -s "$ANDROID_HOME/licenses/android-sdk-license"
sudo chgrp "$(id -gn)" /dev/kvm
sdk=$(find "$ANDROID_HOME/cmdline-tools" -name sdkmanager -type f | sort -V | tail -1)
avd="$(dirname "$sdk")/avdmanager"
pkg='system-images;android-34;google_apis;x86_64'
app=cl.zulguin.newenaraucania
mkdir -p report
# Keep avdmanager and emulator on the same runner-local user store.
# Do not inherit runner image's divergent Android user/AVD paths.
export ANDROID_USER_HOME="${RUNNER_TEMP:?}/newen-android-user"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
unset ANDROID_SDK_HOME
mkdir -p "$ANDROID_AVD_HOME"
echo "[emulator] installing official packages already licensed on runner"
timeout -k 10 180 "$sdk" --sdk_root="$ANDROID_HOME" --install emulator "$pkg" < /dev/null
printf 'no\n' | timeout -k 10 45 "$avd" create avd -n newen-upgradeqa -k "$pkg" -p "$ANDROID_AVD_HOME/newen-upgradeqa.avd" --force
"$ANDROID_HOME/emulator/emulator" -list-avds | grep -Fx newen-upgradeqa
test -s "$ANDROID_AVD_HOME/newen-upgradeqa.ini"
"$ANDROID_HOME/emulator/emulator" -accel-check
timeout 12 adb start-server
"$ANDROID_HOME/emulator/emulator" -avd newen-upgradeqa -no-window -no-snapshot -no-boot-anim -no-audio -gpu swiftshader_indirect > report/emulator-runtime.log 2>&1 &
emu=$!
trap 'timeout 8 adb logcat -d -t 500 > report/emulator-logcat.txt 2>&1 || true; kill "$emu" 2>/dev/null || true; rm -f qa-baseline.json qa-native-proof.json' EXIT
echo "[emulator] waiting for isolated emulator boot"
for i in {1..55}; do
  if ! kill -0 "$emu" 2>/dev/null; then tail -n 40 report/emulator-runtime.log >&2; exit 1; fi
  if timeout 5 adb -e get-state 2>/dev/null | grep -Fxq device; then break; fi
  sleep 2
done
timeout -k 4 10 adb -e get-state | grep -Fx device
timeout -k 10 125 bash -c 'until [ "$(timeout 8 adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 2; done'
test "$(timeout 10 adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
droid(){ timeout -k 4 22 adb -e "$@"; }
droid shell input keyevent 82
droid shell wm size 800x1440
droid shell wm density 160
start(){
  activity=$(droid shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$app" | tr -d '\r' | tail -1)
  [[ "$activity" == "$app/"* ]]
  droid shell am start -W -n "$activity"
  for i in {1..15}; do
    pid=$(droid shell pidof "$app" | tr -d '\r' | awk '{print $1}') || true
    if [[ -n "${pid:-}" ]]; then
      droid forward --remove tcp:9227 || true
      droid forward tcp:9227 "localabstract:webview_devtools_remote_$pid"
      return
    fi
    sleep 1
  done
  return 1
}
echo "[emulator] installing immutable official classic into empty emulator"
timeout -k 10 95 adb -e install downloads/Newen-Araucania-317.18.378-beta-debug.apk
start
node qa-inplace/android-cdp.cjs classic | tee -a report/UPGRADE-QA.txt
droid exec-out screencap -p > report/01-classic.png
echo "[emulator] let classic WebView flush and prove its save after a process restart"
droid shell input keyevent KEYCODE_HOME
sleep 15
droid shell am force-stop "$app"
if droid shell pidof "$app" | grep -Eq '[0-9]'; then echo 'Old classic process did not stop'; exit 1; fi
start
timeout -k 6 115 node <<'NODE' | tee -a report/UPGRADE-QA.txt
const fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const prior=JSON.parse(fs.readFileSync('qa-baseline.json','utf8'));
const expected=prior.proof,keys=prior.proofKeys;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let page;
 for(let i=0;i<38&&!page;i++){
   try{page=(await (await fetch('http://127.0.0.1:9227/json/list',{signal:AbortSignal.timeout(1000)})).json()).find(p=>p.type==='page'&&p.url.startsWith('https://localhost/')&&p.webSocketDebuggerUrl)}catch{}
   if(!page)await delay(700);
 }
 assert.ok(page,'Need original WebView following classic process restart');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 try {
   await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
   const expression="(()=>{if(location.origin!=='https://localhost'||window.Capacitor?.getPlatform()!=='android'||!window.Capacitor?.isNativePlatform())return null;return "+JSON.stringify(keys)+".map(k=>localStorage.getItem(k));})()";
   const pending=new Map();
   ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(!p)return;clearTimeout(p[2]);pending.delete(m.id);if(m.error||m.result?.exceptionDetails)p[1](Error('Native classic WebView expression failed'));else p[0](m.result?.result?.value);});
   let values=null;
   for(let id=1;id<=25&&!Array.isArray(values);id++){
     values=await new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>{pending.delete(id);resolve(null);},2200);
       pending.set(id,[resolve,reject,timer]);
       ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true}}));
     });
     if(!Array.isArray(values))await delay(800);
   }
   assert.ok(Array.isArray(values),'Classic native Capacitor never became ready after full restart; not a storage test');
   const missing=values.flatMap((v,i)=>typeof v==='string'&&v.length>0?[]:[keys[i]]);
   assert.deepEqual(missing,[],'Fixture keys not durable across classic-only restart; stop before upgrading');
   assert.deepEqual(values.map(v=>createHash('sha256').update(v).digest('hex')),expected,'Fixture bytes changed on classic-only process restart: stop before upgrading');
   console.log('PASS: official classic process fully restarted and all independent save fixture values read back with identical hashes before upgrade.');
 } finally {ws.close();}
})().catch(e=>{console.error(e);process.exit(1)});
NODE
echo "[emulator] overlay install, no uninstall/clear/downgrade"
droid shell am force-stop "$app"
timeout -k 10 95 adb -e install -r candidate-DO-NOT-DISTRIBUTE.apk
start
if ! node qa-inplace/android-cdp.cjs migrated | tee -a report/UPGRADE-QA.txt; then
  droid exec-out screencap -p > report/04-migration-diagnostic.png || true
  exit 1
fi
droid exec-out screencap -p > report/02-3d-native.png
droid shell am force-stop "$app"
start
node qa-inplace/android-cdp.cjs restarted | tee -a report/UPGRADE-QA.txt
droid exec-out screencap -p > report/03-3d-reopen.png

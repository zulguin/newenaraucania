set -euo pipefail
: "${ANDROID_HOME:?SDK must already be approved/configured in this isolated runner}"
: "${RUNNER_TEMP:?}"
test -c /dev/kvm
test -s "$ANDROID_HOME/licenses/android-sdk-license"
sudo chgrp "$(id -gn)" /dev/kvm
pkg='system-images;android-34;google_apis;x86_64'
sdk=$(find "$ANDROID_HOME/cmdline-tools" -name sdkmanager -type f | sort -V | tail -1)
avd="$(dirname "$sdk")/avdmanager"
app=cl.newen.survival.tresd.qa
apk=build-files/Newen_3D_0.6.3_QA_x86_64_EMULADOR.apk
test -s "$apk"
mkdir -p evidence
"$sdk" --sdk_root="$ANDROID_HOME" --install emulator "$pkg" < /dev/null
printf 'no\n' | "$avd" create avd -n newen-qa-game -k "$pkg" --force
"$ANDROID_HOME/emulator/emulator" -accel-check
"$ANDROID_HOME/emulator/emulator" -avd newen-qa-game -no-window -no-snapshot -no-boot-anim -no-audio -gpu swiftshader_indirect > evidence/emulator.log 2>&1 &
pid=$!
trap 'adb logcat -d -t 500 > evidence/logcat.log 2>&1 || true; kill "$pid" 2>/dev/null || true' EXIT
timeout 100 adb wait-for-device
timeout 130 bash -c 'until [ "$(adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 2; done'
[[ "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ]]
adb shell input keyevent 82
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell wm size 648x1152
adb shell wm density 160
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
adb install "$apk"
adb shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$app" | tee evidence/activity.txt
activity=$(tr -d '\r' < evidence/activity.txt | tail -1)
[[ "$activity" == "$app/"* ]]
adb shell am start -W -n "$activity" | tee evidence/start.txt
sleep 16
adb exec-out screencap -p > evidence/01-edad.png
# Map game coordinates through the measured letterboxed viewport.
tap() {
 local dims
 dims=$(python3 - "$1" "$2" <<'PY'
import struct,sys
x,y=map(float,sys.argv[1:])
with open('evidence/01-edad.png','rb') as f:
 f.seek(16)
 w,h=struct.unpack(">II",f.read(8))
assert w>h,(w,h)
s=min(w/1152,h/648)
print(round((w-1152*s)/2+x*s),round((h-648*s)/2+y*s))
PY
)
 adb shell input tap $dims
}
tap 728 484
sleep 3
adb exec-out screencap -p > evidence/02-personaje.png
tap 976 567
sleep 12
adb exec-out screencap -p > evidence/03-juego.png
# This isolated, disposable emulator contains only this generated QA save.
# Do not use this operation against anyone's device, installed classic app, or private files.
f=$(adb -e shell run-as "$app" find files -name 'newen3d_f*_h*_v2.json' | tr -d '\r' | head -1)
[[ "$f" == files/* ]]
adb -e exec-out run-as "$app" cat "$f" > evidence/qa-only-save.json
python3 - <<'PY'
from pathlib import Path
import json
p=json.loads(Path('evidence/qa-only-save.json').read_bytes())
assert isinstance(p.get('hero'),int) and 0<=p['hero']<22,p
assert isinstance(p.get('nick'),str) and len(p['nick'])>=3,p
assert 'world' in p and 'point' in p and 'checkpoint' in p,p
print('Saved generated hero with nickname/zone/checkpoint (isolated emulator).')
PY
adb shell am force-stop "$app"
adb shell am start -W -n "$activity" | tee evidence/restart.txt
sleep 10
adb exec-out screencap -p > evidence/04-reabre.png
adb -e exec-out run-as "$app" cat "$f" > evidence/qa-only-reopen.json
python3 - <<'PY'
import json
from pathlib import Path
before=json.loads(Path('evidence/qa-only-save.json').read_bytes())
after=json.loads(Path('evidence/qa-only-reopen.json').read_bytes())
assert (before['hero'],before['nick'])==(after['hero'],after['nick'])
print('Save persists through Android force-stop/relaunch.')
PY
tap 976 567
sleep 10
adb exec-out screencap -p > evidence/05-continuar.png
adb shell pidof "$app"
rm evidence/qa-only-*.json
printf '%s\n' 'PASS: installed disposable x86 debug QA, tapped age and start, created verified app save, force-stopped and reopened, retained hero and nickname.' | tee evidence/RESULTADO.txt

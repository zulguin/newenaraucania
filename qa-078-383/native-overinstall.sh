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
export ANDROID_AVD_HOME="$RUNNER_TEMP/newen-383-avd"
mkdir -p "$ANDROID_AVD_HOME"
name=newen-upgradeqa
mkdir -p report
echo "[emulator] installing official packages already licensed on runner"
timeout -k 10 180 "$sdk" --sdk_root="$ANDROID_HOME" --install emulator "$pkg" < /dev/null
timeout -k 10 75 "$avd" create avd --name "$name" --package "$pkg" --path "$ANDROID_AVD_HOME/$name.avd" --force <<< no
test -s "$ANDROID_AVD_HOME/$name.ini"
test -s "$ANDROID_AVD_HOME/$name.avd/config.ini"
"$ANDROID_HOME/emulator/emulator" -list-avds |tee report/AVD-LIST.txt
grep -qx "$name" report/AVD-LIST.txt
"$ANDROID_HOME/emulator/emulator" -accel-check
timeout 12 adb start-server
"$ANDROID_HOME/emulator/emulator" -avd "$name" -no-window -no-snapshot -no-boot-anim -no-audio -gpu swiftshader > report/emulator-runtime.log 2>&1 &
emu=$!
trap 'timeout 8 adb logcat -d -t 500 > report/emulator-logcat.txt 2>&1 || true; kill "$emu" 2>/dev/null || true; rm -f qa-baseline.json qa-native-proof.json' EXIT
echo "[emulator] waiting for isolated emulator boot"
for i in {1..75}; do
 kill -0 "$emu" || { tail -15 report/emulator-runtime.log; exit 3; }
 if timeout 3 adb -e get-state 2>/dev/null |grep -qx device; then break; fi
 sleep 2
done
timeout -k 10 10 adb -e wait-for-device
timeout -k 10 180 bash -c 'until [ "$(timeout 8 adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 2; done'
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
node qa-078-383/android-cdp.cjs classic | tee -a report/UPGRADE-QA.txt
droid shell am force-stop "$app"
start
node qa-078-383/android-cdp.cjs classic-reopened | tee -a report/UPGRADE-QA.txt
echo "[emulator] overlay install, no uninstall/clear/downgrade"
droid shell am force-stop "$app"
timeout -k 10 95 adb -e install -r candidate-DO-NOT-DISTRIBUTE.apk
start
node qa-078-383/android-cdp.cjs migrated | tee -a report/UPGRADE-QA.txt
droid shell dumpsys package "$app" | grep "versionCode=317018383" > report/NATIVE-VERSION.txt
droid shell am force-stop "$app"
start
node qa-078-383/android-cdp.cjs restarted | tee -a report/UPGRADE-QA.txt
printf "%s\n" NATIVE_UPGRADE_RESTART_PASS |tee -a report/UPGRADE-QA.txt

#!/usr/bin/env bash
set -euo pipefail
test -e /dev/kvm
sudo chmod a+rw /dev/kvm
sdk="$ANDROID_HOME"; em="$sdk/emulator/emulator"
sdkmanager "emulator" "system-images;android-34;google_apis;x86_64"
test -x "$em"
"$em" -accel-check
echo no | avdmanager create avd -n newen420QA -k 'system-images;android-34;google_apis;x86_64' --force
"$em" -avd newen420QA -accel on -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader -memory 3072 -cores 2 -feature -Vulkan > report/emulator.log 2>&1 &
pid=$!
trap 'adb emu kill >/dev/null 2>&1 || true; kill "$pid" 2>/dev/null || true' EXIT
timeout 240 adb wait-for-device
timeout 240 bash -c 'until [ "$(adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 3; done'
adb shell input keyevent 82
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
adb shell wm size 1080x1920
adb shell wm density 240
pkg=cl.zulguin.newenaraucania
launch(){ adb shell am force-stop "$pkg"; adb shell am start -n "$pkg/.MainActivity"; }
old=downloads/Newen-Araucania-317.18.393-beta-debug.apk
new=candidate-DO-NOT-DISTRIBUTE.apk
printf '%s  %s\n' 3ea52bbe7542fa87031a0ac326f7d3696f8a4e9d00fbe503ee90ac4ba2f9260e "$old" 32aea342ca733bc33650b5a3c93726b94014eddfe88b0023072865add2118ea3 "$new" | sha256sum -c
adb install "$old"
adb shell dumpsys package "$pkg" | grep 'versionCode=317018393'
launch
node qa-android-over420/overinstall.cjs seed
launch
node qa-android-over420/overinstall.cjs before
adb exec-out screencap -p > report/android393-screen.png
adb shell am force-stop "$pkg"
adb install -r "$new"
adb shell dumpsys package "$pkg" | grep 'versionCode=317018420'
launch
node qa-android-over420/overinstall.cjs after
adb exec-out screencap -p > report/android420-screen.png
launch
node qa-android-over420/overinstall.cjs reopen

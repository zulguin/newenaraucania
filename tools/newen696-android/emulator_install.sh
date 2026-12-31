#!/usr/bin/env bash
set -euo pipefail
pkg=cl.zulguin.newenaraucania
uid_for() { adb shell dumpsys package "$pkg" | tr -d '\r' | sed -n 's/^ *userId=\([0-9]*\).*$/\1/p' | head -1; }
ver_for() { adb shell dumpsys package "$pkg" | tr -d '\r' | sed -n 's/^ *versionCode=\([0-9]*\).*$/\1/p' | head -1; }
marker=NEWEN696_SYNTHETIC_ISOLATED
adb install official393.apk
test "$(ver_for)" = 317018393
uid393="$(uid_for)"; [[ "$uid393" =~ ^[0-9]+$ ]]
adb shell "run-as $pkg mkdir -p files"
printf '%s' "$marker" | adb shell "run-as $pkg sh -c 'cat > files/newen696_update_probe.txt'"
test "$(adb exec-out run-as "$pkg" cat files/newen696_update_probe.txt)" = "$marker"
if [[ "${1:-}" != 'preflight' ]]; then
 python tools/newen696-android/emulator_mirror.py seed_old
 adb shell am force-stop "$pkg"
fi
adb install -r Newen693-QA.apk
test "$(ver_for)" = 317018693
test "$(uid_for)" = "$uid393"
test "$(adb exec-out run-as "$pkg" cat files/newen696_update_probe.txt)" = "$marker"
echo ANDROID696_393_TO_693_PACKAGE_DATA_PASS
# Actual Capacitor WebView save bridge and official update UI, when supported.
python tools/newen696-android/emulator_mirror.py seed
if [[ "${1:-}" == 'preflight' ]]; then exit 0; fi
adb shell am force-stop "$pkg"
adb install -r Newen696-QA.apk
test "$(ver_for)" = 317018696
test "$(uid_for)" = "$uid393"
test "$(adb exec-out run-as "$pkg" cat files/newen696_update_probe.txt)" = "$marker"
echo ANDROID696_693_TO_696_PACKAGE_DATA_PASS
python tools/newen696-android/emulator_mirror.py verify
python tools/newen696-android/emulator_mirror.py verify_old
python tools/newen696-android/emulator_mirror.py update_ui
# Direct 393->696 case on an explicitly disposable hosted test emulator only.
test "$(adb get-serialno)" = emulator-5554
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
adb uninstall "$pkg" # never on a user's device; only reset the isolated synthetic fixture test
adb install official393.apk
old_uid="$(uid_for)"
python tools/newen696-android/emulator_mirror.py seed_old
adb shell am force-stop "$pkg"
adb install -r Newen696-QA.apk
test "$(ver_for)" = 317018696
test "$(uid_for)" = "$old_uid"
python tools/newen696-android/emulator_mirror.py verify_old
echo ANDROID696_393_DIRECT_TO_696_PACKAGE_SAVE_PASS
echo ANDROID696_EMULATOR_UPDATE_PASS

#!/usr/bin/env bash
# Isolated hosted CI emulator only. Does not access Erik's device or private saves.
set -euo pipefail
pkg=cl.zulguin.newenaraucania
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
export PATH="$sdk/platform-tools:$sdk/emulator:$sdk/cmdline-tools/latest/bin:$PATH"
echo "ANDROID693_EMULATOR_PREFLIGHT sdk=$sdk"
command -v adb
command -v sdkmanager
if ! test -e /dev/kvm; then
  echo 'ANDROID693_EMULATOR_KVM_UNAVAILABLE; hosted runner cannot perform hardware-accelerated install smoke'
  exit 2
fi
ls -l /dev/kvm
sudo chmod 666 /dev/kvm
if ! test -x "$sdk/emulator/emulator"; then
  echo 'Installing missing Android emulator component on disposable runner'
  sdkmanager --install emulator </dev/null > /tmp/newen693-sdk-emulator.log 2>&1 || { tail -50 /tmp/newen693-sdk-emulator.log; exit 1; }
fi
test -x "$sdk/emulator/emulator"
"$sdk/emulator/emulator" -accel-check
# Android API 30 supports both known APKs (min SDK 24) and an x86_64 device.
image='system-images;android-30;google_apis;x86_64'
if ! sdkmanager --list_installed | grep -F "$image" >/dev/null; then
  sdkmanager --install "$image" </dev/null >/tmp/newen693-sdk.log 2>&1 || { tail -50 /tmp/newen693-sdk.log; exit 1; }
fi
echo no | avdmanager create avd --name newen693qa --package "$image" --device 'pixel_2' --force
emulator -avd newen693qa -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -wipe-data -memory 4096 >/tmp/newen693-emulator.log 2>&1 &
epid=$!
trap 'kill "$epid" 2>/dev/null || true' EXIT
timeout 240 adb wait-for-device
for i in $(seq 1 150); do
  if [[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]]; then break; fi
  sleep 2
done
test "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1
adb shell wm dismiss-keyguard || true
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
uid_for() { adb shell dumpsys package "$pkg" | tr -d '\r' | sed -n 's/^ *userId=\([0-9]*\).*$/\1/p' | head -1; }
ver_for() { adb shell dumpsys package "$pkg" | tr -d '\r' | sed -n 's/^ *versionCode=\([0-9]*\).*$/\1/p' | head -1; }
marker=NEWEN693_SYNTHETIC_ISOLATED
adb install official393.apk
test "$(ver_for)" = 317018393
uid393="$(uid_for)"; [[ "$uid393" =~ ^[0-9]+$ ]]
adb shell "run-as $pkg mkdir -p files"
printf '%s' "$marker" | adb shell "run-as $pkg sh -c 'cat > files/newen693_update_probe.txt'"
test "$(adb exec-out run-as "$pkg" cat files/newen693_update_probe.txt)" = "$marker"
adb install -r base654.apk
test "$(ver_for)" = 317018654
test "$(uid_for)" = "$uid393"
test "$(adb exec-out run-as "$pkg" cat files/newen693_update_probe.txt)" = "$marker"
echo 'ANDROID693_EMULATOR_393_TO_654_PACKAGE_DATA_PASS'
# See optional actual mirror test: no fake claim if WebView debugging/boot unavailable.
cdp_result=not_verified
if python tools/newen693-android/emulator_mirror.py seed; then
 cdp_result=seeded
fi
adb shell am force-stop "$pkg"
adb install -r Newen693-QA.apk
test "$(ver_for)" = 317018693
test "$(uid_for)" = "$uid393"
test "$(adb exec-out run-as "$pkg" cat files/newen693_update_probe.txt)" = "$marker"
echo 'ANDROID693_EMULATOR_654_TO_693_PACKAGE_DATA_PASS'
if [[ "$cdp_result" = seeded ]]; then
 python tools/newen693-android/emulator_mirror.py verify
 cdp_result=mirror_pass
fi
echo "ANDROID693_EMULATOR_SMOKE_PASS uid_conserved=$uid393 fixture_mirror=$cdp_result"
echo 'Emulator isolated synthetic test; not physical Android or an existing user save.'

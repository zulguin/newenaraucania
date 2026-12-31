#!/usr/bin/env bash
set -euo pipefail
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
export PATH="$sdk/platform-tools:$sdk/emulator:$sdk/cmdline-tools/latest/bin:$PATH"
export ANDROID_AVD_HOME="$RUNNER_TEMP/newen-avd"
mkdir -p "$ANDROID_AVD_HOME"
echo "ANDROID700_EMULATOR_PREFLIGHT sdk=$sdk"
ls -l /dev/kvm
sudo chmod 666 /dev/kvm
sdkmanager --install emulator 'system-images;android-34;google_apis;x86_64' </dev/null > /tmp/newen696-sdk.log 2>&1 || { tail -100 /tmp/newen696-sdk.log; exit 1; }
sudo apt-get update -qq
sudo apt-get install -y libpulse0 libgl1 libnss3 libx11-6 libxkbcommon0 libxcb1
# Fail with actual missing libraries, instead of silent adb wait.
ldd "$sdk/emulator/qemu/linux-x86_64/qemu-system-x86_64" | tee /tmp/newen696-ldd.log
! grep -q "not found" /tmp/newen696-ldd.log
emulator -version
emulator -accel-check
adb version
adb kill-server || true
adb start-server
echo no | avdmanager create avd --name newen696qa --package 'system-images;android-34;google_apis;x86_64' --device 'pixel_2' --force
# explicit port, no Vulkan (software render) and diagnostics on failure.
emulator -avd newen696qa -port 5554 -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -feature -Vulkan -no-snapshot -wipe-data -memory 3072 -cores 2 -verbose </dev/null >/tmp/newen696-emulator.log 2>&1 &
epid=$!
trap 'status=$?; if ((status)); then echo "EMULATOR_FAILED status=$status"; adb devices -l || true; tail -150 /tmp/newen696-emulator.log || true; fi; kill "$epid" 2>/dev/null || true; exit "$status"' EXIT
for i in $(seq 1 180); do
  if ! kill -0 "$epid" 2>/dev/null; then echo "EMULATOR_PROCESS_EXITED"; exit 3; fi
  if [[ "$(adb -s emulator-5554 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" = 1 ]]; then break; fi
  if (( i % 10 == 0 )); then adb devices -l; tail -6 /tmp/newen696-emulator.log; fi
  sleep 2
done
test "$(adb -s emulator-5554 shell getprop sys.boot_completed | tr -d '\r')" = 1
adb shell wm dismiss-keyguard || true
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
echo 'ANDROID700_EMULATOR_BOOT_PASS'
bash qa700-code-only/transport/emulator_install700.sh "$@"


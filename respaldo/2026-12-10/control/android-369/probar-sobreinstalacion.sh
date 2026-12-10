#!/usr/bin/env bash
set -euo pipefail
adb shell cmd connectivity airplane-mode enable
adb shell svc wifi disable
bt="$ANDROID_HOME/build-tools/36.0.0"
node qa/upgrade.cjs "$ANDROID_HOME/platform-tools/adb" "$bt/aapt2" "$bt/apksigner" emulator-5554 qa/base.apk "stage/Newen-Araucania-$BUILD_VERSION-beta-debug.apk" dos5 "$MARKER" 2>&1 | tee qa/sobreinstalacion.log

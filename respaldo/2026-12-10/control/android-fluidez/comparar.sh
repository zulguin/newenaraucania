#!/usr/bin/env bash
set -euo pipefail
adb shell input keyevent 82
adb shell cmd connectivity airplane-mode enable
adb shell wm size 720x1280
for label in base opt; do
 adb install -r --no-incremental "out-vitral/$label/test.apk"
 adb shell pm clear cl.zulguin.newenaraucania
 node respaldo/2026-12-10/control/android-fluidez/probar.cjs "$label"
 adb shell am force-stop cl.zulguin.newenaraucania
done

#!/usr/bin/env bash
set -euo pipefail
label="${1:?Indica base u opt}"
case "$label" in base|opt) ;; *) exit 2 ;; esac
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1 || test "$(adb shell getprop ro.boot.qemu | tr -d '\r')" = 1
timeout 55s adb shell input keyevent 82
timeout 55s adb shell cmd connectivity airplane-mode enable
timeout 55s adb shell wm size 720x1280
timeout 55s adb install --no-incremental "out-vitral/$label/test.apk"
node respaldo/2026-12-10/control/android-fluidez/probar.cjs "$label"

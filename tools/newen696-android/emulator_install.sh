#!/usr/bin/env bash
set -euo pipefail
set -x
pkg=cl.zulguin.newenaraucania
uid_for() { adb shell cmd package list packages -U --user 0 "$pkg" | tr -d '\r' | awk -v p="package:$pkg" '$1==p {for(i=2;i<=NF;i++)if($i~/^uid:/){sub(/^uid:/,"",$i);print $i}}'; }
ver_for() { adb shell cmd package list packages --show-versioncode --user 0 "$pkg" | tr -d '\r' | awk -v p="package:$pkg" '$1==p {for(i=2;i<=NF;i++)if($i~/^versionCode:/){sub(/^versionCode:/,"",$i);print $i}}'; }
marker=NEWEN696_SYNTHETIC_ISOLATED
seed_marker() {
 adb shell "run-as $pkg mkdir -p files"
 printf '%s' "$marker" | adb shell "run-as $pkg find app_webview -type f" | grep -E "Local Storage|IndexedDB" | sed -n '1,30p' || true
 adb shell "run-as $pkg du -a app_webview" | grep -E "Local Storage|IndexedDB" | sed -n '1,30p' || true
}
verify_marker() { test "$(adb exec-out run-as "$pkg" cat files/newen696_update_probe.txt)" = "$marker"; }
mirror() { python tools/newen696-android/emulator_mirror.py "$1"; }
storage_probe() {
 echo "ANDROID696_LOCALSTORAGE_DIAG $1"
 # Only sandbox emulator synthetic data; metadata and hashes, never raw values.
 adb shell "run-as $pkg sh -c 'find app_webview -type f | grep -E "Local Storage|IndexedDB" | head -30 | while IFS= read -r f; do ls -l "\\$f"; done'" || true
}
adb install official393.apk
adb shell cmd package list packages --show-versioncode -U --user 0 "$pkg"
test "$(ver_for)" = 317018393
uid393="$(uid_for)"; [[ "$uid393" =~ ^[0-9]+$ ]]
seed_marker
prior393=not_verified
if [[ "${1:-}" != 'preflight' ]]; then
 if mirror seed_old; then
  adb shell input keyevent 3; sleep 3
  adb shell am force-stop "$pkg"
  if mirror verify_old; then prior393=seeded; storage_probe old393_restart; fi
 fi
 adb shell am force-stop "$pkg"
fi
adb install -r Newen693-QA.apk
test "$(ver_for)" = 317018693
test "$(uid_for)" = "$uid393"
verify_marker
echo ANDROID696_393_TO_693_PACKAGE_DATA_PASS
storage_probe after393_to693
if [[ "$prior393" == seeded ]] && ! mirror verify_old; then
 prior393=lost_393_to693
fi
prior693=not_verified
if mirror seed; then
 adb shell input keyevent 3; sleep 3
 adb shell am force-stop "$pkg"
 if mirror verify; then prior693=seeded; storage_probe old693_restart; fi
fi
if [[ "${1:-}" == 'preflight' ]]; then
 echo "ANDROID696_PREFLIGHT fixture_mirror=$prior693"
 test "$prior693" = seeded
 exit 0
fi
adb shell am force-stop "$pkg"
adb install -r Newen696-QA.apk
test "$(ver_for)" = 317018696
test "$(uid_for)" = "$uid393"
verify_marker
echo ANDROID696_693_TO_696_PACKAGE_DATA_PASS
storage_probe after693_to696
if [[ "$prior693" == seeded ]] && mirror verify; then prior693=retained; fi
if [[ "$prior393" == seeded ]] && mirror verify_old; then prior393=retained; fi
update_ui=not_verified
if mirror update_ui; then update_ui=verified; fi
# Direct 393->696 case on an explicitly disposable hosted test emulator only.
test "$(adb get-serialno)" = emulator-5554
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
adb uninstall "$pkg" # never on a user's device; only reset the isolated synthetic fixture test
adb install official393.apk
old_uid="$(uid_for)"
seed_marker
direct393=not_verified
if mirror seed_old; then
 adb shell input keyevent 3; sleep 3
 adb shell am force-stop "$pkg"
 if mirror verify_old; then direct393=seeded; storage_probe direct393_restart; fi
fi
adb shell am force-stop "$pkg"
adb install -r Newen696-QA.apk
test "$(ver_for)" = 317018696
test "$(uid_for)" = "$old_uid"
verify_marker
echo ANDROID696_393_DIRECT_TO_696_PACKAGE_DATA_PASS
storage_probe direct393_to696
if [[ "$direct393" == seeded ]] && mirror verify_old; then direct393=retained; fi
echo "ANDROID696_EMULATOR_RESULT prior393=$prior393 prior693=$prior693 direct393=$direct393 panel=$update_ui"
if [[ "$prior393" != retained || "$prior693" != retained || "$direct393" != retained || "$update_ui" != verified ]]; then
 echo "ANDROID696_EMULATOR_MIRROR_OR_PANEL_INCOMPLETE"; exit 1
fi
echo ANDROID696_EMULATOR_UPDATE_PASS

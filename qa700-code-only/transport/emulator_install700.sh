#!/usr/bin/env bash
set -euo pipefail
pkg=cl.zulguin.newenaraucania
test "$(adb get-serialno)" = emulator-5554
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
uid_for() { adb shell cmd package list packages -U --user 0 "$pkg" | tr -d '\r' | awk -v p="package:$pkg" '$1==p {for(i=2;i<=NF;i++)if($i~/^uid:/){sub(/^uid:/,"",$i);print $i}}'; }
ver_for() { adb shell cmd package list packages --show-versioncode --user 0 "$pkg" | tr -d '\r' | awk -v p="package:$pkg" '$1==p {for(i=2;i<=NF;i++)if($i~/^versionCode:/){sub(/^versionCode:/,"",$i);print $i}}'; }
mirror() { (cd android-base && python tools/newen696-android/emulator_mirror.py "$1"); }
adb install base696.apk
test "$(ver_for)" = 317018696
id="$(uid_for)"; [[ "$id" =~ ^[0-9]+$ ]]
adb shell "run-as $pkg mkdir -p files"
printf '%s' NEWEN700_PROFILE_QA | adb shell "run-as $pkg sh -c 'cat > files/newen700_update_probe.txt'"
mirror seed
adb shell input keyevent 3; sleep 3; adb shell am force-stop "$pkg"
mirror verify
adb shell am force-stop "$pkg"
adb install -r Newen700-QA.apk
test "$(ver_for)" = 317018700
test "$(uid_for)" = "$id"
test "$(adb exec-out run-as "$pkg" cat files/newen700_update_probe.txt)" = NEWEN700_PROFILE_QA
echo ANDROID700_696_DIRECT_OVERINSTALL_PACKAGE_PASS
mirror verify
mirror update_ui
adb shell input keyevent 3; sleep 3; adb shell am force-stop "$pkg"
mirror verify
echo ANDROID700_696_DIRECT_SAVE_AND_PANEL_PASS

set -euo pipefail
: "${ANDROID_HOME:?Official Android SDK must already be present on the runner}"
: "${JAVA_HOME:?Use an official JDK configured by setup-java}"
: "${RUNNER_TEMP:?Use isolated runner scratch}"
SDK="$ANDROID_HOME"
test -x "$SDK/platform-tools/adb"
TOOLS=$(find "$SDK/build-tools" -name apksigner -type f -printf '%h\n' | sort -V | tail -1)
test -x "$TOOLS/apksigner" && test -x "$TOOLS/aapt"
base=https://github.com/godotengine/godot-builds/releases/download/4.8-stable
engine=Godot_v4.8-stable_linux.x86_64.zip
templates=Godot_v4.8-stable_export_templates.tpz
target="$RUNNER_TEMP/newen063"
mkdir -p "$target" out
export XDG_DATA_HOME="$target/data" XDG_CONFIG_HOME="$target/config" XDG_CACHE_HOME="$target/cache"
(
 cd "$target"
 curl -fsSL --retry 3 "$base/$engine" -o "$engine"
 curl -fsSL --retry 3 "$base/$templates" -o "$templates"
 printf '%s  %s\n' \
  3b56f9fe8f0ea24c9af9ed820d6f7897664aef4aa0fba5fa8cfc2ed6022782bba1a7a1ca69b940e680b0e942b3e154c651db1609c9eb9c96f31f2fad8352193b "$engine" \
  1a9f118018565249d83751c9278940b08c1c00bf5c02951a55741a122cefed497fe7178832ec3818b3887f7adab03b0e4f07b0526080325292d2a08679f7e307 "$templates" | sha512sum -c
 unzip -q "$engine"
 mkdir -p "$XDG_DATA_HOME/godot/export_templates/4.8.stable"
 unzip -jq "$templates" templates/android_release.apk templates/android_debug.apk templates/version.txt -d "$XDG_DATA_HOME/godot/export_templates/4.8.stable"
)
godot="$target/Godot_v4.8-stable_linux.x86_64"
chmod +x "$godot"
"$godot" --version
mkdir -p "$XDG_CONFIG_HOME/godot"
cat > "$XDG_CONFIG_HOME/godot/editor_settings-4.8.tres" <<EOF
[gd_resource type="EditorSettings" format=3]

[resource]
export/android/android_sdk_path = "$SDK"
export/android/java_sdk_path = "$JAVA_HOME"
export/android/debug_keystore = "$target/one-run-debug.keystore"
EOF
# This is our own disposable QA test identity; no repo signing secrets.
# Never upload/expose the key. It is NOT suitable for any future update.
umask 077
key="$target/one-run-debug.keystore"
trap 'rm -f "$key"' EXIT
keytool -genkeypair -keystore "$key" -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 15 -dname "CN=Newen Isolated QA One Run"
pin=$(keytool -exportcert -keystore "$key" -alias androiddebugkey -storepass android | sha256sum | cut -d' ' -f1)
export GODOT_ANDROID_KEYSTORE_DEBUG_PATH="$key" GODOT_ANDROID_KEYSTORE_DEBUG_USER=androiddebugkey GODOT_ANDROID_KEYSTORE_DEBUG_PASSWORD=android
export GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$key" GODOT_ANDROID_KEYSTORE_RELEASE_USER=androiddebugkey GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=android
python3 qa-android/stage.py game "$target/arm" arm64-v8a
python3 qa-android/stage.py game "$target/x86" x86_64
for kind in arm x86; do
 "$godot" --headless --editor --import --path "$target/$kind" > "out/import-$kind.log" 2>&1 || { tail -n 40 "out/import-$kind.log"; exit 1; }
 # Godot's import tool may return zero even if a resource/script failed.
 if grep -E '^(ERROR|SCRIPT ERROR):' "out/import-$kind.log"; then exit 1; fi
done
arm="$PWD/out/Newen_3D_0.6.3_QA_ARM64_NO_ACTUALIZABLE.apk"
x86="$PWD/out/Newen_3D_0.6.3_QA_x86_64_EMULADOR.apk"
"$godot" --headless --path "$target/arm" --export-release Android "$arm" > out/export-arm.log 2>&1 || { tail -n 45 out/export-arm.log; exit 1; }
"$godot" --headless --path "$target/x86" --export-debug Android "$x86" > out/export-x86.log 2>&1 || { tail -n 45 out/export-x86.log; exit 1; }
python3 qa-android/verify.py "$TOOLS" "$pin" "$arm" "$x86" | tee out/VERIFICACION.txt
(cd out; sha256sum *.apk > SHA256SUMS.txt)

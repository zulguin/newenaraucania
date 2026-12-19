set -euo pipefail
: "${RUNNER_TEMP:?Use isolated CI runner}"
work="$RUNNER_TEMP/newen-inplace-godot"
base=https://github.com/godotengine/godot-builds/releases/download/4.8-stable
engine=Godot_v4.8-stable_linux.x86_64.zip
templates=Godot_v4.8-stable_export_templates.tpz
mkdir -p "$work" godot-site report
export XDG_DATA_HOME="$work/data" XDG_CONFIG_HOME="$work/config" XDG_CACHE_HOME="$work/cache"
(
 cd "$work"
 curl -fsSL --retry 3 "$base/$engine" -o "$engine"
 curl -fsSL --retry 3 "$base/$templates" -o "$templates"
 printf '%s  %s\n' \
  3b56f9fe8f0ea24c9af9ed820d6f7897664aef4aa0fba5fa8cfc2ed6022782bba1a7a1ca69b940e680b0e942b3e154c651db1609c9eb9c96f31f2fad8352193b "$engine" \
  1a9f118018565249d83751c9278940b08c1c00bf5c02951a55741a122cefed497fe7178832ec3818b3887f7adab03b0e4f07b0526080325292d2a08679f7e307 "$templates" | sha512sum -c
 unzip -q "$engine"
 mkdir -p "$XDG_DATA_HOME/godot/export_templates/4.8.stable"
 unzip -jq "$templates" templates/web_nothreads_release.zip templates/web_release.zip templates/version.txt -d "$XDG_DATA_HOME/godot/export_templates/4.8.stable"
)
godot="$work/Godot_v4.8-stable_linux.x86_64"; chmod +x "$godot"
"$godot" --headless --editor --path "$PWD/game" --import > report/godot-import.log 2>&1 || { tail -n 30 report/godot-import.log; exit 1; }
if grep -E '^(ERROR|SCRIPT ERROR):' report/godot-import.log; then exit 1; fi
"$godot" --headless --path "$PWD/game" --export-release Web "$PWD/godot-site/index.html" > report/godot-web.log 2>&1 || { tail -n 30 report/godot-web.log; exit 1; }
if grep -E '^(ERROR|SCRIPT ERROR):' report/godot-web.log; then exit 1; fi
python3 qa-inplace/pack.py godot-site project qa-inplace

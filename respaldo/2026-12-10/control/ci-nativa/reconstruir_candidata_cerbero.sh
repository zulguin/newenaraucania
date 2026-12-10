#!/usr/bin/env bash
set -euo pipefail
[[ "$#" == 3 ]] || { echo "Uso: $0 WEB_359 CLASICO_355 HTML_SALIDA";exit 2; }
backup="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
out="$(realpath -m "$3")"
[[ ! -e "$out" ]]
mkdir -p "$(dirname "$out")"
tmp="$(mktemp -d "$(dirname "$out")/.newen-cerbero-XXXXXXXX")"
trap 'rm -rf -- "$tmp"' EXIT
bash "$backup/control/ci-nativa/reconstruir_candidata.sh" "$1" "$2" "$tmp/base.html"
"${NEWEN_PYTHON:-python3}" "$backup/codigo/recuperacion-cerbero/integrar_cerbero.py" "$tmp/base.html" "$2" "$tmp/nuevo.html"
echo "8dbfb235c31decd1f05fc01a4cbe3408ae6a874b52f7a00cbb8f503706574baf  $tmp/nuevo.html" | sha256sum -c
mv --no-clobber -- "$tmp/nuevo.html" "$out"

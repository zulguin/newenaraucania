#!/usr/bin/env bash
set -euo pipefail
[[ "$#" == 3 ]] || { echo "Uso: $0 WEB_359 CLASICO_355 HTML_SALIDA";exit 2; }
backup="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
out="$(realpath -m "$3")"
[[ ! -e "$out" ]]
mkdir -p "$(dirname "$out")"
tmp="$(mktemp -d "$(dirname "$out")/.newen-topo-XXXXXXXX")"
trap 'rm -rf -- "$tmp"' EXIT
bash "$backup/control/ci-nativa/reconstruir_candidata_cerbero.sh" "$1" "$2" "$tmp/base.html"
"${NEWEN_PYTHON:-python3}" "$backup/codigo/recuperacion-subsuelo/integrar_topo.py" "$tmp/base.html" "$2" "$tmp/nuevo.html"
echo "c4bdd953ddc7a5cb1631bc6cab4e49a567528b443edbe78bd43d6d7b1cefb483  $tmp/nuevo.html" | sha256sum -c
mv --no-clobber -- "$tmp/nuevo.html" "$out"

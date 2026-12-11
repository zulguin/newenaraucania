#!/usr/bin/env bash
set -euo pipefail
d="$(cd "$(dirname "$0")" && pwd)"
t="$(mktemp -d)"
trap 'rm -rf "$t"' EXIT
python3 "$d/puma/parche.py" "$1" "$t/1.html"
python3 "$d/macana/parche.py" "$t/1.html" "$t/2.html"
python3 "$d/conejo/patch.py" "$t/2.html" "$t/3.html"
python3 "$d/machi/parche.py" "$t/3.html" "$t/4.html"
python3 "$d/machi/parche-flecha.py" "$t/4.html" "$t/5.html"
python3 "$d/probador/parche.py" "$t/5.html" "$t/6.html"
python3 "$d/reglas/integrar.py" "$t/6.html" "$t/7.html"
python3 "$d/reglas/parche-temporada.py" "$t/7.html" "$t/8.html"
python3 "$d/reglas/parche-corte.py" "$t/8.html" "$2"

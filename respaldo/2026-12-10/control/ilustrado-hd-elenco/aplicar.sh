#!/usr/bin/env bash
set -euo pipefail
d="$(cd "$(dirname "$0")" && pwd)"
temporal="$(mktemp -d)"
trap 'rm -rf "$temporal"' EXIT
python3 "$d/equipo/parche.py" "$1" "$temporal/1.html"
python3 "$d/criaturas/patch.py" "$temporal/1.html" "$temporal/2.html"
python3 "$d/monturas/parche.py" "$temporal/2.html" "$temporal/3.html"
python3 "$d/elenco/parche-fx.py" "$temporal/3.html" "$temporal/4.html"
python3 "$d/elenco/parche.py" "$temporal/4.html" "$2"

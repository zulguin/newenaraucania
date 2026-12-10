#!/usr/bin/env bash
# Reproducible private candidate; downloads may be supplied offline. This does not publish or sign.
set -euo pipefail
[[ "$#" == 3 ]] || { echo "Uso: $0 ZIP_WEB_359 APK_355 HTML_DE_SALIDA"; exit 2; }
backup="${NEWEN_BACKUP_ROOT:-$(cd -- "$(dirname -- "$0")/../.." && pwd)}"
base="$(realpath "$1")"; apk="$(realpath "$2")"; out="$(realpath -m "$3")"
[[ ! -e "$out" ]]
outdir="$(dirname "$out")"
mkdir -p "$outdir"
run="$(mktemp -d "$outdir/.newen-build-XXXXXXXX")"
trap 'rm -rf -- "$run"' EXIT
python() { command "${NEWEN_PYTHON:-python3}" "$@"; }
check() { echo "$1  $2" | sha256sum --check --status || { echo "SHA-256 inesperado: $2"; exit 1; }; }
check 4dbeeb9aa94e230cece0efc658f7f699db2db75a94a12f8ccd216a5ae408205d "$base"
check 3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6 "$apk"
code="$backup/codigo"
s="$code/capas-2p5d"
b="$code/recuperacion-biobio"
m="$b/monturas-hd"
python "$backup/previa/recuperar_previa.py" --base-zip "$base" --out "$run/00.html"
python "$code/recuperacion-pachamama/reconstruir_pachamama.py" "$run/00.html" "$apk" "$run/01.html"
python "$s/ajustar_capas.py" "$run/01.html" "$run/02.html"
python "$s/prueba-en-montura/ajustar_poder_draco.py" "$run/02.html" "$run/03.html"
python "$s/aros-espalda/ajustar_aros.py" "$run/03.html" "$run/04.html"
python "$s/aro-viento/restaurar_aro_viento.py" "$run/04.html" "$run/05.html"
python "$b/reintegrar_biobio.py" "$run/05.html" "$run/06.html"
python "$b/equipar_biobio.py" "$run/06.html" "$run/07.html"
python "$m/integrar_monturas_hd.py" "$run/07.html" "$run/08.html"
python "$m/jinete/ajustar_jinete_puma.py" "$run/08.html" "$run/09.html"
python "$code/recuperacion-guardados/integrar_recuperacion.py" "$run/09.html" "$run/10.html"
python "$code/recuperacion-rosa/integrar_rosa.py" "$run/10.html" "$apk" "$run/11.html"
python "$code/recuperacion-castillo/integrar_castillo.py" "$run/11.html" "$apk" "$run/12.html"
python "$code/equipo-corona/integrar_equipo_castillo.py" "$run/12.html" "$apk" "$run/13.html"
check a5a682795972f6ae6493bc7529ec3dca258c879ca4a58731c1a5218ea33a62b8 "$run/13.html"
mv --no-clobber -- "$run/13.html" "$out"
sha256sum "$out"

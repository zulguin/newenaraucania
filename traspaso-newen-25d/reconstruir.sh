#!/usr/bin/env bash
# Rebuild the exact browser candidate without touching a release, APK or save.
set -euo pipefail
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
dest="${1:-"$PWD/newen-web-de-trabajo"}"
cached="${2:-}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
if [[ -e "$dest" ]]; then printf 'El destino ya existe: %s\nUsa otra carpeta (para no pisar cambios).\n' "$dest" >&2; exit 2; fi
if [[ -z "$cached" ]]; then
 cached="$tmp/base.zip"
 curl -fL --retry 2 'https://github.com/zulguin/newenaraucania/releases/download/v317.18.373/Newen_Survival_317.18.373_Web.zip' -o "$cached"
else
 cached="$(realpath "$cached")"
fi
printf '%s  %s\n' 91d5d8f2a68d781e58df5e48569aebd6239c99be12f9a2709f623ee52a71eb23 "$cached" | sha256sum -c -
(cd "$here"; sha256sum -c assets.sha256; printf '%s  %s\n' 1e592eef4a97b5d260890082a67c18a852adafa94511e9aaadb13153ed8f827f index.patch.zst | sha256sum -c -)
unzip -q "$cached" -d "$tmp/web"
printf '%s  %s\n' 432f0d5bdeb681c7d38d9c983d6a4fccdca3a50c1f7f0aa58389c021bdecba8d "$tmp/web/index.html" | sha256sum -c -
zstd -q -d --patch-from="$tmp/web/index.html" "$here/index.patch.zst" -o "$tmp/index.html"
printf '%s  %s\n' e71b5513de1a861ab61a9113c3464ec3d9436a3924b428ad049cb4de5a3f2439 "$tmp/index.html" | sha256sum -c -
mv "$tmp/index.html" "$tmp/web/index.html"
cp -R "$here/assets/." "$tmp/web/"
mv -- "$tmp/web" "$dest"
printf 'Copia jugable reconstruida: %s\n' "$dest"

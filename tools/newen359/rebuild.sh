set -euo pipefail
dest="${1:?}"
old=Newen_Survival_317.18.356_Musica_Colonos.zip
gh release download v317.18.356 --repo "$GITHUB_REPOSITORY" --pattern "$old"
echo "e5ee5ae17f25c4c21fb50bf81e7d089f39c6e49154e0e6c3d13d401dcc5b6056  $old" | sha256sum -c -
unzip -p "$old" index.html > base.html
bash tools/newen359/draft.sh download
echo '726e01880f0b6bc664b48eb8b69ec5d8b94145867d9e7fc0fabbcc80259f1c1e  index.zst.00' | sha256sum -c -
if ! command -v zstd >/dev/null; then
  curl -fLsS https://github.com/facebook/zstd/releases/download/v1.5.7/zstd-v1.5.7-win64.zip -o zstd-win.zip
  unzip -q zstd-win.zip -d zstd-win
  exe="$(find "$PWD/zstd-win" -name zstd.exe -type f -print -quit)"
  test -n "$exe"
  export PATH="$(dirname "$exe"):$PATH"
fi
zstd -q -d --long=27 --patch-from=base.html index.zst.00 -o index.html
echo '9824bbc3c96ab58d91e1066937d27bdb38f87a2f9ed0e2961eeb28c05b57cf52  index.html' | sha256sum -c -
mkdir -p "$dest"
python tools/newen359/pack.py . "$dest/Newen_Survival_317.18.359_Duelo_1v1.zip" --native

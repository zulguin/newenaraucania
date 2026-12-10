set -euo pipefail
dest="${1:?}"
old=Newen_Survival_317.18.359_Web.zip
gh release download v317.18.359 --repo "$GITHUB_REPOSITORY" --pattern "$old"
python tools/newen360/restore.py "$old"
if ! command -v zstd >/dev/null; then
  curl -fLsS --retry 3 https://github.com/facebook/zstd/releases/download/v1.5.7/zstd-v1.5.7-win64.zip -o zstd-win.zip
  unzip -q zstd-win.zip -d zstd-win
  exe="$(find "$PWD/zstd-win" -name zstd.exe -type f -print -quit)"
  test -n "$exe"
  export PATH="$(dirname "$exe"):$PATH"
fi
zstd -q -d --long=27 --patch-from=base.html index.zst -o index.html
echo '1c5eb5069d07c1b41f36f894c1aee7ba05f7203782d82bdeb9378f0bf6a79b12  index.html' | sha256sum -c -
mkdir -p "$dest"
python tools/newen360/pack.py . "$dest/Newen_Survival_317.18.360_Combate.zip" --native

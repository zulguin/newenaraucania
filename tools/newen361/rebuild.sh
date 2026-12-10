set -euo pipefail
dest="${1:?}"
old=Newen_Survival_317.18.360_Web.zip
gh release download v317.18.360 --repo "$GITHUB_REPOSITORY" --pattern "$old"
python tools/newen361/restore.py "$old"
echo '5e6fe5d66caf0c19e9aeb132c5051d3b711176446936b3739e12d48f82f24e2a  index.html' | sha256sum -c -
mkdir -p "$dest"
python tools/newen361/pack.py . "$dest/Newen_Survival_317.18.361_Combate.zip" --native

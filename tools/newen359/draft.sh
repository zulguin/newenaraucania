set -euo pipefail
repo="${GITHUB_REPOSITORY:?}"
test "$repo" = zulguin/newenaraucania
id="$(gh api --paginate "/repos/$repo/releases?per_page=100" --jq '.[] | select(.draft and .tag_name == "v317.18.359" and (.name | startswith("Newen Survival 317.18.359"))) | .id')"
[[ "$id" =~ ^[0-9]+$ ]]
echo "Se encontró el borrador autorizado (id $id)."
r="/repos/$repo/releases/$id"
if [ "$1" = download ]; then
  asset="$(gh api "$r" --jq '.assets[] | select(.name=="index.zst.00") | .id')"
  [[ "$asset" =~ ^[0-9]+$ ]]
  echo "Se encontró el insumo del borrador."
  gh api -H 'Accept: application/octet-stream' "/repos/$repo/releases/assets/$asset" > index.zst.00
else
  test "$1" = upload
  shift
  for file; do
    test -f "$file"
    # Never upload to a release that has been made public mid-build.
    test "$(gh api "$r" --jq .draft)" = true
    name="$(basename "$file")"
    [[ "$name" =~ ^[a-zA-Z0-9._-]+$ ]]
    exists="$(gh api "$r/assets" --jq ".[]|select(.name==\"$name\")|.id")"
    test -z "$exists"
    gh api --method POST -H 'Content-Type: application/octet-stream' --input "$file" "https://uploads.github.com/repos/$repo/releases/$id/assets?name=$name" --jq '{name,size}'
  done
fi

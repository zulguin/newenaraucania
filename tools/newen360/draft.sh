set -euo pipefail
repo="$GITHUB_REPOSITORY"
test "$repo" = zulguin/newenaraucania
id="${DRAFT_ID:?}"
[[ "$id" =~ ^[0-9]+$ ]]
r="/repos/$repo/releases/$id"
for file; do
  test "$(gh api "$r" --jq .draft)" = true
  name="$(basename "$file")"
  [[ "$name" =~ ^[a-zA-Z0-9._-]+$ ]]
  exists="$(gh api "$r/assets" | jq -r --arg name "$name" '.[]|select(.name==$name)|.id')"
  if [ -n "$exists" ]; then
    test "$(gh api "$r/assets/$exists" --jq .size)" = "$(wc -c < "$file" | tr -d '[:space:]')"
  else
    gh api --method POST -H 'Content-Type: application/octet-stream' --input "$file" "https://uploads.github.com/repos/$repo/releases/$id/assets?name=$name" --jq '{name,size}'
  fi
done

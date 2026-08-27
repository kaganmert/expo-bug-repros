#!/usr/bin/env bash
# Stamp a new bug repro from template/.
#
#   ./new-repro.sh <kebab-case-slug>
#   ./new-repro.sh expo-image-android-cache-miss
#
# Copies template/, renames the app identifiers, and installs dependencies.
set -euo pipefail

slug="${1:-}"
if [[ -z "$slug" || ! "$slug" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "usage: ./new-repro.sh <kebab-case-slug>" >&2
  exit 1
fi

repo_root="$(cd "$(dirname "$0")" && pwd)"
target="$repo_root/$slug"
if [[ -e "$target" ]]; then
  echo "error: $target already exists" >&2
  exit 1
fi

cp -R "$repo_root/template" "$target"

# Android package names cannot contain dashes.
package_suffix="${slug//-/}"
for file in app.json package.json App.js; do
  sed -i '' \
    -e "s/expo-bug-repro-template/$slug/g" \
    -e "s/com\.example\.expobugreprotemplate/com.example.$package_suffix/g" \
    "$target/$file"
done

(cd "$target" && npm install)

cat <<DONE

Created $slug/
Next steps:
  1. Write the repro in $slug/App.js (add packages with 'npx expo install').
  2. Fill in $slug/README.md — it is the bug report.
  3. Add the repro to the table in README.md at the repo root.
  4. Verify: cd $slug && npx expo prebuild -p android && npx expo run:android
     (use --variant release for minified-release-only bugs)
DONE

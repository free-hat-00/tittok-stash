#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
version="$(awk '$1 == "version:" {print $2; exit}' "$repo_root/tittok/tittok.yml")"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
output_dir="${1:-$repo_root/dist}"
mkdir -p -- "$output_dir"
output_dir="$(cd -- "$output_dir" && pwd)"
archive="$output_dir/tittok-$version-beta.zip"
if [[ -e "$archive" ]]; then
  printf 'Archive already exists: %s\n' "$archive" >&2
  exit 1
fi

cd -- "$repo_root"
zip -q "$archive" README.md tittok/tittok.yml tittok/launcher.js \
  tittok/app/{index.html,player.css,player.js,peach.png,tittok-glyph.svg}
unzip -tq "$archive"
printf '%s\n' "$archive"

#!/usr/bin/env bash
set -euo pipefail

state_dir="${1:?usage: snapshot.sh <state-dir> <label>}"
label="${2:?usage: snapshot.sh <state-dir> <label>}"
[[ "$label" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo "invalid snapshot label" >&2; exit 1; }
mkdir -p "$state_dir"

index_path="$(git rev-parse --git-path index)"
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
export GIT_INDEX_FILE="$temp/index"
if [ -f "$index_path" ]; then
  cp "$index_path" "$GIT_INDEX_FILE"
fi

git add -A
tree="$(git write-tree)"

if [ "$label" != "-" ]; then
  echo "$label $tree $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> "$state_dir/snapshots.txt"
fi
echo "$tree"

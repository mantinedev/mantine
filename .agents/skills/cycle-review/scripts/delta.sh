#!/usr/bin/env bash
set -euo pipefail

state_dir="${1:?usage: delta.sh <state-dir> <from-label> [pathspec...]}"
from="${2:?usage: delta.sh <state-dir> <from-label> [pathspec...]}"
shift 2
[[ "$from" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo "invalid snapshot label" >&2; exit 1; }

from_tree="$(awk -v l="$from" '$1 == l { print $2 }' "$state_dir/snapshots.txt" | tail -1)"
[ -n "$from_tree" ] || { echo "no snapshot labelled '$from' in $state_dir/snapshots.txt" >&2; exit 1; }

now_tree="$("$(dirname "$0")/snapshot.sh" "$state_dir" -)"
patch="$state_dir/delta-$from.patch"
git diff "$from_tree" "$now_tree" -- "$@" > "$patch"
git diff --stat "$from_tree" "$now_tree" -- "$@"
echo "patch: $patch"

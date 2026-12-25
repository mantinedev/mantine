#!/usr/bin/env bash
set -euo pipefail

dir="${1:?usage: write-prompt.sh <state-dir> <name> < prompt.txt}"
name="${2:?usage: write-prompt.sh <state-dir> <name> < prompt.txt}"
[[ "$name" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo "invalid prompt name" >&2; exit 1; }
mkdir -p "$dir"
dir="$(cd "$dir" && pwd -P)"
out="$dir/$name.md"
tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT
cat > "$tmp"

python3 - "$dir" "$out" "$tmp" <<'PY'
import sys, io
state_dir, out, src = sys.argv[1], sys.argv[2], sys.argv[3]
text = io.open(src, encoding="utf-8").read()
io.open(out, "w", encoding="utf-8").write(text.replace("STATEDIR", state_dir))
print(f"{out}: {text.count(chr(10))} lines, {text.count('STATEDIR')} placeholders")
PY

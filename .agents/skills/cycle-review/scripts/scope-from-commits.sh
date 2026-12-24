#!/usr/bin/env bash
set -euo pipefail

state_dir="${1:?usage: scope-from-commits.sh <state-dir> <sha>...}"
shift
[ $# -gt 0 ] || { echo "no commits given" >&2; exit 1; }
mkdir -p "$state_dir"
port="${PORT:-2358}"

for c in "$@"; do
  sha="$(git rev-parse --verify --end-of-options "$c^{commit}")"
  git show --diff-merges=first-parent --no-renames --name-only --format= "$sha"
done | sort -u > "$state_dir/scope-files.txt"

grep -E '^packages/@mantine/[^/]+/src/' "$state_dir/scope-files.txt" \
  | grep -vE '\.(story|test)\.tsx?$' > "$state_dir/scope-source.txt" || true

if ! curl -sf "http://127.0.0.1:$port/index.json" > "$state_dir/.index.json"; then
  rm -f "$state_dir/.index.json" "$state_dir/scope-stories.txt"
  echo "Storybook not reachable on :$port — scope-stories.txt not written" >&2
fi

python3 - "$state_dir" <<'PY'
import json, sys
from pathlib import Path

directory = Path(sys.argv[1])
components = set()
for file in (directory / "scope-files.txt").read_text().splitlines():
    parts = Path(file).parts
    if len(parts) < 5 or parts[:2] != ("packages", "@mantine") or parts[3] != "src":
        continue
    src = Path(*parts[:4])
    if parts[4] == "components" and len(parts) > 5:
        components.add(parts[5])
    elif parts[4].startswith("use-"):
        components.add(parts[4])
    elif len(parts) > 5 and (src / parts[4] / f"{parts[4]}.tsx").is_file():
        components.add(parts[4])
    else:
        components.update(p.name.split(".")[0] for p in src.glob("*.story.tsx"))

(directory / "scope-components.txt").write_text("".join(f"{c}\n" for c in sorted(components)))
index = directory / ".index.json"
if index.exists():
    entries = json.loads(index.read_text())["entries"]
    prefixes = {c.lower().replace("-", "") for c in components}
    ids = sorted(key for key, entry in entries.items() if entry.get("type") == "story"
                 and key.split("--")[0].removeprefix("hooks-").replace("-", "") in prefixes)
    (directory / "scope-stories.txt").write_text("".join(f"{key}\n" for key in ids))
    index.unlink()
PY

wc -l "$state_dir"/scope-*.txt
test -f "$state_dir/scope-stories.txt"

#!/usr/bin/env bash
set -euo pipefail

prefix="${1:?usage: stories.sh <id-prefix> [--port N] [--demos] [--chunks N --out DIR]}"
shift
port="${PORT:-2358}" demos=0 chunks=0 out=""
while [ $# -gt 0 ]; do
  case "$1" in
    --port) port="$2"; shift 2 ;;
    --demos) demos=1; shift ;;
    --chunks) chunks="$2"; shift 2 ;;
    --out) out="$2"; shift 2 ;;
    *) echo "unknown option $1" >&2; exit 1 ;;
  esac
done
if [[ ! "$chunks" =~ ^[0-9]+$ || ( "$chunks" != 0 && -z "$out" ) ]]; then
  echo "use --chunks <count> with --out <directory>" >&2
  exit 1
fi

curl -sf "http://127.0.0.1:$port/index.json" | python3 -c '
import json, os, sys
prefix, demos, chunks, out = sys.argv[1], sys.argv[2] == "1", int(sys.argv[3]), sys.argv[4]
entries = json.load(sys.stdin)["entries"]
prefix = prefix.lower().rstrip("-")
ids = [k for k, v in entries.items() if v.get("type") == "story" and k.lower().startswith(prefix + "--")]
if demos:
    ids = [i for i in ids if "--demo-" in i]
if chunks:
    os.makedirs(out, exist_ok=True)
    size = -(-len(ids) // chunks)
    for n in range(chunks):
        part = ids[n * size:(n + 1) * size]
        if part:
            with open(os.path.join(out, f"chunk-{n + 1}.txt"), "w") as f:
                f.write("\n".join(part) + "\n")
            print(f"{out}/chunk-{n + 1}.txt: {len(part)}")
else:
    print("\n".join(ids))
' "$prefix" "$demos" "$chunks" "$out" || { echo "Storybook not reachable on 127.0.0.1:$port" >&2; exit 1; }

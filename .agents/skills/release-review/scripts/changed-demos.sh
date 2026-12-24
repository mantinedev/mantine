#!/usr/bin/env bash
set -euo pipefail

BASE="master" PORT="${PORT:-2358}" OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --port) PORT="$2"; shift 2 ;;
    --out) OUT="$2"; shift 2 ;;
    -*) echo "unknown option $1" >&2; exit 2 ;;
    *) BASE="$1"; shift ;;
  esac
done

ROOT="$(git rev-parse --show-toplevel)"
MB="$(git merge-base "$BASE" HEAD)"
DEMOS="packages/@docs/demos/src/demos"

status=$(git status --porcelain --untracked-files=all -- packages/@docs/demos/src apps/mantine.dev/src/pages)
if [[ -n "$status" ]]; then
  echo "Uncommitted demos or docs: run from a clean worktree at the reviewed SHA." >&2
  exit 1
fi

git diff --name-status --no-renames "$MB" HEAD -- "$DEMOS" | python3 -c '
import glob, json, os, re, sys
from functools import lru_cache
root, demos_dir, port, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
try:
    import urllib.request
    with urllib.request.urlopen("http://127.0.0.1:%s/index.json" % port, timeout=10) as r:
        index = json.load(r)["entries"]
except Exception:
    index = None

@lru_cache(None)
def demo_exports(folder):
    entry = os.path.join(root, folder, "index.ts")
    result = {}
    if os.path.isfile(entry):
        for names, module in re.findall(r"export\s*\{([^}]+)\}\s*from\s*[\x27\"]\./([^\x27\"]+)", open(entry).read()):
            for name in names.split(","):
                if name.strip():
                    result.setdefault(module, set()).add(name.split()[-1])
    return result

folders, notes = {}, []
for line in sys.stdin.read().splitlines():
    status, path = line.split("\t", 1)
    folder, base = os.path.dirname(path), os.path.basename(path)
    m = re.search(r"\.demo\.([A-Za-z0-9_]+)\.tsx$", base)
    if status == "D" and (m or not os.path.isdir(os.path.join(root, folder))):
        notes.append("%s: removed; check remaining references" % path)
        continue
    f = folders.setdefault(folder, {"status": {}, "all": False})
    if m:
        module = os.path.splitext(base)[0]
        for name in demo_exports(folder).get(module, [m.group(1)]):
            prev = f["status"].get(name)
            f["status"][name] = "A" if "A" in (prev, status[0]) else status[0]
    else:
        f["all"] = True

def story_file(folder):
    hits = glob.glob(os.path.join(root, folder, "*.demos.story.tsx")) or glob.glob(os.path.join(root, folder, "*.story.tsx"))
    return os.path.relpath(hits[0], root) if hits else None

def exports(story_path):
    src = open(os.path.join(root, story_path)).read()
    title = re.search(r"title:\s*[\x27\"]([^\x27\"]+)", src)
    return (title.group(1) if title else None), re.findall(r"export const Demo_([A-Za-z0-9_]+)", src)

def sanitize(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9-]", "-", s.lower())).strip("-")

def start_case(s):
    return re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", s).replace("_", " ")

def ids_from_index(story_path, wanted):
    found = {}
    for sid, e in index.items():
        if e.get("type") != "story" or e.get("importPath", "").removeprefix("./") != story_path:
            continue
        n = (e.get("exportName") or "").removeprefix("Demo_")
        if n in wanted:
            found[n] = sid
    return found

pages = {}
for mdx in glob.glob(os.path.join(root, "apps/mantine.dev/src/pages/**/*.mdx"), recursive=True):
    for ns, name in re.findall(r"\b([A-Z][A-Za-z0-9]*)Demos\.([A-Za-z0-9_]+)", open(mdx).read()):
        pages.setdefault((ns, name), set()).add(os.path.relpath(mdx, root))

namespaces = {}
entry = os.path.join(root, "packages/@docs/demos/src/index.ts")
if os.path.isfile(entry):
    for name, folder in re.findall(r"export \* as (\w+)Demos from [\x27\"]\./demos/([^\x27\"]+)", open(entry).read()):
        namespaces[os.path.join(demos_dir, folder)] = name

all_ids, computed = [], False
for folder in sorted(folders):
    info = folders[folder]
    sf = story_file(folder)
    if not sf:
        if info["status"]:
            notes.append("%s: demo files changed but no demos.story.tsx — demos not registered in Storybook" % folder)
        else:
            notes.append("%s: shared file changed (no story file here) — check which demos import it" % folder)
        continue
    title, names = exports(sf)
    wanted = set(names) if info["all"] else {n for n in info["status"] if n in names}
    for n in sorted(n for n in info["status"] if n not in names):
        notes.append("%s/%s: demo file changed but no Demo_%s export in %s" % (folder, n, n, os.path.basename(sf)))
    if not wanted:
        continue
    found = ids_from_index(sf, wanted) if index is not None else {}
    print("\n%s  (%s)" % (folder.replace(demos_dir + "/", ""), title or "no title"))
    for n in sorted(wanted):
        sid = found.get(n)
        tag = " "
        if not sid:
            sid = "%s--%s" % (sanitize(title or ""), sanitize(start_case("Demo_" + n)))
            computed, tag = True, "?"
        status = info["status"].get(n, "M*")
        pg = sorted(pages.get((namespaces.get(folder, os.path.basename(folder)), n), ()))
        print("  %s %-3s %-48s %s" % (tag, status, sid, ", ".join(pg) if pg else "(not embedded in any docs page)"))
        all_ids.append(sid)

print("\n%d demo stories to validate (A = new, M = changed, M* = shared file in folder changed)" % len(all_ids))
for n in notes:
    print("!! " + n)
if index is None:
    print("!! Storybook not reachable on port %s — ids marked ? are computed from export names and may differ; start Storybook and rerun to confirm" % port)
elif computed:
    print("!! ids marked ? were not found in Storybook index.json — the story may not be registered, check the demos.story.tsx")
if out:
    with open(out, "w") as fh:
        fh.writelines(sid + "\n" for sid in all_ids)
    print("ids written to %s" % out)
' "$ROOT" "$DEMOS" "$PORT" "$OUT"

#!/usr/bin/env bash
set -euo pipefail

raw="${1:-}"
if [ -z "$raw" ]; then
  echo "usage: resolve-component.sh <ComponentName|kebab-name>" >&2
  exit 1
fi

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

norm() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | tr -d '-'; }
to_kebab() { printf '%s' "$1" | sed -E 's/([a-z0-9])([A-Z])/\1-\2/g' | tr '[:upper:]' '[:lower:]'; }

key="$(norm "$raw")"

src=""
while IFS= read -r file; do
  dir="${file%/*}"
  name="$(basename "$file" .tsx)"
  if [[ "$dir" == */src || "${dir##*/}" == "$name" ]]; then
    src="$dir"
    break
  fi
done < <(find packages/@mantine/*/src -maxdepth 4 -type f -iname "$key.tsx" | sort)

if [ -z "$src" ]; then
  echo "ERROR: could not resolve a component named '$raw'." >&2
  echo "Searched packages/@mantine/*/src for <Name>.tsx." >&2
  exit 2
fi

kebab="$(to_kebab "$name")"
pkg="$(printf '%s' "$src" | sed -E 's#packages/@mantine/([^/]+)/.*#\1#')"

echo "COMPONENT: $name"
echo "PACKAGE:   @mantine/$pkg"
echo "SOURCE:    $src"
echo "ENTRY:     $src/$name.tsx"

subs=""
while IFS= read -r sub; do
  sbase="$(basename "$sub")"
  [ -f "$sub/$sbase.tsx" ] && subs="$subs $sbase"
done < <(find "$src" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | sort)
echo "SUBCOMPONENTS:${subs:- (none)}"

[ -f "$src/$name.story.tsx" ] && echo "STORIES:   $src/$name.story.tsx" || echo "STORIES:   (none)"
[ -f "$src/$name.test.tsx" ]  && echo "TESTS:     $src/$name.test.tsx"  || echo "TESTS:     (none)"
[ -f "$src/$name.module.css" ] && echo "CSS:       $src/$name.module.css" || echo "CSS:       (none)"

mdx="$(find apps/mantine.dev/src/pages -name "$kebab.mdx" -print -quit)"
echo "DOCS:      ${mdx:-(none — try a different slug under apps/mantine.dev/src/pages)}"

demos="$(find packages/@docs/demos/src/demos -maxdepth 3 -type d -name "$name" -print -quit)"
echo "DEMOS:     ${demos:-(none)}"

echo "EXTERNAL IMPORTS (shipped source only, excludes stories/tests):"
grep -rhoE "from '[^.][^']*'" \
  --include='*.tsx' --include='*.ts' \
  --exclude='*.story.tsx' --exclude='*.test.tsx' --exclude='*.demo.tsx' "$src" 2>/dev/null \
  | grep -vE "@mantine|^from 'react'|from 'react-dom'|react/jsx" \
  | sed -E "s/from '//; s/'//" | sort -u | sed 's/^/  - /' || true

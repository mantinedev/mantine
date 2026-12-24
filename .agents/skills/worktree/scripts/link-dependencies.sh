#!/usr/bin/env bash
set -euo pipefail

MAIN="${1:?main checkout required}"
WT_DIR="${2:?worktree required}"
MAIN_NM="$MAIN/node_modules"
WT_NM="$WT_DIR/node_modules"

link_entry() {
  local src="$1" dst="$2"
  if [ -L "$src" ]; then
    ln -s "$(readlink "$src")" "$dst"
  else
    ln -s "$src" "$dst"
  fi
}

mkdir "$WT_NM"
mkdir "$WT_NM/.cache" "$WT_NM/.vite"
while IFS= read -r entry; do
  name=$(basename "$entry")
  case "$name" in
    .cache|.vite) continue ;;
  esac

  if [ ! -L "$entry" ] && [ -d "$entry" ] && [[ "$name" == @* || "$name" == .bin ]] &&
    [ -n "$(find "$entry" -mindepth 1 -maxdepth 1 -type l -print -quit)" ]; then
    mkdir "$WT_NM/$name"
    while IFS= read -r sub; do
      link_entry "$sub" "$WT_NM/$name/$(basename "$sub")"
    done < <(find "$entry" -mindepth 1 -maxdepth 1)
  else
    link_entry "$entry" "$WT_NM/$name"
  fi
done < <(find "$MAIN_NM" -mindepth 1 -maxdepth 1)

DOCGEN="apps/mantine.dev/src/.docgen"
if [ -d "$MAIN/$DOCGEN" ]; then
  mkdir -p "$WT_DIR/$(dirname "$DOCGEN")"
  cp -R "$MAIN/$DOCGEN" "$WT_DIR/$DOCGEN"
fi

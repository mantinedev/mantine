#!/usr/bin/env bash
set -euo pipefail

node node_modules/playwright/cli.js install firefox webkit
if [[ ! -x /usr/bin/safaridriver ]]; then
  echo "Safari unavailable. Record the missing coverage separately from WebKit."
fi

# Check changed demos

Use [verify](../../verify/SKILL.md#browser-checks) to start Storybook. Use its actual port and a temporary directory outside the checkout. For follow-ups, compare against the previous reviewed SHA if it is an ancestor. Include demos affected by component or shared code changes even if their own files did not change.

```bash
port=2358
state=$(mktemp -d)
"$scripts/changed-demos.sh" "$base" --port "$port" --out "$state/ids.txt"
```

Check `!!` warnings. `A` means added, `M` changed and `M*` a shared file or registration changed. Confirm estimated `?` IDs against Storybook's `index.json` before testing. Check missing exports, removed demos and their callers. Add affected IDs to the list. If there are no affected stories, record why and skip the sweeps.

## Chrome

Follow [verify](../../verify/SKILL.md#browser-checks) for headless Chrome. Use an isolated tab, 1200×1000 at DPR 1. Work through all IDs in batches of about 20. Open `http://127.0.0.1:<port>/iframe.html?id=<id>&viewMode=story`.

1. Read the demo and the page that embeds it. Check the displayed code, screenshot, clipping, alignment, overlap, styles and console. Try both schemes if the demo provides a toggle.
2. Exercise every demo control and verify the resulting value, selection or position. Click labels for hidden inputs. Check `document.elementFromPoint` at the center of obstructed controls.
3. Tab in, use arrows, Enter, Space and Escape, then click outside. Record the resulting focus and console output. Exclude Storybook and demo wrapper controls from the verdict.

## Firefox and WebKit

Use the checkout's Playwright. Run each sweep separately. Inspect failures before continuing.

```bash
"$scripts/browser-setup.sh"
node "$scripts/browser-sweep.mjs" --browser firefox --port "$port" --ids "$state/ids.txt" --out "$state/browser"
node "$scripts/browser-sweep.mjs" --browser webkit --port "$port" --ids "$state/ids.txt" --out "$state/browser"
```

For a Chromium baseline, run `node node_modules/playwright/cli.js install chromium` and repeat the sweep with `--browser chromium`.

Replay Chrome findings and engine-sensitive interactions with Playwright MCP or a targeted script. Cover overlays, drag, native inputs, clipboard and sticky positioning. Use a private `CFFIXED_USER_HOME` if Firefox cannot open its profile on macOS.

## Safari

Put WebKit-only failures and demos involving keyboard navigation, focus traps, scroll locks, overlays or form controls in `safari-ids.txt`. Confirm desktop availability before opening Safari. Run one real Safari session at a time on macOS. If automation needs enabling, ask the user to run `safaridriver --enable` in Terminal. Never quit their Safari.

```bash
node "$scripts/safari-webdriver.mjs" --port "$port" --ids "$state/safari-ids.txt" --out "$state/browser"
```

For targeted checks import `withSafari` from the same script. It provides `goto`, `js`, `key`, `click` and `screenshot`. Classic WebDriver captures uncaught errors after load, not console logs. Report WebKit and Safari separately.

## Interpret the results

Each sweep writes `<engine>.md` and `<engine>/<id>.png`. Exit 1 means investigate the report. Retry transient loader errors in a fresh page. Record exact inputs and rerun affected demos after fixes.

Tab counts include wrapper controls. Radio groups can have one stop. Safari may skip buttons and links by default. Report a broken keyboard flow or escaped focus trap, not the shorter sequence alone. Confirm clipping, overflow, exceptions and failed interactions against the base. Ignore cosmetic engine differences.

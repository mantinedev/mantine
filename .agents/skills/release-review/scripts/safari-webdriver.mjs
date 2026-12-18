import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { readOptions, sweep } from './sweep.mjs';

const keys = {
  Tab: '\uE004',
  Shift: '\uE008',
  Enter: '\uE007',
  Escape: '\uE00C',
  Space: '\uE00D',
  ArrowLeft: '\uE012',
  ArrowUp: '\uE013',
  ArrowRight: '\uE014',
  ArrowDown: '\uE015',
};

export async function withSafari(fn, { width = 1200, height = 1000, driverPort = 4499 } = {}) {
  const executable = '/usr/bin/safaridriver';
  fs.accessSync(executable, fs.constants.X_OK);
  const driver = spawn(executable, ['-p', String(driverPort)], { stdio: 'inherit' });
  let session = '';
  async function request(method, path, body) {
    const response = await fetch(`http://127.0.0.1:${driverPort}${session}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(session ? 60_000 : 20_000),
    });
    const { value } = await response.json();
    if (!response.ok) {
      throw new Error(value?.message || value?.error || `Safari WebDriver: ${response.status}`);
    }
    return value;
  }
  try {
    await delay(1500);
    if (driver.exitCode !== null) {
      throw new Error('Could not start safaridriver. Check the port and automation permissions.');
    }
    const result = await request('POST', '/session', {
      capabilities: { alwaysMatch: { browserName: 'safari' } },
    });
    session = `/session/${result.sessionId}`;
    await request('POST', '/window/rect', { width, height });
    const js = (script, args = []) => request('POST', '/execute/sync', { script, args });
    return await fn({
      version: result.capabilities.browserVersion,
      goto: (url) => request('POST', '/url', { url }),
      js,
      key: async (key, { shift = false } = {}) => {
        const value = keys[key] || key;
        const actions = [
          { type: 'keyDown', value },
          { type: 'keyUp', value },
        ];
        if (shift) {
          actions.unshift({ type: 'keyDown', value: keys.Shift });
          actions.push({ type: 'keyUp', value: keys.Shift });
        }
        await request('POST', '/actions', { actions: [{ type: 'key', id: 'kb', actions }] });
        await delay(100);
      },
      click: async (css) => {
        const element = await request('POST', '/element', { using: 'css selector', value: css });
        const id = element['element-6066-11e4-a52e-4f735466cecf'];
        await request('POST', `/element/${id}/click`, {});
      },
      screenshot: async (file) =>
        fs.writeFileSync(file, Buffer.from(await request('GET', '/screenshot'), 'base64')),
      sleep: delay,
    });
  } finally {
    if (session) {
      await request('DELETE', '').catch(() => {});
    }
    driver.kill();
  }
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  fs.realpathSync(process.argv[1]) === import.meta.filename
) {
  const options = readOptions('safari');
  if (options.browser !== 'safari') {
    throw new Error('Use browser-sweep.mjs for other browsers');
  }
  await withSafari(async (safari) => {
    await sweep(options, safari.version, async (problems) => ({
      goto: async (url) => {
        await safari.goto(url);
        await safari.js(`
          window.__errors = [];
          window.addEventListener('error', e => window.__errors.push(String(e.message)));
          window.addEventListener('unhandledrejection', e => window.__errors.push(String(e.reason)));
        `);
      },
      evaluate: (fn) => safari.js(`return (${fn})()`),
      tab: () => safari.key('Tab'),
      screenshot: (file) => safari.screenshot(file),
      close: async () => {
        problems.push(...(await safari.js('return window.__errors || []')));
      },
    }));
  }, options);
}

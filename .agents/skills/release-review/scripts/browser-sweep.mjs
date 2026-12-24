import fs from 'node:fs';
import path from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { readOptions, sweep } from './sweep.mjs';

const options = readOptions('firefox');
const engine = { chromium, firefox, webkit }[options.browser];
if (!engine?.launch) {
  throw new Error('Expected --browser chromium|firefox|webkit');
}

const launch = { headless: !options.headed };
if (engine === firefox && process.platform === 'darwin') {
  const home = path.resolve(options.out, '.firefox-home');
  fs.mkdirSync(home, { recursive: true });
  launch.env = { ...process.env, CFFIXED_USER_HOME: home };
}

const ignore = options.ignore && new RegExp(options.ignore);
const browser = await engine.launch(launch);
try {
  await sweep(options, browser.version(), async (problems) => {
    const page = await browser.newPage({
      viewport: { width: options.width, height: options.height },
      deviceScaleFactor: 1,
    });
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type()) && !ignore?.test(message.text())) {
        problems.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on('pageerror', (error) => problems.push(`uncaught: ${error.message}`));
    return {
      goto: (url) => page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }),
      evaluate: (fn) => page.evaluate(fn),
      tab: async () => {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(60);
      },
      screenshot: (file) => page.screenshot({ path: file }),
      close: () => page.close(),
    };
  });
} finally {
  await browser.close();
}

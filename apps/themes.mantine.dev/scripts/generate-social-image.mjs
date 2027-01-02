import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.join(import.meta.dirname, '..');
const TEMPLATE = path.join(import.meta.dirname, 'social-image/social-image.html');
const OUTPUT = process.argv[2] ?? path.join(ROOT, 'public/social-image.png');

const browser = await chromium.launch();

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 640 },
    deviceScaleFactor: 2,
  });
  await page.goto(pathToFileURL(TEMPLATE).href, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  await page.screenshot({ path: OUTPUT });
  console.log(`Saved ${path.relative(process.cwd(), OUTPUT)}`);
} finally {
  await browser.close();
}

import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const BASE_URL = process.argv[2] ?? 'http://localhost:4821';
const ROOT = path.join(import.meta.dirname, '..');
const OUTPUT = path.join(ROOT, 'public/previews');
const VIEWPORT = { width: 1280, height: 720 };
const THUMBNAIL_SIZE = { width: 640, height: 360 };
const HOMEPAGE_OUTPUT = path.join(ROOT, '../mantine.dev/public/assets/theme-presets');
const HOMEPAGE_SIZE = { width: 1440, height: 810 };
const HOMEPAGE_EXCLUDED = new Set(['generic']);
const SCHEMES = ['light', 'dark'];

const source = await fs.readFile(path.join(ROOT, 'src/presets/presets.ts'), 'utf8');
const only = process.argv.slice(3);
const ids = [...source.matchAll(/id: '([^']+)'/g)]
  .map((match) => match[1])
  .filter((id) => only.length === 0 || only.includes(id));

await fs.mkdir(OUTPUT, { recursive: true });
await fs.mkdir(HOMEPAGE_OUTPUT, { recursive: true });
const browser = await chromium.launch();
const totals = { webp: 0, avif: 0 };

try {
  for (const id of ids) {
    for (const scheme of SCHEMES) {
      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: 2,
        colorScheme: scheme,
      });
      await context.addInitScript(
        ({ presetId, value }) => {
          localStorage.setItem('mantine-color-scheme-value', value);
          localStorage.setItem(`${presetId}-color-scheme`, value);
        },
        { presetId: id, value: scheme }
      );

      const page = await context.newPage();
      await page.goto(`${BASE_URL}/${id}/`, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);

      const png = await page.screenshot({ animations: 'disabled' });
      const thumbnail = sharp(png).resize(THUMBNAIL_SIZE);
      const [webp, avif] = await Promise.all([
        thumbnail.clone().webp({ quality: 72 }).toBuffer(),
        thumbnail.clone().avif({ quality: 50, effort: 4 }).toBuffer(),
      ]);

      totals.webp += webp.length;
      totals.avif += avif.length;
      await Promise.all([
        fs.writeFile(path.join(OUTPUT, `${id}-${scheme}.webp`), webp),
        fs.writeFile(path.join(OUTPUT, `${id}-${scheme}.avif`), avif),
      ]);

      if (!HOMEPAGE_EXCLUDED.has(id)) {
        const image = await sharp(png).resize(HOMEPAGE_SIZE).webp({ quality: 80 }).toBuffer();
        await fs.writeFile(path.join(HOMEPAGE_OUTPUT, `${id}-${scheme}.webp`), image);
      }

      console.log(
        `${id}-${scheme}: WebP ${(webp.length / 1024).toFixed(1)} KB, AVIF ${(avif.length / 1024).toFixed(1)} KB`
      );
      await context.close();
    }
  }
} finally {
  await browser.close();
}

console.log(
  `Thumbnails: WebP ${(totals.webp / 1024).toFixed(1)} KB, AVIF ${(totals.avif / 1024).toFixed(1)} KB`
);

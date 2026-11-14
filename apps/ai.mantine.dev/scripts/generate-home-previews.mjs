import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const BASE_URL = process.argv[2] ?? 'http://localhost:4819';
const ROOT = path.join(import.meta.dirname, '..');
const OUTPUT =
  process.env.PREVIEWS_OUTPUT ?? path.join(ROOT, '../mantine.dev/public/assets/ai-examples');
const SCHEMES = (process.env.PREVIEWS_SCHEMES ?? 'light,dark').split(',');
const VIEWPORT = { width: 1440, height: 900 };
const OUTPUT_SIZE = { width: 1440, height: 810 };
const EMBEDDED_SKILLS = new Set(['mantine-theming']);

const HOMEPAGE_EXAMPLES = [
  'mantine-calendar/training-activity',
  'mantine-data-grid/orders-table',
  'mantine-theming/magazine-article',
  'mantine-schedule/content-calendar',
  'mantine-schedule/shift-rota',
  'mantine-theming/ai-trip-planner',
  'mantine-theming/roastery-orders',
  'mantine-schedule/clinic-appointments',
  'mantine-data-grid/budget-report',
  'mantine-calendar/night-booking',
];

function toExampleId(folderName) {
  return folderName
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

async function getAllExamples() {
  const examplesDir = path.join(ROOT, 'src/examples');
  const skills = await fs.readdir(examplesDir, { withFileTypes: true });
  const routes = [];

  for (const skill of skills.filter((entry) => entry.isDirectory())) {
    const folders = await fs.readdir(path.join(examplesDir, skill.name), { withFileTypes: true });
    for (const folder of folders.filter((entry) => entry.isDirectory())) {
      routes.push(`${skill.name}/${toExampleId(folder.name)}`);
    }
  }

  return routes;
}

const routes = process.env.PREVIEWS_ALL ? await getAllExamples() : HOMEPAGE_EXAMPLES;
await fs.mkdir(OUTPUT, { recursive: true });
const browser = await chromium.launch();
let total = 0;

try {
  for (const route of routes) {
    const [skill, example] = route.split('/');
    const embedded = EMBEDDED_SKILLS.has(skill);

    for (const scheme of SCHEMES) {
      const context = await browser.newContext({
        viewport: embedded ? OUTPUT_SIZE : VIEWPORT,
        deviceScaleFactor: 2,
        colorScheme: scheme,
      });
      await context.addInitScript((value) => {
        localStorage.setItem('mantine-color-scheme-value', value);
      }, scheme);

      const page = await context.newPage();
      const url = embedded ? `${BASE_URL}/embed/${route}/` : `${BASE_URL}/skills/${route}/`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);

      let png;

      if (embedded) {
        png = await page.screenshot({ animations: 'disabled' });
      } else {
        const box = await page.evaluate(() => {
          const element = [...document.querySelectorAll('[class$="_inner"]')].find((node) =>
            node.querySelector('[class*="_wrapper"]')
          );
          const rect = element.getBoundingClientRect();
          return { x: rect.x, y: rect.y + window.scrollY, width: rect.width, height: rect.height };
        });
        const height = Math.min(
          box.height,
          Math.round((box.width * OUTPUT_SIZE.height) / OUTPUT_SIZE.width)
        );
        png = await page.screenshot({
          animations: 'disabled',
          fullPage: true,
          clip: { x: box.x, y: box.y, width: box.width, height },
        });
      }

      const image = await sharp(png)
        .resize({ ...OUTPUT_SIZE, fit: 'cover', position: 'top' })
        .webp({ quality: 80 })
        .toBuffer();
      total += image.length;
      await fs.writeFile(path.join(OUTPUT, `${skill}-${example}-${scheme}.webp`), image);
      console.log(`${route} ${scheme}: ${(image.length / 1024).toFixed(1)} KB`);
      await context.close();
    }
  }
} finally {
  await browser.close();
}

console.log(`Total: ${(total / 1024).toFixed(1)} KB`);

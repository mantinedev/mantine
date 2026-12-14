import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import { chromium } from 'playwright';
import postcss from 'postcss';
import postcssPresetMantine from 'postcss-preset-mantine';
import postcssSimpleVars from 'postcss-simple-vars';

const ROOT = path.join(import.meta.dirname, '..');
const SOURCE = path.join(import.meta.dirname, 'social-image');
const OUTPUT = process.argv[2] ?? path.join(ROOT, 'public/social-image.png');
const NOW = new Date('2026-11-10T10:40:00');
const CHARTS_SETTLE_MS = 1500;

const BREAKPOINTS = { xs: '36em', sm: '48em', md: '62em', lg: '75em', xl: '88em' };
const CSS_VARIABLES = {
  ...BREAKPOINTS,
  ...Object.fromEntries(
    Object.entries(BREAKPOINTS).map(([key, value]) => [`mantine-breakpoint-${key}`, value])
  ),
};

const cssModulesPlugin = {
  name: 'css-modules',
  setup(build) {
    build.onLoad({ filter: /\.module\.css$/ }, async (args) => {
      const source = await fs.readFile(args.path, 'utf8');
      const result = await postcss([
        postcssPresetMantine({ autoRem: true }),
        postcssSimpleVars({ variables: CSS_VARIABLES }),
      ]).process(source, { from: args.path });
      return { contents: result.css, loader: 'local-css' };
    });
  },
};

async function bundle(outdir) {
  await esbuild.build({
    entryPoints: [path.join(SOURCE, 'tile.tsx'), path.join(SOURCE, 'wall.tsx')],
    outdir,
    bundle: true,
    format: 'iife',
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [cssModulesPlugin],
    logLevel: 'error',
  });

  await Promise.all(
    ['tile.html', 'wall.html'].map((file) =>
      fs.copyFile(path.join(SOURCE, file), path.join(outdir, file))
    )
  );
}

async function capture(browser, { url, viewport, settle = 0, shoot }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error));

  try {
    await page.clock.setFixedTime(NOW);
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
    await page.waitForTimeout(settle);
    await shoot(page);

    if (errors.length > 0) {
      throw errors[0];
    }
  } finally {
    await page.close();
  }
}

const layout = JSON.parse(await fs.readFile(path.join(SOURCE, 'layout.json'), 'utf8'));
const tileKeys = [...new Set(layout.columns.flatMap((column) => column.tiles))];
const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mantine-social-image-'));

try {
  await bundle(workDir);
  await fs.mkdir(path.join(workDir, 'tiles'));

  const browser = await chromium.launch();

  try {
    for (const key of tileKeys) {
      await capture(browser, {
        url: `${pathToFileURL(path.join(workDir, 'tile.html')).href}?tile=${key}`,
        viewport: { width: 1280, height: Math.max(layout.tiles[key].height, 800) },
        settle: CHARTS_SETTLE_MS,
        shoot: (page) =>
          page.locator('.tile').screenshot({
            path: path.join(workDir, 'tiles', `${key}.png`),
            animations: 'disabled',
          }),
      });
    }

    await capture(browser, {
      url: pathToFileURL(path.join(workDir, 'wall.html')).href,
      viewport: { width: 1280, height: 640 },
      shoot: (page) => page.screenshot({ path: OUTPUT }),
    });
  } finally {
    await browser.close();
  }

  console.log(`Saved ${path.relative(process.cwd(), OUTPUT)}`);
} finally {
  await fs.rm(workDir, { recursive: true, force: true });
}

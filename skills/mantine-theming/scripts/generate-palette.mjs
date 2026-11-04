#!/usr/bin/env node

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const usage = `Usage:
  node generate-palette.mjs --light <color> [--dark <color>] [--name <name>] [--format <format>]
  node generate-palette.mjs --url <themes.mantine.dev link> [--format <format>]

Formats: oklch (default, same as themes.mantine.dev), hex, rgb, hsl.
--url accepts a colors generator link (/colors-generator/?color=...) or a theme editor or
preset link with custom colors (?colors=...). Run from the target project with
@mantine/colors-generator 10.x installed. Prints JSON, does not edit files.`;

const FORMATS = ['oklch', 'hex', 'rgb', 'hsl'];
const FLAGS = new Set(['--light', '--dark', '--name', '--format', '--url']);
const DEFAULT_OPTIONS = {
  shade: null,
  lightest: 97,
  darkest: 40,
  lightChroma: 10,
  darkChroma: 55,
  hueShift: 0,
};
const OPTION_RANGES = {
  lightest: [85, 99],
  darkest: [10, 60],
  lightChroma: [0, 100],
  darkChroma: [0, 150],
  hueShift: [-60, 60],
};
const HEX_INPUT = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

class UsageError extends Error {}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function parseArgs(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (!FLAGS.has(flag) || !value || value.startsWith('--') || flag in options) {
      throw new UsageError('Invalid arguments.');
    }
    options[flag] = value;
  }
  return options;
}

function toNumber(value) {
  return value === null || value === undefined || value.trim() === '' ? NaN : Number(value);
}

function normalizeOptions(raw) {
  const shade = toNumber(raw.shade);
  const result = { shade: Number.isFinite(shade) ? clamp(Math.round(shade), 0, 9) : null };
  Object.entries(OPTION_RANGES).forEach(([key, [min, max]]) => {
    const value = toNumber(raw[key]);
    result[key] = clamp(
      Math.round(Number.isFinite(value) ? value : DEFAULT_OPTIONS[key]),
      min,
      max
    );
  });
  return result;
}

function toGeneratorOptions(options) {
  return {
    baseShade: options.shade ?? 'auto',
    lightest: options.lightest / 100,
    darkest: options.darkest / 100,
    lightestChroma: options.lightChroma / 100,
    darkestChroma: options.darkChroma / 100,
    hueShift: options.hueShift,
  };
}

function parseEditorOptions(value) {
  if (value === undefined) {
    return normalizeOptions({});
  }
  if (!/^(a|\d)(\.-?\d+){5}$/.test(value)) {
    throw new UsageError(`Invalid color options "${value}" in the colors parameter.`);
  }
  const [shade, lightest, darkest, lightChroma, darkChroma, hueShift] = value.split('.');
  return normalizeOptions({
    shade: shade === 'a' ? null : shade,
    lightest,
    darkest,
    lightChroma,
    darkChroma,
    hueShift,
  });
}

function fromGeneratorUrl(params) {
  const read = (key) => params.get(key);
  const color = read('color') ?? '#5474b4';
  const seed = HEX_INPUT.test(color.trim()) ? `#${color.trim().replace('#', '')}` : color.trim();
  const light = normalizeOptions({
    shade: read('shade'),
    lightest: read('lightest'),
    darkest: read('darkest'),
    lightChroma: read('light-chroma'),
    darkChroma: read('dark-chroma'),
    hueShift: read('hue-shift'),
  });
  const darkColor = read('dark-color');
  const dark =
    read('dark') === 'true'
      ? {
          seed: darkColor
            ? HEX_INPUT.test(darkColor.trim())
              ? `#${darkColor.trim().replace('#', '')}`
              : darkColor.trim()
            : seed,
          options: normalizeOptions({
            shade: read('dark-shade'),
            lightest: read('dark-lightest'),
            darkest: read('dark-darkest'),
            lightChroma: read('dark-light-chroma'),
            darkChroma: read('dark-dark-chroma'),
            hueShift: read('dark-hue-shift'),
          }),
        }
      : null;

  return {
    format: read('format'),
    palettes: [{ name: read('name') ?? 'brand', light: { seed, options: light }, dark }],
  };
}

function fromEditorUrl(params) {
  const colors = params.get('colors');
  if (!colors) {
    throw new UsageError(
      'This link has no custom colors (no "colors" parameter). Preset palettes come from the exported theme.ts.'
    );
  }

  const palettes = colors.split(',').map((entry) => {
    const [name, value, lightOptions, darkOptions, darkValue] = entry.split(':');
    if (!name || !value) {
      throw new UsageError(`Invalid entry "${entry}" in the colors parameter.`);
    }
    return {
      name,
      light: { seed: value, options: parseEditorOptions(lightOptions) },
      dark:
        darkOptions === undefined
          ? null
          : { seed: darkValue || value, options: parseEditorOptions(darkOptions) },
    };
  });

  const primaryShade = (key) => {
    const value = toNumber(params.get(key));
    return Number.isFinite(value) ? clamp(Math.round(value), 0, 9) : null;
  };

  return {
    primaryColor: params.get('primary'),
    shadeLight: primaryShade('shade-light'),
    shadeDark: primaryShade('shade-dark'),
    palettes,
  };
}

function loadGenerator() {
  const requireFromProject = createRequire(path.join(process.cwd(), 'package.json'));
  let entry;
  try {
    entry = requireFromProject.resolve('@mantine/colors-generator');
  } catch {
    throw new Error(
      '@mantine/colors-generator is not installed in this project. Install version 10.x (the same major as @mantine/core) and run the script from the project directory.'
    );
  }

  const generator = requireFromProject('@mantine/colors-generator');
  if (typeof generator.generateColorFormats !== 'function') {
    const packageJson = path.join(path.dirname(entry), '..', 'package.json');
    const version = fs.existsSync(packageJson)
      ? JSON.parse(fs.readFileSync(packageJson, 'utf8')).version
      : 'unknown';
    throw new Error(
      `@mantine/colors-generator ${version} is installed, this script needs 10.x. Versions before 10 use a different algorithm and do not match themes.mantine.dev.`
    );
  }
  return generator.generateColorFormats;
}

function run(args) {
  if (args.includes('--help')) {
    console.log(usage);
    return;
  }

  const options = parseArgs(args);
  if (options['--url'] && (options['--light'] || options['--dark'] || options['--name'])) {
    throw new UsageError('Use either --url or --light/--dark/--name.');
  }
  if (!options['--url'] && !options['--light']) {
    throw new UsageError('Provide --light or --url.');
  }

  let source;
  if (options['--url']) {
    let url;
    try {
      url = new URL(options['--url']);
    } catch {
      throw new UsageError('--url is not a valid URL.');
    }
    source = url.pathname.replace(/\/+$/, '').endsWith('/colors-generator')
      ? fromGeneratorUrl(url.searchParams)
      : fromEditorUrl(url.searchParams);
  } else {
    const defaults = normalizeOptions({});
    source = {
      palettes: [
        {
          name: options['--name'] ?? 'brand',
          light: { seed: options['--light'], options: defaults },
          dark: options['--dark'] ? { seed: options['--dark'], options: defaults } : null,
        },
      ],
    };
  }

  const format = options['--format'] ?? source.format ?? 'oklch';
  if (!FORMATS.includes(format)) {
    throw new UsageError(`Unsupported format "${format}".`);
  }

  const generateColorFormats = loadGenerator();
  const build = ({ seed, options: colorOptions }) => {
    try {
      const result = generateColorFormats(seed, toGeneratorOptions(colorOptions));
      return { baseShade: result.baseColorIndex, colors: result.formats[format] };
    } catch {
      throw new Error(`Could not generate a palette from "${seed}".`);
    }
  };

  const palettes = source.palettes.map((palette) => ({
    name: palette.name,
    light: build(palette.light),
    ...(palette.dark && { dark: build(palette.dark) }),
  }));

  const primary = palettes.find((palette) => palette.name === source.primaryColor);
  const result = {
    ...(source.primaryColor && { primaryColor: source.primaryColor }),
    ...(primary && {
      primaryShade: {
        light: source.shadeLight ?? primary.light.baseShade,
        dark: source.shadeDark ?? (primary.dark ?? primary.light).baseShade,
      },
    }),
    palettes,
  };

  console.log(JSON.stringify(result, null, 2));
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof UsageError ? `${error.message}\n\n${usage}` : error.message);
  process.exitCode = 1;
}

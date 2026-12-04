#!/usr/bin/env node

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const usage = `Usage:
  node generate-palette.mjs --light <color> [--dark <color>] [--name <name>] [--format <format>]
  node generate-palette.mjs --url <themes.mantine.dev link> [--format <format>]

Formats: oklch (default, same as themes.mantine.dev), hex, rgb, hsl. The format applies to
generated palettes; gray and dark ramps are printed as the site exports them.
--url accepts a colors generator link (/colors-generator/?color=...) or a theme editor or
preset link with custom colors (colors=...) or gray and dark ramps (gray=..., dark=...).
Run from the target project; palettes need @mantine/colors-generator 10.x installed.
Prints JSON, does not edit files.`;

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
const OPAQUE_HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const ANY_HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const OKLCH = /^oklch\(\s*(?:0|1|0?\.\d+|1\.0+)\s+(?:0|0?\.\d+)\s+\d{1,3}(?:\.\d+)?\s*\)$/i;
const OPTIONS_PATTERN = /^(a|\d)(\.-?\d+){5}$/;
const COLOR_NAME = /^[a-z][a-z0-9-]{0,31}$/;
const MANTINE_COLORS = new Set([
  'dark',
  'gray',
  'red',
  'pink',
  'grape',
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
]);

const DEFAULT_GRAY = [
  'oklch(0.980 0.0008 260.0)',
  'oklch(0.960 0.0016 260.0)',
  'oklch(0.930 0.0031 260.0)',
  'oklch(0.890 0.0048 260.0)',
  'oklch(0.840 0.0068 260.0)',
  'oklch(0.740 0.0081 260.0)',
  'oklch(0.610 0.0080 260.0)',
  'oklch(0.470 0.0073 260.0)',
  'oklch(0.380 0.0060 260.0)',
  'oklch(0.300 0.0045 260.0)',
];
const DARK_LIGHTNESS = [0.83, 0.74, 0.65, 0.5, 0.4, 0.32, 0.28, 0.24, 0.2, 0.17];
const darkRamp = (chroma, hue) =>
  DARK_LIGHTNESS.map((lightness) => `oklch(${lightness} ${chroma} ${hue})`);
const TINTED_GRAY_CHROMA = [0.003, 0.004, 0.006, 0.008, 0.01, 0.012, 0.012, 0.012, 0.011, 0.01];

const NEUTRAL_LIBRARY = {
  gray: {
    default: DEFAULT_GRAY,
    warm: tintedGray(65),
    cold: tintedGray(255),
  },
  dark: {
    default: darkRamp(0, 0),
    warm: darkRamp(0.012, 65),
    cold: darkRamp(0.012, 255),
  },
};

class UsageError extends Error {}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, digits) {
  return Number((value ?? 0).toFixed(digits));
}

function formatOklch({ l, c, h }) {
  return `oklch(${round(l, 4)} ${round(c, 4)} ${round(h, 2)})`;
}

function srgbToLinear(channel) {
  const abs = Math.abs(channel);
  return abs <= 0.04045
    ? channel / 12.92
    : (Math.sign(channel) || 1) * Math.pow((abs + 0.055) / 1.055, 2.4);
}

function hexToOklch(hex) {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;
  const [r, g, b] = [0, 2, 4].map((index) =>
    srgbToLinear(Number.parseInt(full.slice(index, index + 2), 16) / 255)
  );
  const L = Math.cbrt(0.412221469470763 * r + 0.5363325372617348 * g + 0.0514459932675022 * b);
  const M = Math.cbrt(0.2119034958178252 * r + 0.6806995506452344 * g + 0.1073969535369406 * b);
  const S = Math.cbrt(0.0883024591900564 * r + 0.2817188391361215 * g + 0.6299787016738222 * b);
  const l = 0.210454268309314 * L + 0.7936177747023054 * M - 0.0040720430116193 * S;
  const gray = full.slice(0, 2) === full.slice(2, 4) && full.slice(2, 4) === full.slice(4, 6);
  const a = gray ? 0 : 1.9779985324311684 * L - 2.4285922420485799 * M + 0.450593709617411 * S;
  const bb = gray ? 0 : 0.0259040424655478 * L + 0.7827717124575296 * M - 0.8086757549230774 * S;
  const c = Math.sqrt(a * a + bb * bb);
  const hue = c ? ((Math.atan2(bb, a) * 180) / Math.PI) % 360 : undefined;
  return { l, c, h: hue !== undefined && hue < 0 ? hue + 360 : hue };
}

function parseOklchString(value) {
  const [l, c, h] = value
    .replace(/^oklch\(/i, '')
    .replace(/\)$/, '')
    .trim()
    .split(/\s+/)
    .map(Number);
  return { l, c, h };
}

function toOklch(value) {
  return OKLCH.test(value) ? parseOklchString(value) : hexToOklch(value);
}

function isBaseColor(value) {
  return OPAQUE_HEX.test(value) || OKLCH.test(value);
}

function tintedGray(hue) {
  return DEFAULT_GRAY.map((shade, index) =>
    formatOklch({ l: parseOklchString(shade).l, c: TINTED_GRAY_CHROMA[index], h: hue })
  );
}

function generateNeutralRamp(value, ramp) {
  const base = toOklch(value);
  const lightness = ramp.map((shade) => parseOklchString(shade).l);
  const baseIndex = lightness.reduce(
    (closest, current, index) =>
      Math.abs(current - base.l) < Math.abs(lightness[closest] - base.l) ? index : closest,
    0
  );

  return lightness.map((l, index) =>
    index === baseIndex
      ? formatOklch(base)
      : formatOklch({ l, c: (base.c ?? 0) * Math.min(1, 4 * l * (1 - l)), h: base.h ?? 0 })
  );
}

function parseRampList(query) {
  if (!query) {
    return null;
  }
  const ramps = query.split('~').map((item) => {
    const separator = item.indexOf(':');
    return { name: item.slice(0, separator), shades: item.slice(separator + 1).split(',') };
  });
  return ramps.every(
    (ramp) =>
      COLOR_NAME.test(ramp.name) &&
      ramp.shades.length === 10 &&
      ramp.shades.every((shade) => ANY_HEX.test(shade))
  )
    ? ramps
    : null;
}

function resolveNeutral(neutral, selection, customRamps) {
  if (!selection || selection === 'preset') {
    return null;
  }
  if (Object.hasOwn(NEUTRAL_LIBRARY[neutral], selection)) {
    return { source: selection, colors: NEUTRAL_LIBRARY[neutral][selection] };
  }
  if (isBaseColor(selection)) {
    return {
      source: selection,
      colors: generateNeutralRamp(selection, NEUTRAL_LIBRARY[neutral].default),
    };
  }
  const match = /^custom-(\d+)$/.exec(selection);
  const ramp = match ? customRamps?.[Number(match[1]) - 1] : undefined;
  return ramp ? { source: `${selection} (${ramp.name})`, colors: [...ramp.shades] } : undefined;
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

function toInteger(value) {
  const number = Number.parseInt(value ?? '', 10);
  return Number.isNaN(number) ? null : number;
}

const DEFAULT_DARK_SHADE = 7;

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
  if (!OPTIONS_PATTERN.test(value)) {
    return null;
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
    neutrals: {},
    ignored: [],
  };
}

function parseCustomColors(query, ignored) {
  const names = new Set();
  return (query ?? '').split(',').flatMap((entry) => {
    if (!entry) {
      return [];
    }
    const [name, value, lightOptions, darkOptions, darkValue] = entry.split(':');
    const skip = (reason) => {
      ignored.push(`colors entry "${entry}": ${reason}`);
      return [];
    };

    if (!COLOR_NAME.test(name ?? '') || /-(light|dark)$/.test(name)) {
      return skip('invalid name');
    }
    if (MANTINE_COLORS.has(name)) {
      return skip('name of a Mantine color');
    }
    if (!value || !isBaseColor(value)) {
      return skip('the color must be hex (%23176d75) or oklch(L C H)');
    }
    if (names.has(name)) {
      return skip('duplicate name');
    }
    if (darkValue !== undefined && (!darkOptions || !isBaseColor(darkValue))) {
      return skip('invalid dark color');
    }
    const light =
      lightOptions === undefined ? normalizeOptions({}) : parseEditorOptions(lightOptions);
    const dark = darkOptions === undefined ? null : parseEditorOptions(darkOptions);
    if (!light || (darkOptions !== undefined && !dark)) {
      return skip('invalid generator options');
    }

    names.add(name);
    return [
      {
        name,
        light: { seed: value, options: light },
        dark: dark ? { seed: darkValue || value, options: dark } : null,
      },
    ];
  });
}

function formatEditorOptions(options) {
  return [
    options.shade ?? 'a',
    options.lightest,
    options.darkest,
    options.lightChroma,
    options.darkChroma,
    options.hueShift,
  ].join('.');
}

function getPrimaryShadeWarning(palette, baseShade, baseLightness) {
  if (!palette || (baseShade >= 5 && baseShade <= 7)) {
    return null;
  }

  const darkest =
    baseShade > 7 && Number.isFinite(baseLightness)
      ? clamp(
          Math.round(baseLightness * 100) - 20,
          OPTION_RANGES.darkest[0],
          OPTION_RANGES.darkest[1]
        )
      : palette.light.options.darkest;
  const pinned = formatEditorOptions({ ...palette.light.options, shade: 6, darkest });
  const encode = (value) => encodeURIComponent(value).replace(/%3A/gi, ':');
  const entry = [palette.name, encode(palette.light.seed), pinned];
  if (palette.dark) {
    entry.push(formatEditorOptions(palette.dark.options), encode(palette.dark.seed));
  }

  return (
    `${palette.name} lands on shade ${baseShade}, so primaryShade.light is ${baseShade}. ` +
    'primaryShade picks the filled, outline and text shade of every color, so blue, red and ' +
    `green badges, icons and alerts would use shade ${baseShade} too. Pin ${palette.name} to the ` +
    "base theme's light primary shade (6 by default) instead: colors=" +
    `${entry.join(':')}. A link from the user stays as it is: tell them instead.`
  );
}

function fromEditorUrl(params) {
  const ignored = [];
  const palettes = parseCustomColors(params.get('colors'), ignored);

  const neutrals = {};
  ['gray', 'dark'].forEach((neutral) => {
    const selection = params.get(neutral);
    const ramp = resolveNeutral(neutral, selection, parseRampList(params.get(`${neutral}-custom`)));
    if (ramp) {
      neutrals[neutral] = ramp;
    } else if (ramp === undefined) {
      ignored.push(`${neutral}=${selection}: unknown value`);
    }
  });

  if (palettes.length === 0 && Object.keys(neutrals).length === 0) {
    throw new UsageError(
      `This link sets no custom colors (colors=) and no gray or dark ramps (gray=, dark=).${
        ignored.length > 0 ? ` Ignored: ${ignored.join('; ')}.` : ''
      } Preset palettes come from the preset's theme.ts.`
    );
  }

  return {
    primaryColor: params.get('primary'),
    shadeLight: toInteger(params.get('shade-light')),
    shadeDark: toInteger(params.get('shade-dark')),
    palettes,
    neutrals,
    ignored,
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
  let pinnedDarkLink = null;
  if (options['--url']) {
    let url;
    try {
      url = new URL(options['--url']);
    } catch {
      throw new UsageError('--url is not a valid URL.');
    }
    const isGenerator = url.pathname.replace(/\/+$/, '').endsWith('/colors-generator');
    source = isGenerator ? fromGeneratorUrl(url.searchParams) : fromEditorUrl(url.searchParams);
    if (isGenerator) {
      const pinned = new URL(url.toString());
      pinned.searchParams.set('dark-shade', String(DEFAULT_DARK_SHADE));
      pinnedDarkLink = pinned.toString();
    }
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
      neutrals: {},
      ignored: [],
    };
  }

  const format = options['--format'] ?? source.format ?? 'oklch';
  if (!FORMATS.includes(format)) {
    throw new UsageError(`Unsupported format "${format}".`);
  }

  const generateColorFormats = source.palettes.length > 0 ? loadGenerator() : null;
  const lightness = new Map();
  const build = ({ seed, options: colorOptions }) => {
    try {
      const result = generateColorFormats(seed, toGeneratorOptions(colorOptions));
      const palette = { baseShade: result.baseColorIndex, colors: result.formats[format] };
      lightness.set(
        palette,
        toNumber(/oklch\(\s*([\d.]+)/.exec(result.formats.oklch[result.baseColorIndex])?.[1])
      );
      return palette;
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
  const warnings = [];
  if (primary && source.shadeLight === null) {
    const warning = getPrimaryShadeWarning(
      source.palettes.find((palette) => palette.name === primary.name),
      primary.light.baseShade,
      lightness.get(primary.light)
    );
    if (warning) {
      warnings.push(warning);
    }
  }

  source.palettes.forEach((sourcePalette, index) => {
    const generated = palettes[index].dark;
    if (
      !generated ||
      sourcePalette.dark.options.shade !== null ||
      generated.baseShade === DEFAULT_DARK_SHADE ||
      (source.shadeDark !== undefined && source.shadeDark !== null)
    ) {
      return;
    }
    warnings.push(
      `${sourcePalette.name}'s dark color lands on shade ${generated.baseShade} of its dark palette. ` +
        `If ${sourcePalette.name} is the primary color, do not set primaryShade.dark to ${generated.baseShade}: ` +
        'primaryShade picks the shade of every color, so red, green and blue buttons and badges in the ' +
        `dark scheme would use shade ${generated.baseShade} too. Keep primaryShade.dark at the base theme's dark ` +
        `shade (${DEFAULT_DARK_SHADE} in the default theme, the preset's shade-dark otherwise) and pin the dark ` +
        'color to it with the dark shade option' +
        (pinnedDarkLink
          ? `: --url '${pinnedDarkLink}'.`
          : ' (the fourth part of the colors= entry).')
    );
  });

  const result = {
    ...(primary && {
      primaryColor: primary.name,
      primaryShade: {
        light: clamp(source.shadeLight ?? primary.light.baseShade, 0, 9),
        dark: clamp(source.shadeDark ?? (primary.dark ?? primary.light).baseShade, 0, 9),
      },
    }),
    palettes,
    ...(Object.keys(source.neutrals).length > 0 && { neutrals: source.neutrals }),
    ...(source.ignored.length > 0 && { ignored: source.ignored }),
    ...(warnings.length > 0 && { warnings }),
  };

  console.log(JSON.stringify(result, null, 2));
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof UsageError ? `${error.message}\n\n${usage}` : error.message);
  process.exitCode = 1;
}

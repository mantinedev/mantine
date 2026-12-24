#!/usr/bin/env node

const usage = `Usage:
  node generate-shadows.mjs --url <themes.mantine.dev link>
  node generate-shadows.mjs --preset <name> [--color <color>]
  node generate-shadows.mjs [--strength <n>] [--size <n>] [--distance <n>] [--offset <n>]
                            [--spread <n>] [--layers <n>] [--color <color>]

--url accepts a shadows generator link (/shadows-generator/?...) or a theme editor or preset
link with shadow-* parameters. Presets: subtle, soft, crisp, floating, layered, directional, tinted.
Colors: black, gray, primary or hex. Settings that are not passed keep the generator defaults.
Prints JSON with theme.shadows, does not edit files.`;

const SHADOW_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const SHADOW_COLORS = ['black', 'gray', 'primary'];
const SHADOW_RANGES = {
  strength: [0, 40],
  size: [25, 250],
  distance: [0, 100],
  offset: [-100, 100],
  spread: [-50, 25],
  layers: [1, 4],
};
const SHADOW_DEFAULTS = {
  color: 'black',
  strength: 18,
  size: 50,
  distance: 40,
  offset: 0,
  spread: 0,
  layers: 2,
  custom: {},
};
const SHADOW_PRESETS = {
  subtle: { strength: 8, size: 75, distance: 35, spread: -10 },
  soft: { strength: 10, size: 150, distance: 45, spread: -15, layers: 3 },
  crisp: { strength: 18, size: 50, distance: 40, spread: 0 },
  floating: { strength: 16, size: 200, distance: 100, spread: -30, layers: 3 },
  layered: { strength: 12, size: 125, distance: 60, spread: -10, layers: 4 },
  directional: { strength: 14, distance: 80, offset: 60, spread: -10 },
  tinted: { color: 'primary', strength: 24, size: 150, distance: 60, spread: -25 },
};
const URL_KEYS = {
  strength: 'shadow-strength',
  size: 'shadow-size',
  distance: 'shadow-distance',
  offset: 'shadow-offset',
  spread: 'shadow-spread',
  layers: 'shadow-layers',
};
const BASE_BLUR = { xs: 3, sm: 6, md: 12, lg: 24, xl: 40 };
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const NUMBER = /^-?\d+(?:\.\d+)?$/;
const LAYER_COLOR = /^[0-9a-f]{6}$/i;
const FLAGS = new Set([
  '--url',
  '--preset',
  '--color',
  ...Object.keys(SHADOW_RANGES).map((key) => `--${key}`),
]);

class UsageError extends Error {}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, precision = 10) {
  const result = Math.round(value * precision) / precision;
  return Object.is(result, -0) ? 0 : result;
}

function toInteger(value) {
  const number = Number.parseInt(value ?? '', 10);
  return Number.isNaN(number) ? null : number;
}

function isShadowColor(value) {
  return SHADOW_COLORS.includes(value) || HEX_COLOR.test(value);
}

function normalizeSettings(settings) {
  const value = (key) =>
    clamp(Math.round(settings[key] ?? SHADOW_DEFAULTS[key]), ...SHADOW_RANGES[key]);

  return {
    color: settings.color && isShadowColor(settings.color) ? settings.color : SHADOW_DEFAULTS.color,
    strength: value('strength'),
    size: value('size'),
    distance: value('distance'),
    offset: value('offset'),
    spread: value('spread'),
    layers: value('layers'),
    custom: settings.custom ?? {},
  };
}

function generateLayers(settings, size) {
  const { strength, distance, offset, spread, layers } = settings;
  if (strength === 0) {
    return [];
  }

  const blur = (BASE_BLUR[size] * settings.size) / 100;
  const lift = distance / 100;
  const ambientCount = layers === 1 ? 1 : layers - 1;
  const ambientWeight = ambientCount === 1 ? 1 : 1.4 / ambientCount;

  const layer = (y, layerBlur, layerSpread, weight) => ({
    x: round((y * offset) / 100),
    y: round(y),
    blur: round(layerBlur),
    spread: round(layerSpread),
    opacity: round(strength * weight),
  });

  const ambient = Array.from({ length: ambientCount }, (_, index) => {
    const layerBlur = blur * 2 ** (index - ambientCount + 1);
    return layer(layerBlur * lift * 0.5, layerBlur, (layerBlur * spread) / 100, ambientWeight);
  });

  if (layers === 1) {
    return ambient;
  }

  return [layer(Math.max(1, blur * lift * 0.1), Math.max(2, blur * 0.15), 0, 0.5), ...ambient];
}

function getColorValue(color) {
  if (color === 'black') {
    return '#000';
  }
  if (color === 'gray') {
    return 'var(--mantine-color-gray-9)';
  }
  if (color === 'primary') {
    return 'var(--mantine-primary-color-9)';
  }
  return color;
}

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;
  return [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
}

function withOpacity(color, opacity) {
  const alpha = clamp(round(opacity, 1000), 0, 100);
  if (HEX_COLOR.test(color)) {
    return `rgba(${hexToRgb(color).join(', ')}, ${round(alpha / 100, 1000)})`;
  }
  return `color-mix(in srgb, ${color} ${alpha}%, transparent)`;
}

function toLength(value) {
  return value === 0 ? '0' : `${round(value)}px`;
}

function toShadowValue(layers, color) {
  if (layers.length === 0) {
    return 'none';
  }
  return layers
    .map((layer) => {
      const lengths = [layer.x, layer.y, layer.blur, layer.spread].map(toLength).join(' ');
      return `${lengths} ${withOpacity(layer.color ?? color, layer.opacity)}`;
    })
    .join(', ');
}

function createShadows(settings) {
  const color = getColorValue(settings.color);
  return Object.fromEntries(
    SHADOW_SIZES.map((size) => [
      size,
      toShadowValue(settings.custom[size] ?? generateLayers(settings, size), color),
    ])
  );
}

function parseLayer(query) {
  const [x, y, blur, spread, opacity, color, ...rest] = query.split('_');
  const numbers = [x, y, blur, spread, opacity];
  if (
    rest.length > 0 ||
    !numbers.every((value) => value !== undefined && NUMBER.test(value)) ||
    (color !== undefined && !LAYER_COLOR.test(color))
  ) {
    return null;
  }
  return {
    x: Number(x),
    y: Number(y),
    blur: Math.max(0, Number(blur)),
    spread: Number(spread),
    opacity: clamp(Number(opacity), 0, 100),
    ...(color !== undefined && { color: `#${color.toLowerCase()}` }),
  };
}

function parseCustomShadows(query) {
  const custom = {};
  for (const item of query.split(',')) {
    const [size, layers = ''] = item.split(':');
    if (!SHADOW_SIZES.includes(size) || size in custom) {
      return null;
    }
    const parsed = layers === '' ? [] : layers.split('~').map(parseLayer);
    if (parsed.some((layer) => layer === null)) {
      return null;
    }
    custom[size] = parsed;
  }
  return Object.keys(custom).length > 0 ? custom : null;
}

function fromUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new UsageError('--url is not a valid URL.');
  }

  const params = url.searchParams;
  const settings = {};
  const ignored = [];
  Object.entries(URL_KEYS).forEach(([key, param]) => {
    const raw = params.get(param);
    const number = toInteger(raw);
    if (number !== null) {
      settings[key] = number;
    } else if (raw !== null) {
      ignored.push(`${param}=${raw}`);
    }
  });

  const color = params.get('shadow-color');
  if (color !== null) {
    if (isShadowColor(color)) {
      settings.color = color;
    } else {
      ignored.push(`shadow-color=${color}`);
    }
  }

  const values = params.get('shadow-values');
  if (values !== null) {
    const custom = parseCustomShadows(values);
    if (custom) {
      settings.custom = custom;
    } else {
      ignored.push(`shadow-values=${values}`);
    }
  }

  const isGenerator = url.pathname.replace(/\/+$/, '').endsWith('/shadows-generator');
  if (!isGenerator && Object.keys(settings).length === 0) {
    throw new UsageError(
      `This link sets no shadows (no valid shadow-* parameters), the theme keeps the preset's shadows.${
        ignored.length > 0 ? ` Ignored: ${ignored.join(', ')}.` : ''
      }`
    );
  }

  return { settings, ignored };
}

function parseArgs(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (!FLAGS.has(flag) || value === undefined || value.startsWith('--') || flag in options) {
      throw new UsageError('Invalid arguments.');
    }
    options[flag.slice(2)] = value;
  }
  return options;
}

function run(args) {
  if (args.includes('--help')) {
    console.log(usage);
    return;
  }

  const options = parseArgs(args);
  if (options.url && Object.keys(options).length > 1) {
    throw new UsageError('Use --url alone.');
  }

  let settings = {};
  let ignored = [];
  if (options.url) {
    ({ settings, ignored } = fromUrl(options.url));
  } else {
    if (options.preset) {
      const preset = SHADOW_PRESETS[options.preset.toLowerCase()];
      if (!preset) {
        throw new UsageError(
          options.preset.toLowerCase() === 'default'
            ? 'The Default preset is Mantine default shadows: remove theme.shadows instead.'
            : `Unknown preset "${options.preset}".`
        );
      }
      settings = { ...preset };
    }

    Object.keys(SHADOW_RANGES).forEach((key) => {
      if (options[key] !== undefined) {
        const number = toInteger(options[key]);
        if (number === null) {
          throw new UsageError(`--${key} must be a number.`);
        }
        settings[key] = number;
      }
    });

    if (options.color !== undefined) {
      if (!isShadowColor(options.color)) {
        throw new UsageError('--color must be black, gray, primary or a hex color.');
      }
      if (!options.preset || !SHADOW_PRESETS[options.preset.toLowerCase()].color) {
        settings.color = options.color;
      }
    }
  }

  const normalized = normalizeSettings(settings);
  const { custom, ...rest } = normalized;
  const result = {
    settings: { ...rest, ...(Object.keys(custom).length > 0 && { custom: Object.keys(custom) }) },
    shadows: createShadows(normalized),
    ...(ignored.length > 0 && { ignored }),
  };

  console.log(JSON.stringify(result, null, 2));
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof UsageError ? `${error.message}\n\n${usage}` : error.message);
  process.exitCode = 1;
}

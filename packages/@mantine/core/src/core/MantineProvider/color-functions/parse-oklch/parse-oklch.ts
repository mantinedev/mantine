export interface ParsedOklch {
  l: number;
  c: number;
  h: number;
  alpha: number;
}

const NUMBER = String.raw`[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?`;
const CHANNEL = `(${NUMBER}%?|none)`;
const HUE = `(${NUMBER}(?:deg|grad|rad|turn)?|none)`;
const SEPARATOR = String.raw`(?:\s*,\s*|\s+)`;
const OKLCH = new RegExp(
  String.raw`^oklch\(\s*${CHANNEL}${SEPARATOR}${CHANNEL}${SEPARATOR}${HUE}(?:\s*[/,]\s*${CHANNEL})?\s*\)$`
);

function parseChannel(value: string, percentMax = 1) {
  if (value === 'none') {
    return 0;
  }

  return value.endsWith('%') ? (parseFloat(value) / 100) * percentMax : Number(value);
}

function parseHue(value: string) {
  if (value === 'none') {
    return 0;
  }

  const hue = parseFloat(value);
  if (value.endsWith('grad')) {
    return hue * 0.9;
  }
  if (value.endsWith('rad')) {
    return hue * (180 / Math.PI);
  }
  return value.endsWith('turn') ? hue * 360 : hue;
}

/**
 * Parses an `oklch(L C H)` or `oklch(L C H / A)` color string into its components.
 * `L` may be a decimal (`0..1`) or a percent (`0..100%`) – it is always normalized to `0..1`.
 * `C` is a non-negative number or percentage (`100%` corresponds to `0.4`).
 * `H` is an angle normalized to degrees. Unitless hue is interpreted as degrees.
 * `A` is optional (decimal `0..1` or percent) and defaults to `1`.
 * An explicit `none` component is treated as `0` for conversion to sRGB.
 * Tolerates extra internal whitespace and the optional comma syntax.
 * Returns `null` when the value cannot be parsed.
 */
export function parseOklch(color: string): ParsedOklch | null {
  if (typeof color !== 'string') {
    return null;
  }

  const match = OKLCH.exec(color.trim().toLowerCase());

  if (!match) {
    return null;
  }

  const l = parseChannel(match[1]);
  const c = parseChannel(match[2], 0.4);
  const h = parseHue(match[3]);
  const alpha = match[4] === undefined ? 1 : parseChannel(match[4]);

  if (![l, c, h, alpha].every(Number.isFinite)) {
    return null;
  }

  return {
    l: Math.min(1, Math.max(0, l)),
    c: Math.max(0, c),
    h,
    alpha: Math.min(1, Math.max(0, alpha)),
  };
}

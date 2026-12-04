import { oklabToLinearSrgb } from '../parse-oklch/oklch-to-linear-srgb';
import { parseOklch } from '../parse-oklch/parse-oklch';
import { toRgba } from '../to-rgba/to-rgba';

const NUMBER = String.raw`[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?`;
const LITERAL = String.raw`(#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|(?:oklch|rgba?)\([^()]*\))`;
const MIX = new RegExp(
  String.raw`^color-mix\(in oklab,\s*${LITERAL}\s*,\s*${LITERAL}\s+(${NUMBER})%\)$`,
  'i'
);
const CHANNEL = `(${NUMBER}%?)`;

function rgbPattern(separator: string, alphaSeparator: string) {
  const channels = [CHANNEL, CHANNEL, CHANNEL].join(separator);
  return new RegExp(String.raw`^rgba?\(\s*${channels}(?:${alphaSeparator}${CHANNEL})?\s*\)$`, 'i');
}

const RGB_COMMAS = rgbPattern(String.raw`\s*,\s*`, String.raw`\s*,\s*`);
const RGB_SPACES = rgbPattern(String.raw`\s+`, String.raw`\s*/\s*`);

function getLiteralRgba(color: string) {
  if (color.startsWith('#')) {
    return toRgba(color);
  }

  const legacy = color.includes(',');
  const match = (legacy ? RGB_COMMAS : RGB_SPACES).exec(color);
  if (
    !match ||
    (legacy && !match.slice(1, 4).every((c) => c.endsWith('%') === match[1].endsWith('%')))
  ) {
    return null;
  }

  const channel = (value: string, max: number) =>
    Math.max(
      0,
      Math.min(max, value.endsWith('%') ? (parseFloat(value) / 100) * max : Number(value))
    );
  return {
    r: channel(match[1], 255),
    g: channel(match[2], 255),
    b: channel(match[3], 255),
    a: match[4] === undefined ? 1 : channel(match[4], 1),
  };
}

function linearize(channel: number) {
  const v = channel / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function getLiteralOklab(color: string) {
  const parsed = parseOklch(color);
  if (parsed && !/\bnone\b/i.test(color)) {
    const hue = (parsed.h * Math.PI) / 180;
    return {
      l: parsed.l,
      a: parsed.c * Math.cos(hue),
      b: parsed.c * Math.sin(hue),
      alpha: parsed.alpha,
    };
  }

  const rgba = getLiteralRgba(color);
  if (!rgba) {
    return null;
  }

  const r = linearize(rgba.r);
  const g = linearize(rgba.g);
  const b = linearize(rgba.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    alpha: rgba.a,
  };
}

export function getTintLuminance(color: string): number | null {
  const relative = color.match(/^oklab\(from (color-mix\(.+\)) ([\d.]+) a b\)$/);
  const mix = MIX.exec(relative?.[1] ?? color);
  if (!mix) {
    return null;
  }

  const base = getLiteralOklab(mix[1]);
  const tint = getLiteralOklab(mix[2]);
  if (!base || !tint) {
    return null;
  }

  const amount = Number(mix[3]) / 100;
  if (amount < 0 || amount > 1) {
    return null;
  }

  const baseWeight = (1 - amount) * base.alpha;
  const tintWeight = amount * tint.alpha;
  const alpha = baseWeight + tintWeight;
  const channel = (key: 'l' | 'a' | 'b') =>
    alpha === 0 ? 0 : (base[key] * baseWeight + tint[key] * tintWeight) / alpha;
  const { r, g, b } = oklabToLinearSrgb(
    relative ? Number(relative[2]) : channel('l'),
    channel('a'),
    channel('b')
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

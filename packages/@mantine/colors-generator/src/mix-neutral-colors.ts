import type { MantineColorsTuple } from './generate-colors.js';

/**
 * Mixes a tint into neutral shades and returns CSS color expressions.
 * OKLCH shades retain their original lightness minus 0.02.
 * @param colors Neutral palette to mix
 * @param tint CSS color to mix into the palette
 * @param strength Percentage of tint to mix, from 0 to 100
 */
export function mixNeutralColors(
  colors: MantineColorsTuple,
  tint: string,
  strength: number
): MantineColorsTuple {
  if (strength === 0) {
    return colors;
  }

  return colors.map((shade) => {
    const lightness = shade.match(/oklch\(\s*([\d.]+)(%?)/i);
    const mixed = `color-mix(in oklab, ${shade}, ${tint} ${strength}%)`;

    if (!lightness) {
      return mixed;
    }

    const value = Number(lightness[1]) / (lightness[2] ? 100 : 1);
    const darkened = Math.max(0, value - 0.02).toFixed(3);
    return `oklab(from ${mixed} ${darkened} a b)`;
  }) as unknown as MantineColorsTuple;
}

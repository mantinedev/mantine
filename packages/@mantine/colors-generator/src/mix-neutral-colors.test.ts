import type { MantineColorsTuple } from './generate-colors';
import { mixNeutralColors } from './mix-neutral-colors';

function palette(shade: string) {
  return Array.from({ length: 10 }, () => shade) as unknown as MantineColorsTuple;
}

describe('@mantine/colors-generator/mix-neutral-colors', () => {
  it.each([
    ['oklch(0.24 0 0)', '0.220'],
    ['oklch(24% 0 0)', '0.220'],
    ['oklch(from oklch(0.61 0.008 260) l c 65)', '0.590'],
    ['oklch(0.01 0 0)', '0.000'],
  ])('adjusts lightness and preserves mixed Oklab channels for %s', (shade, lightness) => {
    const colors = palette(shade);
    const result = mixNeutralColors(colors, 'cyan', 8);

    expect(result).toHaveLength(10);
    expect(result[0]).toBe(`oklab(from color-mix(in oklab, ${shade}, cyan 8%) ${lightness} a b)`);
    expect(colors).toEqual(palette(shade));
  });

  it('supports fractional mixing strength for light palettes', () => {
    expect(mixNeutralColors(palette('oklch(0.98 0 0)'), 'blue', 3.2)[0]).toBe(
      'oklab(from color-mix(in oklab, oklch(0.98 0 0), blue 3.2%) 0.960 a b)'
    );
  });

  it('falls back to color-mix for shades without literal OKLCH lightness', () => {
    expect(mixNeutralColors(palette('var(--neutral)'), '#1971c2', 10)[0]).toBe(
      'color-mix(in oklab, var(--neutral), #1971c2 10%)'
    );
  });

  it('returns the original palette when strength is zero', () => {
    const colors = palette('oklch(0.24 0 0)');
    expect(mixNeutralColors(colors, 'cyan', 0)).toBe(colors);
  });
});

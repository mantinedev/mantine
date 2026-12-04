import { mixNeutralColors } from '@mantine/colors-generator';
import { DEFAULT_THEME } from '../../default-theme';
import { grayWarmColors } from '../../gray-colors';
import { colorsTuple } from '../colors-tuple/colors-tuple';
import { defaultVariantColorsResolver } from '../default-variant-colors-resolver/default-variant-colors-resolver';
import { lighten } from '../lighten/lighten';
import { luminance } from '../luminance/luminance';
import { tintColors } from './tint-colors';

describe.each([
  ['mixNeutralColors', mixNeutralColors(grayWarmColors, '#375EAC', 3.2)],
  ['tintColors', tintColors(grayWarmColors, '#375EAC', 0.15)],
] as const)('%s palette', (_, gray) => {
  const theme = { ...DEFAULT_THEME, colors: { ...DEFAULT_THEME.colors, gray } };
  const options = { theme, color: 'gray.1', variant: 'filled' };

  it('selects themed foregrounds using the luminance threshold', () => {
    expect(defaultVariantColorsResolver(options).color).toBe('var(--mantine-color-black)');
    expect(defaultVariantColorsResolver({ ...options, color: 'gray.9' }).color).toBe(
      'var(--mantine-color-white)'
    );
    expect(
      defaultVariantColorsResolver({ ...options, theme: { ...theme, luminanceThreshold: 0.99 } })
        .color
    ).toBe('var(--mantine-color-white)');
    expect(defaultVariantColorsResolver({ ...options, autoContrast: false }).color).toBe(
      'var(--mantine-color-white)'
    );
  });

  it('darkens the actual shade for light hover and sets alpha for outline hover', () => {
    expect(defaultVariantColorsResolver({ ...options, variant: 'light' }).hover).toBe(
      `color(from ${gray[1]} srgb calc(r * 0.9) calc(g * 0.9) calc(b * 0.9))`
    );
    expect(defaultVariantColorsResolver({ ...options, variant: 'outline' }).hover).toBe(
      `oklab(from ${gray[1]} l a b / 0.05)`
    );
  });
});

it('weights translucent tint channels by alpha and preserves alpha when lightening', () => {
  const shade = 'color-mix(in oklab, #fff, #0000 75%)';
  expect(luminance(shade)).toBeCloseTo(1);
  expect(lighten(shade, 0.5)).toBe(
    `color(from ${shade} srgb calc(r + (1 - r) * 0.5) calc(g + (1 - g) * 0.5) calc(b + (1 - b) * 0.5))`
  );
});

it.each(['var(--brand-color)', 'rgb(var(--r) 94 172)'])(
  'uses the browser to select a foreground for the dynamic tint %s',
  (tint) => {
    const color = mixNeutralColors(grayWarmColors, tint, 10)[1];
    expect(
      defaultVariantColorsResolver({ color, theme: DEFAULT_THEME, variant: 'filled' }).color
    ).toBe(`contrast-color(${color})`);
  }
);

it.each(['oklch(80% 0 0deg)', 'oklch(8e-1 0% .5turn)'])(
  'uses the theme threshold for a tint of %s',
  (shade) => {
    const color = tintColors(colorsTuple(shade), '#fff', 0.1)[0];
    const theme = { ...DEFAULT_THEME, luminanceThreshold: 0.9 };
    expect(luminance(color)).toBeCloseTo(0.81 ** 3);
    expect(defaultVariantColorsResolver({ color, theme, variant: 'filled' }).color).toBe(
      'var(--mantine-color-white)'
    );
  }
);

it('leaves missing OKLCH channels for the browser to interpolate', () => {
  const color = tintColors(colorsTuple('oklch(none 0.1 0deg)'), '#fff', 0.1)[0];
  expect(
    defaultVariantColorsResolver({ color, theme: DEFAULT_THEME, variant: 'filled' }).color
  ).toBe(`contrast-color(${color})`);
});

it.each([
  ['rgb(55, 94, 172)', '#375eac'],
  ['rgba(55, 94, 172, 0.4)', '#375eac66'],
  ['rgb(100% 0% 20% / 40%)', '#ff003366'],
])('treats the numeric tint %s like %s', (tint, hex) => {
  const palette = mixNeutralColors(grayWarmColors, tint, 3.2);
  const theme = {
    ...DEFAULT_THEME,
    colors: { ...DEFAULT_THEME.colors, gray: palette },
    luminanceThreshold: 0.99,
  };
  expect(luminance(palette[1])).toBeCloseTo(
    luminance(mixNeutralColors(grayWarmColors, hex, 3.2)[1]),
    12
  );
  expect(defaultVariantColorsResolver({ color: 'gray.1', theme, variant: 'filled' }).color).toBe(
    'var(--mantine-color-white)'
  );
});

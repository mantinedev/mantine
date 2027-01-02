import { createTheme, type MantineThemeOverride, rem } from '@mantine/core';
import { type GoogleFont, resolveFontStack, SYSTEM_MONO_FONT } from '@/preview';
import { HEADING_KEYS, SIZE_KEYS, type TypographyState } from './params';

export function buildTypographyTheme(
  state: TypographyState,
  fonts: Map<string, GoogleFont>
): MantineThemeOverride {
  const fontFamily = resolveFontStack(state.font, fonts);
  const headingsFont = resolveFontStack(state.headingsFont, fonts);
  const monoFont =
    state.monoFont === SYSTEM_MONO_FONT ? undefined : resolveFontStack(state.monoFont, fonts);

  return createTheme({
    ...(fontFamily && { fontFamily }),
    ...(monoFont && { fontFamilyMonospace: monoFont }),
    fontSmoothing: state.smoothing,
    fontWeights: {
      regular: String(state.weights.regular),
      medium: String(state.weights.medium),
      bold: String(state.weights.bold),
    },
    fontSizes: Object.fromEntries(SIZE_KEYS.map((key) => [key, rem(state.fontSizes[key])])),
    lineHeights: Object.fromEntries(SIZE_KEYS.map((key) => [key, String(state.lineHeights[key])])),
    headings: {
      ...(headingsFont && { fontFamily: headingsFont }),
      fontWeight: String(state.headingsWeight),
      textWrap: state.headingsWrap,
      sizes: Object.fromEntries(
        HEADING_KEYS.map((key) => {
          const heading = state.headings[key];
          return [
            key,
            {
              fontSize: rem(heading.size),
              lineHeight: String(heading.lineHeight),
              ...(heading.weight !== null && { fontWeight: String(heading.weight) }),
            },
          ];
        })
      ),
    },
  });
}

export const TYPE_SCALE_RATIOS = [
  { value: '1.125', label: 'Major second, 1.125' },
  { value: '1.2', label: 'Minor third, 1.2' },
  { value: '1.25', label: 'Major third, 1.25' },
  { value: '1.333', label: 'Perfect fourth, 1.333' },
];

export function getTypeScaleSizes(base: number, ratio: number) {
  return Object.fromEntries(
    HEADING_KEYS.map((key, index) => [
      key,
      Math.round(base * ratio ** (HEADING_KEYS.length - 1 - index) * 10) / 10,
    ])
  ) as Record<(typeof HEADING_KEYS)[number], number>;
}

export function matchTypeScale(state: TypographyState) {
  const base = state.headings.h6.size;
  return (
    TYPE_SCALE_RATIOS.find(({ value }) => {
      const sizes = getTypeScaleSizes(base, Number(value));
      return HEADING_KEYS.every((key) => Math.abs(sizes[key] - state.headings[key].size) < 0.05);
    })?.value ?? null
  );
}

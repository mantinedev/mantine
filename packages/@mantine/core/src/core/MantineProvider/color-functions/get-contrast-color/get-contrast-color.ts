import {
  getLightDarkColor,
  isVirtualColor,
  resolveVirtualColor,
} from '../../MantineCssVariables/virtual-color/virtual-color';
import { monochromeColors } from '../../monochrome-colors';
import type { MantineColor, MantineColorScheme, MantineTheme } from '../../theme.types';
import { isColorExpression } from '../color-expression';
import { getPrimaryShade } from '../get-primary-shade/get-primary-shade';
import { getTintLuminance } from '../luminance/tint-luminance';
import { parseThemeColor } from '../parse-theme-color/parse-theme-color';

interface GetContrastColorInput {
  color: string | null | undefined;
  theme: MantineTheme;
  autoContrast?: boolean | undefined | null;
  colorScheme?: MantineColorScheme;
}

export function getContrastColor({
  color,
  theme,
  autoContrast,
  colorScheme,
}: GetContrastColorInput): string {
  const _autoContrast = typeof autoContrast === 'boolean' ? autoContrast : theme.autoContrast;

  if (!_autoContrast) {
    return 'var(--mantine-color-white)';
  }

  const resolvedColor = color || theme.primaryColor;
  if (
    (resolvedColor === 'bright' || resolvedColor === 'dimmed') &&
    colorScheme !== 'light' &&
    colorScheme !== 'dark'
  ) {
    const forScheme = (scheme: 'light' | 'dark') =>
      getContrastColor({ color: resolvedColor, theme, autoContrast: true, colorScheme: scheme });
    return getLightDarkColor(forScheme('light'), forScheme('dark'));
  }

  const parsed = parseThemeColor({ color: resolvedColor, theme, colorScheme });
  const palette = theme.colors[parsed.color];
  if (parsed.isThemeColor && palette === monochromeColors) {
    return `var(--mantine-color-${parsed.color}-contrast)`;
  }

  if (parsed.isThemeColor && parsed.shade !== undefined && isVirtualColor(palette)) {
    if (colorScheme === 'light' || colorScheme === 'dark') {
      return getVirtualColorContrast(palette, theme, colorScheme, parsed.shade);
    }

    return getLightDarkColor(
      getVirtualColorContrast(palette, theme, 'light', parsed.shade),
      getVirtualColorContrast(palette, theme, 'dark', parsed.shade)
    );
  }

  if (
    parsed.isThemeColor &&
    parsed.shade === undefined &&
    (colorScheme === undefined || isVirtualColor(palette))
  ) {
    return `var(--mantine-color-${parsed.color}-contrast)`;
  }

  if (
    !parsed.isLight &&
    isColorExpression(parsed.value) &&
    getTintLuminance(parsed.value) === null
  ) {
    return `contrast-color(${parsed.value})`;
  }

  return parsed.isLight ? 'var(--mantine-color-black)' : 'var(--mantine-color-white)';
}

export function getVirtualColorContrast(
  value: { light: MantineColor; dark: MantineColor },
  theme: MantineTheme,
  colorScheme: 'light' | 'dark',
  shade = getPrimaryShade(theme, colorScheme)
): string {
  const name = resolveVirtualColor(theme, value[colorScheme], colorScheme);
  if (name === undefined) {
    return 'var(--mantine-color-white)';
  }

  return getContrastColor({
    color: `${name}.${shade}`,
    theme,
    colorScheme,
    autoContrast: true,
  });
}

export function getPrimaryContrastColor(theme: MantineTheme, colorScheme: 'light' | 'dark') {
  const primaryColor = theme.colors[theme.primaryColor];

  if (primaryColor === monochromeColors) {
    return theme.autoContrast
      ? `var(--mantine-color-${theme.primaryColor}-contrast)`
      : 'var(--mantine-color-white)';
  }

  if (isVirtualColor(primaryColor)) {
    if (!theme.autoContrast) {
      return 'var(--mantine-color-white)';
    }

    return getVirtualColorContrast(primaryColor, theme, colorScheme);
  }

  return getContrastColor({
    color: primaryColor[getPrimaryShade(theme, colorScheme)],
    theme,
    autoContrast: null,
  });
}

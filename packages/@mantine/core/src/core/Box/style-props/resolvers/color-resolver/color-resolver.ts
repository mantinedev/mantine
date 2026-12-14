import { MantineTheme, parseThemeColor } from '../../../../MantineProvider';
import { surfaceColors } from '../../../../MantineProvider/surface-colors';

const surfaceColorNames: string[] = Object.values(surfaceColors);

export function colorResolver(color: unknown, theme: MantineTheme) {
  if (typeof color === 'string' && surfaceColorNames.includes(color) && !(color in theme.colors)) {
    return `var(--mantine-color-${color})`;
  }

  const parsedColor = parseThemeColor({ color, theme });
  return parsedColor.variable ? `var(${parsedColor.variable})` : parsedColor.color;
}

export function textColorResolver(color: unknown, theme: MantineTheme) {
  const parsedColor = parseThemeColor({ color, theme });

  if (parsedColor.isThemeColor && parsedColor.shade === undefined) {
    return `var(--mantine-color-${parsedColor.color}-text)`;
  }

  return colorResolver(color, theme);
}

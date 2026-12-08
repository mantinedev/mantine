import { getThemeColor, MantineColor, MantineTheme, parseThemeColor } from '../../core';

interface GetMarkColorInput {
  color: MantineColor | string | undefined;
  theme: MantineTheme;
  defaultShade: number;
}

export function getMarkColor({ color, theme, defaultShade }: GetMarkColorInput) {
  const parsed = parseThemeColor({ color, theme });

  if (!parsed.isThemeColor) {
    return color;
  }

  if (parsed.shade === undefined) {
    return getThemeColor(`${parsed.color}.${defaultShade}`, theme);
  }

  return `var(${parsed.variable})`;
}

import { getThemeColor, MantineColor, MantineTheme, parseThemeColor } from '../../core';
import type { MenuVariant } from './Menu';

interface GetMenuItemVarsInput {
  theme: MantineTheme;
  color: MantineColor | undefined;
  variant: MenuVariant | undefined;
}

export function getMenuItemVars({ theme, color, variant }: GetMenuItemVarsInput) {
  if (!color) {
    return {
      '--menu-item-color': undefined,
      '--menu-item-hover': undefined,
      '--menu-item-hover-color': undefined,
    };
  }

  const parsedThemeColor = parseThemeColor({ color, theme });
  const isPaletteColor = parsedThemeColor.isThemeColor && parsedThemeColor.shade === undefined;
  const itemColors = theme.variantColorResolver({
    color,
    theme,
    variant: isPaletteColor ? 'subtle' : 'light',
  });
  const filledColors =
    variant === 'filled' ? theme.variantColorResolver({ color, theme, variant: 'filled' }) : null;

  return {
    '--menu-item-color': isPaletteColor
      ? getThemeColor(`${parsedThemeColor.color}.6`, theme)
      : itemColors.color,
    '--menu-item-hover': filledColors
      ? filledColors.background
      : isPaletteColor
        ? itemColors.hover
        : `color-mix(in srgb, ${itemColors.hover} 50%, transparent)`,
    '--menu-item-hover-color': filledColors ? filledColors.color : undefined,
  };
}

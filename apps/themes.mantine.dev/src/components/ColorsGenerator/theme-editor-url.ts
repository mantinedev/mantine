import { DEFAULT_THEME } from '@mantine/core';
import { type CustomColor, serializeThemeParams, themeParsers } from '../../preview/params';

export function getThemeEditorUrl(color: CustomColor, saved: CustomColor[]) {
  let name = color.name;
  if (Object.hasOwn(DEFAULT_THEME.colors, name) || name === 'white' || name === 'black') {
    const colors = new Map(saved.map((item) => [item.name, item]));
    const serialize = themeParsers.customColors.serialize;
    name = `${color.name}-custom`;
    let suffix = 2;
    while (colors.has(name) && serialize([colors.get(name)!]) !== serialize([{ ...color, name }])) {
      name = `${color.name}-custom-${suffix++}`;
    }
  }

  return serializeThemeParams('/', { customColors: [{ ...color, name }], primaryColor: name });
}

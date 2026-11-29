import { colorsTuple } from '../../color-functions';
import { getColorShadeName } from '../../get-color-shade-name';
import { MantineColor, MantineColorsTuple, MantineTheme } from '../../theme.types';

interface VirtualColorInput {
  dark: MantineColor;
  light: MantineColor;
  name: string;
}

type VirtualColor = MantineColorsTuple & {
  'mantine-virtual-color': true;
  name: string;
  dark: MantineColor;
  light: MantineColor;
};

export function virtualColor(input: VirtualColorInput): MantineColorsTuple {
  const result = colorsTuple(
    Array.from({ length: 10 }).map(
      (_, i) => `var(--mantine-color-${getColorShadeName(input.name)}-${i})`
    )
  );

  Object.defineProperty(result, 'mantine-virtual-color', {
    enumerable: false,
    writable: false,
    configurable: false,
    value: true,
  });

  Object.defineProperty(result, 'dark', {
    enumerable: false,
    writable: false,
    configurable: false,
    value: input.dark,
  });

  Object.defineProperty(result, 'light', {
    enumerable: false,
    writable: false,
    configurable: false,
    value: input.light,
  });

  Object.defineProperty(result, 'name', {
    enumerable: false,
    writable: false,
    configurable: false,
    value: input.name,
  });

  return result;
}

export function isVirtualColor(value: unknown): value is VirtualColor {
  return !!value && typeof value === 'object' && 'mantine-virtual-color' in value;
}

export function resolveVirtualColor(
  theme: MantineTheme,
  color: string,
  colorScheme: 'light' | 'dark'
) {
  const seen = new Set<string>();
  let name = color;
  let palette = theme.colors[name];

  while (isVirtualColor(palette)) {
    if (seen.has(name)) {
      return undefined;
    }

    seen.add(name);
    name = palette[colorScheme];
    palette = theme.colors[name];
  }

  return Array.isArray(palette) && !name.includes('.') ? name : undefined;
}

export function getLightDarkColor(light: string, dark: string) {
  return light === dark ? light : `light-dark(${light}, ${dark})`;
}

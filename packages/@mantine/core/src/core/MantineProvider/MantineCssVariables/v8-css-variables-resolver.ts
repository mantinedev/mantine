import { keys, rem } from '../../utils';
import {
  alpha,
  getContrastColor,
  getPrimaryContrastColor,
  getPrimaryShade,
  getVirtualColorContrast,
} from '../color-functions';
import { ConvertCSSVariablesInput } from '../convert-css-variables';
import { getColorShadeName } from '../get-color-shade-name';
import { monochromeColors } from '../monochrome-colors';
import { MantineTheme } from '../theme.types';
import { CSSVariablesResolver } from './default-css-variables-resolver';
import { getCSSColorVariables } from './get-css-color-variables';
import { isVirtualColor } from './virtual-color/virtual-color';

interface GetV8ColorVariablesInput {
  theme: MantineTheme;
  color: string;
  colorScheme: 'light' | 'dark';
  name?: string;
  withColorValues?: boolean;
}

function getV8CSSColorVariables({
  theme,
  color,
  colorScheme,
  name = color,
  withColorValues = true,
}: GetV8ColorVariablesInput) {
  const shadeName = getColorShadeName(name);

  if (!theme.colors[color]) {
    return {};
  }

  if (theme.colors[color] === monochromeColors) {
    return getCSSColorVariables({ theme, color, colorScheme, name, withColorValues });
  }

  if (colorScheme === 'light') {
    const primaryShade = getPrimaryShade(theme, 'light');

    const dynamicVariables = {
      [`--mantine-color-${name}-contrast`]: getContrastColor({
        color: `${color}.${primaryShade}`,
        theme,
        autoContrast: true,
      }),
      [`--mantine-color-${name}-text`]: `var(--mantine-color-${name}-filled)`,
      [`--mantine-color-${name}-filled`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
      [`--mantine-color-${name}-filled-hover`]: `var(--mantine-color-${shadeName}-${
        primaryShade === 9 ? 8 : primaryShade + 1
      })`,
      [`--mantine-color-${name}-light`]: alpha(theme.colors[color][primaryShade], 0.1),
      [`--mantine-color-${name}-light-hover`]: alpha(theme.colors[color][primaryShade], 0.12),
      [`--mantine-color-${name}-light-color`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
      [`--mantine-color-${name}-subtle-hover`]: `var(--mantine-color-${name}-light-hover)`,
      [`--mantine-color-${name}-subtle-color`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
      [`--mantine-color-${name}-outline`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
      [`--mantine-color-${name}-outline-hover`]: alpha(theme.colors[color][primaryShade], 0.05),
    };

    if (!withColorValues) {
      return dynamicVariables;
    }

    return {
      [`--mantine-color-${shadeName}-0`]: theme.colors[color][0],
      [`--mantine-color-${shadeName}-1`]: theme.colors[color][1],
      [`--mantine-color-${shadeName}-2`]: theme.colors[color][2],
      [`--mantine-color-${shadeName}-3`]: theme.colors[color][3],
      [`--mantine-color-${shadeName}-4`]: theme.colors[color][4],
      [`--mantine-color-${shadeName}-5`]: theme.colors[color][5],
      [`--mantine-color-${shadeName}-6`]: theme.colors[color][6],
      [`--mantine-color-${shadeName}-7`]: theme.colors[color][7],
      [`--mantine-color-${shadeName}-8`]: theme.colors[color][8],
      [`--mantine-color-${shadeName}-9`]: theme.colors[color][9],
      ...dynamicVariables,
    };
  }

  const primaryShade = getPrimaryShade(theme, 'dark');
  const dynamicVariables = {
    [`--mantine-color-${name}-contrast`]: getContrastColor({
      color: `${color}.${primaryShade}`,
      theme,
      autoContrast: true,
    }),
    [`--mantine-color-${name}-text`]: `var(--mantine-color-${shadeName}-4)`,
    [`--mantine-color-${name}-filled`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
    [`--mantine-color-${name}-filled-hover`]: `var(--mantine-color-${shadeName}-${
      primaryShade === 9 ? 8 : primaryShade + 1
    })`,
    [`--mantine-color-${name}-light`]: alpha(
      theme.colors[color][Math.max(0, primaryShade - 2)],
      0.15
    ),
    [`--mantine-color-${name}-light-hover`]: alpha(
      theme.colors[color][Math.max(0, primaryShade - 2)],
      0.2
    ),
    [`--mantine-color-${name}-light-color`]: `var(--mantine-color-${shadeName}-${Math.max(primaryShade - 5, 0)})`,
    [`--mantine-color-${name}-subtle-color`]: `var(--mantine-color-${shadeName}-${Math.max(primaryShade - 5, 0)})`,
    [`--mantine-color-${name}-subtle-hover`]: `var(--mantine-color-${name}-light-hover)`,
    [`--mantine-color-${name}-outline`]: `var(--mantine-color-${shadeName}-${Math.max(primaryShade - 4, 0)})`,
    [`--mantine-color-${name}-outline-hover`]: alpha(
      theme.colors[color][Math.max(primaryShade - 4, 0)],
      0.05
    ),
  };

  if (!withColorValues) {
    return dynamicVariables;
  }

  return {
    [`--mantine-color-${shadeName}-0`]: theme.colors[color][0],
    [`--mantine-color-${shadeName}-1`]: theme.colors[color][1],
    [`--mantine-color-${shadeName}-2`]: theme.colors[color][2],
    [`--mantine-color-${shadeName}-3`]: theme.colors[color][3],
    [`--mantine-color-${shadeName}-4`]: theme.colors[color][4],
    [`--mantine-color-${shadeName}-5`]: theme.colors[color][5],
    [`--mantine-color-${shadeName}-6`]: theme.colors[color][6],
    [`--mantine-color-${shadeName}-7`]: theme.colors[color][7],
    [`--mantine-color-${shadeName}-8`]: theme.colors[color][8],
    [`--mantine-color-${shadeName}-9`]: theme.colors[color][9],
    ...dynamicVariables,
  };
}

function assignSizeVariables(
  variables: Record<string, string>,
  sizes: Record<string, string>,
  name: string
) {
  keys(sizes).forEach((size) =>
    Object.assign(variables, { [`--mantine-${name}-${size}`]: sizes[size] })
  );
}

export const v8CssVariablesResolver: CSSVariablesResolver = (theme) => {
  const lightPrimaryShade = getPrimaryShade(theme, 'light');
  const primaryColorShadeName = getColorShadeName(theme.primaryColor);
  const defaultRadius =
    theme.defaultRadius in theme.radius
      ? theme.radius[theme.defaultRadius as 'xs']
      : rem(theme.defaultRadius);

  const result: ConvertCSSVariablesInput = {
    variables: {
      '--mantine-z-index-app': '100',
      '--mantine-z-index-modal': '200',
      '--mantine-z-index-popover': '300',
      '--mantine-z-index-overlay': '400',
      '--mantine-z-index-max': '9999',
      '--mantine-scale': theme.scale.toString(),
      '--mantine-cursor-type': theme.cursorType,
      '--mantine-disabled-opacity': theme.disabledOpacity.toString(),
      '--mantine-webkit-font-smoothing': theme.fontSmoothing ? 'antialiased' : 'unset',
      '--mantine-moz-font-smoothing': theme.fontSmoothing ? 'grayscale' : 'unset',
      '--mantine-color-white': theme.white,
      '--mantine-color-black': theme.black,
      '--mantine-line-height': theme.lineHeights.md,
      '--mantine-font-family': theme.fontFamily,
      '--mantine-font-family-monospace': theme.fontFamilyMonospace,
      '--mantine-font-family-headings': theme.headings.fontFamily,
      '--mantine-heading-font-weight': theme.headings.fontWeight,
      '--mantine-heading-text-wrap': theme.headings.textWrap,
      '--mantine-radius-default': defaultRadius,

      '--mantine-primary-color-filled': `var(--mantine-color-${theme.primaryColor}-filled)`,
      '--mantine-primary-color-filled-hover': `var(--mantine-color-${theme.primaryColor}-filled-hover)`,
      '--mantine-primary-color-light': `var(--mantine-color-${theme.primaryColor}-light)`,
      '--mantine-primary-color-light-hover': `var(--mantine-color-${theme.primaryColor}-light-hover)`,
      '--mantine-primary-color-light-color': `var(--mantine-color-${theme.primaryColor}-light-color)`,
      '--mantine-primary-color-subtle-hover': `var(--mantine-color-${theme.primaryColor}-subtle-hover)`,
      '--mantine-primary-color-subtle-color': `var(--mantine-color-${theme.primaryColor}-subtle-color)`,
      '--mantine-primary-color-text': `var(--mantine-color-${theme.primaryColor}-text)`,
    },
    light: {
      '--mantine-color-scheme': 'light',
      '--mantine-primary-color-contrast': getPrimaryContrastColor(theme, 'light'),
      '--mantine-color-bright': 'var(--mantine-color-black)',
      '--mantine-color-text': theme.black,
      '--mantine-color-body': theme.white,
      '--mantine-color-error': 'var(--mantine-color-red-6)',
      '--mantine-color-warning': 'var(--mantine-color-orange-8)',
      '--mantine-color-success': 'var(--mantine-color-teal-8)',
      '--mantine-color-placeholder': 'var(--mantine-color-gray-5)',
      '--mantine-color-anchor': `var(--mantine-color-${primaryColorShadeName}-${lightPrimaryShade})`,
      '--mantine-color-default': 'var(--mantine-color-white)',
      '--mantine-color-default-hover': 'var(--mantine-color-gray-0)',
      '--mantine-color-default-color': 'var(--mantine-color-black)',
      '--mantine-color-default-border': 'var(--mantine-color-gray-4)',
      '--mantine-color-border-input': 'var(--mantine-color-gray-4)',
      '--mantine-color-dimmed': 'var(--mantine-color-gray-6)',
    },
    dark: {
      '--mantine-color-scheme': 'dark',
      '--mantine-primary-color-contrast': getPrimaryContrastColor(theme, 'dark'),
      '--mantine-color-bright': 'var(--mantine-color-white)',
      '--mantine-color-text': 'var(--mantine-color-dark-0)',
      '--mantine-color-body': 'var(--mantine-color-dark-7)',
      '--mantine-color-error': 'var(--mantine-color-red-8)',
      '--mantine-color-warning': 'var(--mantine-color-yellow-5)',
      '--mantine-color-success': 'var(--mantine-color-teal-8)',
      '--mantine-color-placeholder': 'var(--mantine-color-dark-3)',
      '--mantine-color-anchor': `var(--mantine-color-${primaryColorShadeName}-4)`,
      '--mantine-color-default': 'var(--mantine-color-dark-6)',
      '--mantine-color-default-hover': 'var(--mantine-color-dark-5)',
      '--mantine-color-default-color': 'var(--mantine-color-white)',
      '--mantine-color-default-border': 'var(--mantine-color-dark-4)',
      '--mantine-color-border-input': 'var(--mantine-color-dark-4)',
      '--mantine-color-dimmed': 'var(--mantine-color-dark-2)',
    },
  };

  assignSizeVariables(result.variables, theme.breakpoints, 'breakpoint');
  assignSizeVariables(result.variables, theme.spacing, 'spacing');
  assignSizeVariables(result.variables, theme.fontSizes, 'font-size');
  assignSizeVariables(result.variables, theme.lineHeights, 'line-height');
  assignSizeVariables(result.variables, theme.shadows, 'shadow');
  assignSizeVariables(result.variables, theme.radius, 'radius');
  assignSizeVariables(result.variables, theme.fontWeights, 'font-weight');

  theme.colors[theme.primaryColor].forEach((_, index) => {
    result.variables[`--mantine-primary-color-${index}`] =
      `var(--mantine-color-${primaryColorShadeName}-${index})`;
  });

  keys(theme.colors).forEach((color) => {
    const value = theme.colors[color];

    if (isVirtualColor(value)) {
      Object.assign(
        result.light,
        getV8CSSColorVariables({
          theme,
          name: value.name,
          color: value.light,
          colorScheme: 'light',
          withColorValues: true,
        })
      );

      Object.assign(
        result.dark,
        getV8CSSColorVariables({
          theme,
          name: value.name,
          color: value.dark,
          colorScheme: 'dark',
          withColorValues: true,
        })
      );

      result.light[`--mantine-color-${value.name}-contrast`] = getVirtualColorContrast(
        value,
        theme,
        'light'
      );
      result.dark[`--mantine-color-${value.name}-contrast`] = getVirtualColorContrast(
        value,
        theme,
        'dark'
      );

      return;
    }

    value.forEach((shade, index) => {
      result.variables[`--mantine-color-${getColorShadeName(color)}-${index}`] = shade;
    });

    Object.assign(
      result.light,
      getV8CSSColorVariables({
        theme,
        color,
        colorScheme: 'light',
        withColorValues: false,
      })
    );

    Object.assign(
      result.dark,
      getV8CSSColorVariables({
        theme,
        color,
        colorScheme: 'dark',
        withColorValues: false,
      })
    );
  });

  const headings = theme.headings.sizes;

  keys(headings).forEach((heading) => {
    result.variables[`--mantine-${heading}-font-size`] = headings[heading].fontSize;
    result.variables[`--mantine-${heading}-line-height`] = headings[heading].lineHeight;
    result.variables[`--mantine-${heading}-font-weight`] =
      headings[heading].fontWeight || theme.headings.fontWeight;
  });

  return result;
};

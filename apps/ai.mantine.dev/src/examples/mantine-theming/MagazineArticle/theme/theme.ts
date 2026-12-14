/**
 * Margins theme.
 *
 * Base: the Low Tide preset from themes.mantine.dev (a long-read magazine theme), with
 * the brick red brand color pinned to the preset's primary shade (7), warm neutrals to
 * match a red brand, and a type system of three families:
 *
 * - Inter: neutral sans-serif for navigation, captions and controls (`fontFamily`)
 * - Playfair Display: high-contrast display serif for headlines (`headings.fontFamily`)
 * - Source Serif 4: a text serif with optical sizes made for long reading
 *   (`--margins-font-read`, used by the article body)
 *
 * Preview: https://themes.mantine.dev/?preset=low-tide&colors=brick:%23b4442a:7.97.40.10.55.0&primary=brick&shade-light=7&shade-dark=4&gray=warm&dark=warm&font=Inter&headings-font=Playfair%20Display&headings-weight=500
 */
import {
  ActionIcon,
  Anchor,
  Avatar,
  Badge,
  Button,
  createTheme,
  type CSSVariablesResolver,
  defaultCssVariablesResolver,
  Input,
  type MantineColorsTuple,
  Popover,
  rem,
  SegmentedControl,
  Table,
  TableOfContents,
  Title,
} from '@mantine/core';
import classes from './theme.module.css';

const CONTROL_HEIGHTS: Record<string, number> = { xs: 34, sm: 40, md: 46 };
const CONTROL_FONT_SIZES: Record<string, string> = {
  xs: 'var(--mantine-font-size-xs)',
  sm: 'var(--mantine-font-size-sm)',
  md: 'var(--mantine-font-size-sm)',
};

function sizeKey(size: unknown) {
  return typeof size === 'string' ? size : size === undefined ? 'sm' : '';
}

function controlHeight(size: unknown) {
  const height = CONTROL_HEIGHTS[sizeKey(size)];
  return height ? rem(height) : undefined;
}

const brick: MantineColorsTuple = [
  '#fff2ef',
  '#f7d9d2',
  '#edc1b5',
  '#e3a899',
  '#d9907e',
  '#cd7863',
  '#c15f47',
  '#b4442a',
  '#903d2a',
  '#6d3528',
];

const gray: MantineColorsTuple = [
  'oklch(0.98 0.003 65)',
  'oklch(0.96 0.004 65)',
  'oklch(0.93 0.006 65)',
  'oklch(0.89 0.008 65)',
  'oklch(0.84 0.01 65)',
  'oklch(0.74 0.012 65)',
  'oklch(0.61 0.012 65)',
  'oklch(0.47 0.012 65)',
  'oklch(0.38 0.011 65)',
  'oklch(0.3 0.01 65)',
];

const dark: MantineColorsTuple = [
  'oklch(0.83 0.012 65)',
  'oklch(0.74 0.012 65)',
  'oklch(0.65 0.012 65)',
  'oklch(0.5 0.012 65)',
  'oklch(0.4 0.012 65)',
  'oklch(0.32 0.012 65)',
  'oklch(0.28 0.012 65)',
  'oklch(0.24 0.012 65)',
  'oklch(0.2 0.012 65)',
  'oklch(0.17 0.012 65)',
];

export const FONT_SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const FONT_DISPLAY = "'Playfair Display', 'Times New Roman', Georgia, serif";
export const FONT_READ = "'Source Serif 4', Georgia, 'Times New Roman', serif";

export const theme = createTheme({
  primaryColor: 'brick',
  primaryShade: { light: 7, dark: 4 },
  autoContrast: true,
  luminanceThreshold: 0.3,
  black: '#1f1a17',
  colors: { brick, gray, dark },

  fontFamily: FONT_SANS,
  headings: {
    fontFamily: FONT_DISPLAY,
    fontWeight: '500',
    textWrap: 'balance',
    sizes: {
      h1: { fontSize: rem(60), lineHeight: '1.04' },
      h2: { fontSize: rem(32), lineHeight: '1.15' },
      h3: { fontSize: rem(23), lineHeight: '1.25' },
      h4: { fontSize: rem(19), lineHeight: '1.3' },
    },
  },
  fontSizes: {
    xs: rem(13),
    sm: rem(14),
    md: rem(15),
    lg: rem(17),
    xl: rem(19),
  },
  lineHeights: { xs: '1.4', sm: '1.45', md: '1.5', lg: '1.55', xl: '1.6' },
  fontWeights: { regular: '400', medium: '500', bold: '600' },

  defaultRadius: 'sm',
  radius: { xs: rem(4), sm: rem(6), md: rem(10), lg: rem(14), xl: rem(20) },
  spacing: {
    '2xs': rem(6),
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(24),
    xl: rem(40),
    '2xl': rem(48),
    '3xl': rem(56),
  },
  shadows: {
    md: '0 12px 32px -14px rgba(31, 26, 23, 0.3), 0 2px 6px rgba(31, 26, 23, 0.06)',
  },

  components: {
    Button: Button.extend({
      classNames: { root: classes.button },
      vars: (_, props) => ({
        root: {
          '--button-height': controlHeight(props.size),
          '--button-fz': CONTROL_FONT_SIZES[sizeKey(props.size)],
          '--button-padding-x': sizeKey(props.size) === 'xs' ? rem(12) : undefined,
        },
      }),
    }),

    ActionIcon: ActionIcon.extend({
      // Same height as the theme's sm buttons and inputs (40px)
      defaultProps: { variant: 'default', size: 40 },
    }),

    Input: Input.extend({
      classNames: { input: classes.input },
      vars: (_, props) => ({
        wrapper: {
          '--input-height': controlHeight(props.size),
          '--input-fz': 'var(--mantine-font-size-md)',
        },
      }),
    }),

    Title: Title.extend({ classNames: { root: classes.title } }),

    Anchor: Anchor.extend({
      defaultProps: { underline: 'always' },
      classNames: { root: classes.anchor },
    }),

    Avatar: Avatar.extend({
      defaultProps: { size: 40, radius: '50%' },
      classNames: { placeholder: classes.avatarPlaceholder },
    }),

    Badge: Badge.extend({ classNames: { label: classes.badgeLabel } }),

    SegmentedControl: SegmentedControl.extend({
      defaultProps: { radius: 'md' },
      classNames: { root: classes.segmented, label: classes.segmentedLabel },
      vars: () => ({
        root: {
          '--sc-shadow': '0 1px 2px rgba(31, 26, 23, 0.15)',
          '--sc-padding': `0 ${rem(10)}`,
        },
      }),
    }),

    TableOfContents: TableOfContents.extend({
      defaultProps: { size: 'sm' },
      classNames: { control: classes.tocControl },
    }),

    Table: Table.extend({
      defaultProps: {
        horizontalSpacing: 'md',
        verticalSpacing: 'sm',
        fz: 'sm',
      },
      classNames: { th: classes.th, caption: classes.caption, td: classes.td },
    }),

    Popover: Popover.extend({ defaultProps: { shadow: 'md', radius: 'md' } }),
  },
});

export const cssVariablesResolver: CSSVariablesResolver = (theme) => {
  const defaults = defaultCssVariablesResolver(theme);
  return {
    variables: {
      ...defaults.variables,
      '--margins-font-read': FONT_READ,
      '--margins-font-display': FONT_DISPLAY,
      '--margins-font-sans': FONT_SANS,
    },
    light: {
      ...defaults.light,
      '--mantine-color-text': 'var(--mantine-color-gray-9)',
      '--mantine-color-default-border': 'var(--mantine-color-gray-4)',
      '--margins-rule': 'var(--mantine-color-gray-9)',
    },
    dark: {
      ...defaults.dark,
      '--mantine-color-bright': '#f6f1ec',
      '--mantine-color-default-border': 'var(--mantine-color-dark-4)',
      '--margins-rule': 'var(--mantine-color-dark-1)',
    },
  };
};

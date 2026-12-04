import {
  ActionIcon,
  Button,
  Card,
  createTheme,
  Drawer,
  Modal,
  NavLink,
  rem,
  virtualColor,
  type MantineColorsTuple,
} from '@mantine/core';
import classes from './theme.module.css';

// Deep indigo #3730a3, pinned to shade 6 in the light scheme.
const atlasLight: MantineColorsTuple = [
  'oklch(0.97 0.0142 277.37)',
  'oklch(0.8747 0.0443 277.37)',
  'oklch(0.7795 0.0709 277.37)',
  'oklch(0.6842 0.0975 277.37)',
  'oklch(0.589 0.1241 277.37)',
  'oklch(0.4937 0.1507 277.37)',
  'oklch(0.3984 0.1773 277.37)',
  'oklch(0.339 0.1507 277.37)',
  'oklch(0.2795 0.1241 277.37)',
  'oklch(0.22 0.0975 277.37)',
];

// The same indigo, lifted so it reads on dark surfaces.
const atlasDark: MantineColorsTuple = [
  'oklch(0.97 0.0143 280.14)',
  'oklch(0.898 0.0481 280.14)',
  'oklch(0.826 0.077 280.14)',
  'oklch(0.7539 0.1059 280.14)',
  'oklch(0.6819 0.1348 280.14)',
  'oklch(0.6099 0.1637 280.14)',
  'oklch(0.5379 0.1926 280.14)',
  'oklch(0.4319 0.1637 280.14)',
  'oklch(0.326 0.1348 280.14)',
  'oklch(0.22 0.1059 280.14)',
];

// Coral #f97362, the accent for highlights only.
const coral: MantineColorsTuple = [
  'oklch(0.97 0.0147 29.23)',
  'oklch(0.9055 0.049 29.23)',
  'oklch(0.841 0.0876 29.23)',
  'oklch(0.7766 0.1298 29.23)',
  'oklch(0.7121 0.1675 29.23)',
  'oklch(0.6497 0.1525 29.23)',
  'oklch(0.5873 0.1374 29.23)',
  'oklch(0.5248 0.1223 29.23)',
  'oklch(0.4624 0.1072 29.23)',
  'oklch(0.4 0.0922 29.23)',
];

// Cool gray neutrals.
const gray: MantineColorsTuple = [
  'oklch(0.98 0.003 255)',
  'oklch(0.96 0.004 255)',
  'oklch(0.93 0.006 255)',
  'oklch(0.89 0.008 255)',
  'oklch(0.84 0.01 255)',
  'oklch(0.74 0.012 255)',
  'oklch(0.61 0.012 255)',
  'oklch(0.47 0.012 255)',
  'oklch(0.38 0.011 255)',
  'oklch(0.3 0.01 255)',
];

const dark: MantineColorsTuple = [
  'oklch(0.83 0.012 255)',
  'oklch(0.74 0.012 255)',
  'oklch(0.65 0.012 255)',
  'oklch(0.5 0.012 255)',
  'oklch(0.4 0.012 255)',
  'oklch(0.32 0.012 255)',
  'oklch(0.28 0.012 255)',
  'oklch(0.24 0.012 255)',
  'oklch(0.2 0.012 255)',
  'oklch(0.17 0.012 255)',
];

const fontStack = "Geist, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const theme = createTheme({
  colors: {
    'atlas-light': atlasLight,
    'atlas-dark': atlasDark,
    atlas: virtualColor({ name: 'atlas', light: 'atlas-light', dark: 'atlas-dark' }),
    coral,
    gray,
    dark,
  },
  primaryColor: 'atlas',
  primaryShade: { light: 6, dark: 6 },

  fontFamily: fontStack,
  headings: {
    fontFamily: fontStack,
    fontWeight: '700',
    textWrap: 'balance',
  },
  fontSizes: {
    xs: rem(12),
    sm: rem(13),
    md: rem(15),
    lg: rem(17),
    xl: rem(19),
  },
  lineHeights: {
    md: '1.6',
  },

  // Rounded: 12px corners on cards and inputs.
  defaultRadius: 'md',
  radius: {
    xs: rem(4),
    sm: rem(8),
    md: rem(12),
    lg: rem(16),
    xl: rem(24),
  },

  // Soft shadows instead of borders on cards.
  shadows: {
    xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 0.5px 2.3px -0.3px rgba(0, 0, 0, 0.07), 0 1px 4.5px -0.7px rgba(0, 0, 0, 0.07)',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 1px 4.5px -0.7px rgba(0, 0, 0, 0.07), 0 2px 9px -1.3px rgba(0, 0, 0, 0.07)',
    md: '0 1px 2.7px 0 rgba(0, 0, 0, 0.05), 0 2px 9px -1.3px rgba(0, 0, 0, 0.07), 0 4.1px 18px -2.7px rgba(0, 0, 0, 0.07)',
    lg: '0 1.6px 5.4px 0 rgba(0, 0, 0, 0.05), 0 4.1px 18px -2.7px rgba(0, 0, 0, 0.07), 0 8.1px 36px -5.4px rgba(0, 0, 0, 0.07)',
    xl: '0 2.7px 9px 0 rgba(0, 0, 0, 0.05), 0 6.8px 30px -4.5px rgba(0, 0, 0, 0.07), 0 13.5px 60px -9px rgba(0, 0, 0, 0.07)',
  },

  components: {
    // Pill-shaped buttons.
    Button: Button.extend({ defaultProps: { radius: 'xl' } }),
    ActionIcon: ActionIcon.extend({ defaultProps: { radius: 'xl' } }),
    Card: Card.extend({
      defaultProps: { shadow: 'sm', padding: 'md' },
      classNames: { root: classes.card },
    }),
    NavLink: NavLink.extend({ defaultProps: { variant: 'rail' } }),
    Modal: Modal.extend({ classNames: { title: classes.dialogTitle } }),
    Drawer: Drawer.extend({ classNames: { title: classes.dialogTitle } }),
  },
});

import {
  createTheme,
  Drawer,
  Modal,
  NavLink,
  virtualColor,
  type MantineColorsTuple,
} from '@mantine/core';
import classes from './theme.module.css';

// https://themes.mantine.dev/colors-generator/?color=0f766e&name=tide&dark=true&dark-color=2dd4bf
const tideLight: MantineColorsTuple = [
  'oklch(0.97 0.0086 186.39)',
  'oklch(0.9044 0.0197 186.39)',
  'oklch(0.8388 0.0307 186.39)',
  'oklch(0.7733 0.0418 186.39)',
  'oklch(0.7077 0.0529 186.39)',
  'oklch(0.6421 0.0639 186.39)',
  'oklch(0.5765 0.075 186.39)',
  'oklch(0.5109 0.0861 186.39)',
  'oklch(0.4555 0.0667 186.39)',
  'oklch(0.4 0.0473 186.39)',
];

const tideDark: MantineColorsTuple = [
  'oklch(0.97 0.0133 181.91)',
  'oklch(0.9082 0.053 181.91)',
  'oklch(0.8463 0.0928 181.91)',
  'oklch(0.7845 0.1325 181.91)',
  'oklch(0.7204 0.1226 181.91)',
  'oklch(0.6563 0.1126 181.91)',
  'oklch(0.5923 0.1027 181.91)',
  'oklch(0.5282 0.0928 181.91)',
  'oklch(0.4641 0.0828 181.91)',
  'oklch(0.4 0.0716 181.91)',
];

export const theme = createTheme({
  colors: {
    'tide-light': tideLight,
    'tide-dark': tideDark,
    tide: virtualColor({ name: 'tide', light: 'tide-light', dark: 'tide-dark' }),
  },
  primaryColor: 'tide',
  // Base shades of the generated palettes: #0f766e in light, #2dd4bf in dark
  primaryShade: { light: 7, dark: 3 },

  // https://themes.mantine.dev/typography/?font=Inter&headings-font=Fraunces&headings-weight=600
  fontFamily: 'var(--font-inter), sans-serif',
  headings: {
    fontFamily: 'var(--font-fraunces), Georgia, serif',
    fontWeight: '600',
  },

  components: {
    NavLink: NavLink.extend({ defaultProps: { variant: 'rail' } }),
    Modal: Modal.extend({ classNames: { title: classes.overlayTitle } }),
    Drawer: Drawer.extend({ classNames: { title: classes.overlayTitle } }),
  },
});

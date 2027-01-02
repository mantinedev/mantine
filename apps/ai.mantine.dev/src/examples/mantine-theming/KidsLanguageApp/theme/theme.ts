import {
  ActionIcon,
  Badge,
  Button,
  createTheme,
  Menu,
  Modal,
  NavLink,
  rem,
  SegmentedControl,
  Switch,
  TextInput,
  NumberInput,
  Tooltip,
  type CSSVariablesResolver,
  type MantineColorsTuple,
} from '@mantine/core';
import { TimeInput } from '@mantine/dates';
import classes from './theme.module.css';

// Generated with the themes.mantine.dev color generator from #ff7a1a, pinned to shade 6
const brand: MantineColorsTuple = [
  'oklch(0.97 0.0163 48.9)',
  'oklch(0.9289 0.04 48.9)',
  'oklch(0.8879 0.0652 48.9)',
  'oklch(0.8468 0.0923 48.9)',
  'oklch(0.8058 0.1214 48.9)',
  'oklch(0.7647 0.1528 48.9)',
  'oklch(0.7236 0.1867 48.9)',
  'oklch(0.6158 0.1587 48.9)',
  'oklch(0.5079 0.1307 48.9)',
  'oklch(0.4 0.1027 48.9)',
];

// Warm neutrals that match the orange brand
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

const font = "'Nunito Variable', 'Nunito', ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

export const theme = createTheme({
  colors: { brand, gray, dark },
  primaryColor: 'brand',
  primaryShade: { light: 6, dark: 6 },
  // #ff7a1a is a light orange: labels on it are dark, never white
  autoContrast: true,
  black: '#2a211c',
  fontFamily: font,
  fontSmoothing: true,
  fontWeights: { regular: '500', medium: '700', bold: '800' },
  fontSizes: {
    xs: rem(13),
    sm: rem(15),
    md: rem(17),
    lg: rem(19),
    xl: rem(22),
  },
  lineHeights: { xs: '1.4', sm: '1.45', md: '1.55', lg: '1.55', xl: '1.6' },
  headings: {
    fontFamily: font,
    fontWeight: '800',
    textWrap: 'balance',
    sizes: {
      h1: { fontSize: rem(36), lineHeight: '1.2' },
      h2: { fontSize: rem(28), lineHeight: '1.25' },
      h3: { fontSize: rem(22), lineHeight: '1.3' },
      h4: { fontSize: rem(19), lineHeight: '1.35' },
    },
  },
  radius: {
    xs: rem(6),
    sm: rem(10),
    md: rem(16),
    lg: rem(24),
    xl: rem(32),
  },
  defaultRadius: 'md',
  spacing: {
    xs: rem(10),
    sm: rem(14),
    md: rem(18),
    lg: rem(24),
    xl: rem(34),
  },
  shadows: {
    xs: '0 1px 2px 0 color-mix(in srgb, var(--mantine-primary-color-9) 12%, transparent), 0 1.3px 4.5px -1.1px color-mix(in srgb, var(--mantine-primary-color-9) 24%, transparent)',
    sm: '0 1px 2px 0 color-mix(in srgb, var(--mantine-primary-color-9) 12%, transparent), 0 2.7px 9px -2.2px color-mix(in srgb, var(--mantine-primary-color-9) 24%, transparent)',
    md: '0 1.1px 2.7px 0 color-mix(in srgb, var(--mantine-primary-color-9) 12%, transparent), 0 5.4px 18px -4.5px color-mix(in srgb, var(--mantine-primary-color-9) 24%, transparent)',
    lg: '0 2.2px 5.4px 0 color-mix(in srgb, var(--mantine-primary-color-9) 12%, transparent), 0 10.8px 36px -9px color-mix(in srgb, var(--mantine-primary-color-9) 24%, transparent)',
    xl: '0 3.6px 9px 0 color-mix(in srgb, var(--mantine-primary-color-9) 12%, transparent), 0 18px 60px -15px color-mix(in srgb, var(--mantine-primary-color-9) 24%, transparent)',
  },
  cursorType: 'pointer',
  components: {
    // Big tap targets for small fingers: 50px buttons, 44px icon buttons, md inputs
    Button: Button.extend({
      defaultProps: { size: 'lg', radius: 'xl' },
      classNames: { root: classes.button },
    }),
    ActionIcon: ActionIcon.extend({ defaultProps: { size: 'xl', radius: 'xl' } }),
    TextInput: TextInput.extend({ defaultProps: { size: 'md' } }),
    NumberInput: NumberInput.extend({ defaultProps: { size: 'md' } }),
    TimeInput: TimeInput.extend({ defaultProps: { size: 'md' } }),
    SegmentedControl: SegmentedControl.extend({ defaultProps: { size: 'md', radius: 'xl' } }),
    Switch: Switch.extend({ defaultProps: { size: 'md' } }),
    Badge: Badge.extend({ defaultProps: { radius: 'xl' } }),
    NavLink: NavLink.extend({
      defaultProps: { variant: 'rail' },
      classNames: { label: classes.navLabel },
    }),
    Menu: Menu.extend({ classNames: { item: classes.menuItem } }),
    Modal: Modal.extend({ classNames: { title: classes.modalTitle } }),
    Tooltip: Tooltip.extend({ defaultProps: { radius: 'sm' } }),
  },
});

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    // Orange text on white needs a darker shade to stay readable
    '--mantine-color-anchor': 'var(--mantine-color-brand-8)',
    '--mantine-color-brand-text': 'var(--mantine-color-brand-8)',
    '--mantine-color-orange-text': 'var(--mantine-color-orange-9)',
  },
  dark: {
    '--mantine-color-anchor': 'var(--mantine-color-brand-4)',
  },
});

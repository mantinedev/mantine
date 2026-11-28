import { createTheme, DEFAULT_THEME, virtualColor } from '@mantine/core';

export const theme = createTheme({
  fontFamilyMonospace: `Menlo, Monaco, ${DEFAULT_THEME.fontFamilyMonospace}`,
  colors: {
    virtual: virtualColor({ name: 'virtual', dark: 'pink', light: 'cyan' }),
    'ocean-blue': [
      'oklch(0.96 0.019 257.47)',
      'oklch(0.8969 0.0502 258.8)',
      'oklch(0.8339 0.0826 260.13)',
      'oklch(0.7708 0.1166 261.47)',
      'oklch(0.7077 0.1521 262.8)',
      'oklch(0.6447 0.1892 264.13)',
      'oklch(0.5816 0.228 265.47)',
      'oklch(0.5011 0.1748 266.8)',
      'oklch(0.4205 0.1216 268.13)',
      'oklch(0.34 0.0684 269.47)',
    ],
    'oklch-blue': [
      'oklch(96.27% 0.0217 238.66)',
      'oklch(92.66% 0.0429 240.01)',
      'oklch(86.02% 0.0827 241.66)',
      'oklch(78.2% 0.13 243.83)',
      'oklch(71.8% 0.1686 246.06)',
      'oklch(66.89% 0.1986 248.32)',
      'oklch(62.59% 0.2247 250.29)',
      'oklch(58.56% 0.2209 251.26)',
      'oklch(54.26% 0.2067 251.67)',
      'oklch(49.72% 0.1888 251.59)',
    ],
    coral: [
      'oklch(0.97 0.006 351.5)',
      'oklch(0.9251 0.033 351.5)',
      'oklch(0.8803 0.06 351.5)',
      'oklch(0.8045 0.0634 351.5)',
      'oklch(0.7288 0.0668 351.5)',
      'oklch(0.653 0.0703 351.5)',
      'oklch(0.5773 0.0737 351.5)',
      'oklch(0.5015 0.0771 351.5)',
      'oklch(0.4258 0.0806 351.5)',
      'oklch(0.35 0.084 351.5)',
    ],
  },
});

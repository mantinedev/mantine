import { colorsTuple, createTheme, virtualColor } from '@mantine/core';

export const theme = createTheme({
  colors: {
    contrast: virtualColor({ name: 'contrast', light: 'contrast-light', dark: 'contrast-dark' }),
    'contrast-light': colorsTuple('#000'),
    'contrast-dark': colorsTuple('#fff'),
  },
});

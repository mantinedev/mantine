import { Button, colorsTuple, MantineProvider, virtualColor } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const demoCode = `
import { Button } from '@mantine/core';

export function Demo() {
  return (
    <Button color="contrast">
      Button
    </Button>
  );
}
`;

const appCode = `
import { Button, colorsTuple, createTheme, MantineProvider, virtualColor } from '@mantine/core';
import { Demo } from './Demo';

const theme = createTheme({
  colors: {
    white: colorsTuple('#FFFFFF'),
    black: colorsTuple('#000000'),
    contrast: virtualColor({
      name: 'contrast',
      dark: 'white',
      light: 'black',
    }),
  },
});

function App() {
  return (
    <MantineProvider theme={theme}>
      <Demo />
    </MantineProvider>
  );
}
`;

function Demo() {
  return (
    <MantineProvider
      theme={{
        colors: {
          white: colorsTuple('#FFFFFF'),
          black: colorsTuple('#000000'),
          contrast: virtualColor({ name: 'contrast', dark: 'white', light: 'black' }),
        },
      }}
    >
      <Button color="contrast">Button</Button>
    </MantineProvider>
  );
}

export const virtualColorsAutoContrast: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code: [
    { fileName: 'App.tsx', code: appCode, language: 'tsx' },
    { fileName: 'Demo.tsx', code: demoCode, language: 'tsx' },
  ],
};

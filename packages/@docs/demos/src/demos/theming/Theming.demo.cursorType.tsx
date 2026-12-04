import { Checkbox, createTheme, MantineThemeProvider } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { MantineProvider, createTheme, Checkbox } from '@mantine/core';

const theme = createTheme({
  cursorType: 'default',
});

function Demo() {
  return (
    <>
      <Checkbox label="Pointer cursor" />

      <MantineProvider theme={theme}>
        <Checkbox label="Default cursor" mt="md" />
      </MantineProvider>
    </>
  );
}
`;

const theme = createTheme({
  cursorType: 'default',
});

function Demo() {
  return (
    <>
      <Checkbox label="Pointer cursor" />

      <MantineThemeProvider theme={theme}>
        <Checkbox
          label="Default cursor"
          mt="md"
          styles={{ input: { cursor: 'default' }, label: { cursor: 'default' } }}
        />
      </MantineThemeProvider>
    </>
  );
}

export const cursorType: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code,
};

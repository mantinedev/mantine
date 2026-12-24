import { localStorageColorSchemeManager, MantineProvider } from '@mantine/core';
import { Landing } from './components/Landing/Landing';
import { cssVariablesResolver, theme } from './theme/theme';

const colorSchemeManager = localStorageColorSchemeManager();

export function App() {
  return (
    <MantineProvider
      theme={theme}
      cssVariablesResolver={cssVariablesResolver}
      colorSchemeManager={colorSchemeManager}
      defaultColorScheme="light"
    >
      <Landing />
    </MantineProvider>
  );
}

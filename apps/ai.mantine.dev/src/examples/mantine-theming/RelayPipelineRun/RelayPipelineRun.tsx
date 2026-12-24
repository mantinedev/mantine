import '@mantine/core/styles.css';
import '@mantine/data-grid/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';

import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { App } from './App';
import { cssVariablesResolver, theme } from './theme/theme';

export function RelayPipelineRun() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Geist:wght@600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
        rel="stylesheet"
        precedence="default"
      />
      <MantineProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
        defaultColorScheme="auto"
      >
        <Notifications position="bottom-right" />
        <App />
      </MantineProvider>
    </>
  );
}

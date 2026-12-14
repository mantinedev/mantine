import '@mantine/core/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';

import { useState } from 'react';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { App } from './App';
import { RouterProvider } from './lib/router';
import { theme } from './theme/theme';
import './global.css';

const FONT_VARIABLES = ":root { --font-inter: 'Inter'; --font-fraunces: 'Fraunces'; }";

export function PodcastShowSettings() {
  const [now] = useState(() => Date.now());

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Inter:wght@400..700&display=swap"
        rel="stylesheet"
        precedence="default"
      />
      <style href="podcast-show-settings-fonts" precedence="default">
        {FONT_VARIABLES}
      </style>
      <MantineProvider theme={theme} defaultColorScheme="dark">
        <Notifications position="top-right" />
        <RouterProvider initialPath="/settings">
          <App now={now} />
        </RouterProvider>
      </MantineProvider>
    </>
  );
}

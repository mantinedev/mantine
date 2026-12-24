import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/data-grid/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';

import 'dayjs/locale/en-gb';
import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { Notifications } from '@mantine/notifications';
import { App } from './App';
import { cssVariablesResolver, theme } from './theme/theme';
import './global.css';

export function RoasteryOrders() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap"
        rel="stylesheet"
        precedence="default"
      />
      <MantineProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
        defaultColorScheme="auto"
      >
        <DatesProvider settings={{ locale: 'en-gb', firstDayOfWeek: 1, weekendDays: [0] }}>
          <Notifications position="bottom-right" />
          <App />
        </DatesProvider>
      </MantineProvider>
    </>
  );
}

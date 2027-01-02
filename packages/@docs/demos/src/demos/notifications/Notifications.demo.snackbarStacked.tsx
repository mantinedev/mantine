import { CheckIcon } from '@phosphor-icons/react';
import { Button, Group, ThemeIcon } from '@mantine/core';
import { createNotificationsStore, Notifications, notifications } from '@mantine/notifications';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { CheckIcon } from '@phosphor-icons/react';
import { Button, Group, ThemeIcon } from '@mantine/core';
import { createNotificationsStore, Notifications, notifications } from '@mantine/notifications';

const store = createNotificationsStore();

function Demo() {
  return (
    <>
      <Notifications store={store} presentation="snackbar" layout="stacked" />
      <Group justify="center">
        <Button
          onClick={() =>
            notifications.show(
              {
                message: 'Note saved',
                icon: (
                  <ThemeIcon color="teal" radius="xl" size="sm">
                    <CheckIcon size={14} />
                  </ThemeIcon>
                ),
              },
              store
            )
          }
        >
          Add snackbar
        </Button>
      </Group>
    </>
  );
}`;

const store = createNotificationsStore();

function Demo() {
  return (
    <>
      <Notifications store={store} presentation="snackbar" layout="stacked" />
      <Group justify="center">
        <Button
          onClick={() =>
            notifications.show(
              {
                message: 'Note saved',
                icon: (
                  <ThemeIcon color="teal" radius="xl" size="sm">
                    <CheckIcon size={14} />
                  </ThemeIcon>
                ),
              },
              store
            )
          }
        >
          Add snackbar
        </Button>
      </Group>
    </>
  );
}

export const snackbarStacked: MantineDemo = {
  type: 'code',
  code,
  component: Demo,
  defaultExpanded: false,
};

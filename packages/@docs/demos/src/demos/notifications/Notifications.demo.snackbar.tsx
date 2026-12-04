import { CheckIcon, XIcon } from '@phosphor-icons/react';
import { Button, Group, ThemeIcon } from '@mantine/core';
import { createNotificationsStore, Notifications, notifications } from '@mantine/notifications';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { CheckIcon, XIcon } from '@phosphor-icons/react';
import { Button, Group, ThemeIcon } from '@mantine/core';
import { createNotificationsStore, Notifications, notifications } from '@mantine/notifications';

const store = createNotificationsStore();

function Demo() {
  return (
    <>
      <Notifications store={store} presentation="snackbar" />
      <Group justify="center">
        <Button onClick={() => notifications.show({ message: 'Note added', icon: '✓' }, store)}>
          Add note
        </Button>
        <Button
          color="red"
          onClick={() =>
            notifications.show(
              {
                message: 'Could not save note',
                icon: (
                  <ThemeIcon color="red" radius="xl" size="sm">
                    <XIcon size={14} />
                  </ThemeIcon>
                ),
              },
              store
            )
          }
        >
          Danger
        </Button>
        <Button
          color="teal"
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
          Success
        </Button>
      </Group>
    </>
  );
}`;

const store = createNotificationsStore();

function Demo() {
  return (
    <>
      <Notifications store={store} presentation="snackbar" />
      <Group justify="center">
        <Button onClick={() => notifications.show({ message: 'Note added', icon: '✓' }, store)}>
          Add note
        </Button>
        <Button
          color="red"
          onClick={() =>
            notifications.show(
              {
                message: 'Could not save note',
                icon: (
                  <ThemeIcon color="red" radius="xl" size="sm">
                    <XIcon size={14} />
                  </ThemeIcon>
                ),
              },
              store
            )
          }
        >
          Danger
        </Button>
        <Button
          color="teal"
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
          Success
        </Button>
      </Group>
    </>
  );
}

export const snackbar: MantineDemo = {
  type: 'code',
  code,
  component: Demo,
  defaultExpanded: false,
};

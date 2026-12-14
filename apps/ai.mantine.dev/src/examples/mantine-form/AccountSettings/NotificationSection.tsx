import { Checkbox, Group, Select, Stack, Table, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { CHANNELS, DAYS, EVENTS, saveSettings } from './data';
import { SaveBar, Section } from './Section';
import type { NotificationValues } from './types';

export function NotificationSection({
  initial,
  onDirtyChange,
}: {
  initial: NotificationValues;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const form = useForm<NotificationValues>({ name: 'notifications', initialValues: initial });
  const channels = form.useWatchValue('channels');
  const digestOn = Object.values(channels.weeklyDigest).some(Boolean);
  const dirty = form.useDirty();
  onDirtyChange(dirty);

  async function submit(values: NotificationValues) {
    const saved = await saveSettings(values);
    form.setInitialValues(saved);
    form.resetDirty(saved);
    notifications.show({
      title: 'Notifications saved',
      message: 'Your preferences are up to date.',
    });
  }

  return (
    <Section title="Notifications" description="Choose how you hear about workspace activity.">
      <form onSubmit={form.onSubmit(submit)}>
        <Stack gap="md">
          {digestOn && (
            <Group>
              <Select
                label="Digest day"
                placeholder="Digest day"
                data={DAYS}
                allowDeselect={false}
                {...form.getInputProps('digestDay')}
              />
            </Group>
          )}
          <Table.ScrollContainer minWidth={470}>
            <Table verticalSpacing="sm" aria-label="Notification channels">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th scope="col">Event</Table.Th>
                  {CHANNELS.map((channel) => (
                    <Table.Th scope="col" key={channel}>
                      <Text tt="capitalize" size="sm">
                        {channel}
                      </Text>
                    </Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {EVENTS.map(([key, label]) => (
                  <Table.Tr key={key}>
                    <Table.Th scope="row">{label}</Table.Th>
                    {CHANNELS.map((channel) => (
                      <Table.Td key={channel}>
                        <Checkbox
                          aria-label={`${label} by ${channel}`}
                          disabled={key === 'securityAlerts' && channel === 'email'}
                          {...form.getInputProps(`channels.${key}.${channel}`, {
                            type: 'checkbox',
                          })}
                        />
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
          {dirty && <SaveBar saving={form.submitting} onCancel={form.reset} />}
        </Stack>
      </form>
    </Section>
  );
}

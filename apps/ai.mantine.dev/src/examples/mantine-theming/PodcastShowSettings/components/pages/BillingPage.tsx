'use client';

import dayjs from 'dayjs';
import { Badge, Button, Container, Group, Stack, Text, Title, Surface } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { formatDate } from '../../lib/format';
import { useAppState } from '../AppState/AppStateProvider';
import { PageHeader } from '../PageHeader/PageHeader';

export function BillingPage() {
  const { now, shows } = useAppState();
  const renewal = dayjs(now).add(23, 'day').toDate();

  return (
    <Container size="sm" px={0}>
      <PageHeader title="Billing" description="Your plan and payment details" />
      <Surface withBorder p="lg">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Stack gap={4}>
            <Group gap="xs">
              <Title order={2} fz="h4">
                Creator plan
              </Title>
              <Badge variant="default" size="sm">
                Monthly
              </Badge>
            </Group>
            <Text size="sm">
              {shows.length} of 5 shows · renews on {formatDate(renewal)} for $24
            </Text>
          </Stack>
          <Button
            variant="default"
            onClick={() =>
              notifications.show({
                title: 'Plans',
                message: 'Plan changes are not part of this demo.',
              })
            }
          >
            Change plan
          </Button>
        </Group>
      </Surface>
    </Container>
  );
}

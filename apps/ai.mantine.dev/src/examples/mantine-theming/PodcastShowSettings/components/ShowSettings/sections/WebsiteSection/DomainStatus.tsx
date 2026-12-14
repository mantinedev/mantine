'use client';

import { useState } from 'react';
import { IconRefresh } from '@tabler/icons-react';
import { Badge, Button, Group, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { formatDate, formatRelative, wait } from '../../../../lib/format';
import type { CustomDomain } from '../../../../lib/mock-data';
import { useAppState } from '../../../AppState/AppStateProvider';
import classes from './DomainStatus.module.css';

export function DomainStatus({ showId, domain }: { showId: string; domain: CustomDomain }) {
  const { now, updateSettings } = useAppState();
  const [checking, setChecking] = useState(false);
  const verified = domain.status === 'verified';

  const checkAgain = async () => {
    setChecking(true);
    await wait(3000);
    setChecking(false);
    updateSettings(showId, (settings) => ({
      ...settings,
      domain: settings.domain && {
        ...settings.domain,
        status: 'verified',
        lastChecked: new Date(),
      },
    }));
    notifications.show({
      color: 'green',
      title: 'Domain verified',
      message: `The show website now opens at ${domain.name}.`,
    });
  };

  return (
    <div className={classes.root} aria-live="polite">
      <div className={classes.texts}>
        <Group gap="xs">
          <Text size="sm" fw={600}>
            Verification
          </Text>
          {verified ? (
            <Badge variant="dot" color="green" size="sm">
              Verified
            </Badge>
          ) : (
            <Badge variant="dot" color="yellow" size="sm">
              Pending
            </Badge>
          )}
        </Group>
        <Text size="xs" mt={4}>
          {verified
            ? `${domain.name} points to Tidecast. Verified on ${formatDate(domain.lastChecked)}.`
            : `Waiting for the DNS records since ${formatDate(domain.since)}. Last checked ${formatRelative(domain.lastChecked, now)}.`}
        </Text>
      </div>
      {!verified && (
        <Button
          variant="default"
          leftSection={<IconRefresh size={16} />}
          loading={checking}
          onClick={checkAgain}
          className={classes.button}
        >
          Check again
        </Button>
      )}
    </div>
  );
}

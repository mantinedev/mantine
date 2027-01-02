'use client';

import { useState } from 'react';
import { IconExternalLink } from '@tabler/icons-react';
import { Badge, Button, Text, ThemeIcon } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { PLATFORMS } from '../../../../lib/constants';
import { formatDate, formatRelative, wait } from '../../../../lib/format';
import type { Distribution } from '../../../../lib/mock-data';
import { useAppState } from '../../../AppState/AppStateProvider';
import { useConfirm } from '../../../ConfirmModal/useConfirm';
import classes from './PlatformRow.module.css';

interface PlatformRowProps {
  showId: string;
  showTitle: string;
  distribution: Distribution;
}

export function PlatformRow({ showId, showTitle, distribution }: PlatformRowProps) {
  const { now, updateSettings } = useAppState();
  const confirm = useConfirm();
  const [checking, setChecking] = useState(false);
  const platform = PLATFORMS[distribution.platform];

  const checkReview = async () => {
    setChecking(true);
    await wait(1500);
    setChecking(false);
    if (distribution.status === 'pending') {
      notifications.show({
        title: `${platform.name} is still reviewing the show`,
        message: `Submitted ${formatRelative(distribution.since, now)}. Reviews usually take up to 5 days.`,
      });
    }
  };

  const connect = async () => {
    const confirmed = await confirm({
      title: `Connect ${platform.name}`,
      message: `Tidecast sends the RSS feed of ${showTitle} to ${platform.name}. The show appears there after their review, usually within a few days.`,
      confirmLabel: 'Submit feed',
    });
    if (!confirmed) {
      return;
    }
    updateSettings(showId, (settings) => ({
      ...settings,
      distribution: settings.distribution.map((item) =>
        item.platform === distribution.platform
          ? { platform: item.platform, status: 'pending', since: new Date() }
          : item
      ),
    }));
    notifications.show({
      title: `Feed submitted to ${platform.name}`,
      message: 'We will let you know when the review is done.',
    });
  };

  return (
    <div className={classes.row}>
      <ThemeIcon variant="default" size="lg" className={classes.icon}>
        <platform.icon size={18} />
      </ThemeIcon>
      <div className={classes.texts}>
        <div className={classes.nameLine}>
          <Text size="sm" className={classes.name}>
            {platform.name}
          </Text>
          {distribution.status === 'connected' && (
            <Badge variant="dot" color="green" size="sm">
              Connected
            </Badge>
          )}
          {distribution.status === 'pending' && (
            <Badge variant="dot" color="yellow" size="sm">
              In review
            </Badge>
          )}
          {distribution.status === 'not-connected' && (
            <Badge variant="default" size="sm">
              Not connected
            </Badge>
          )}
        </div>
        <Text size="xs">
          {distribution.status === 'connected' && (
            <>Listed since {formatDate(distribution.since)}</>
          )}
          {distribution.status === 'pending' && (
            <>Pending review since {formatDate(distribution.since)}</>
          )}
          {distribution.status === 'not-connected' && <>Not listed yet</>}
        </Text>
      </div>
      <div className={classes.action}>
        {distribution.status === 'connected' && (
          <Button
            variant="default"
            component="a"
            href={distribution.listingUrl}
            target="_blank"
            rel="noreferrer"
            rightSection={<IconExternalLink size={16} />}
            aria-label={`Open listing on ${platform.name}`}
          >
            Open listing
          </Button>
        )}
        {distribution.status === 'pending' && (
          <Button variant="default" loading={checking} onClick={checkReview}>
            Check review
          </Button>
        )}
        {distribution.status === 'not-connected' && (
          <Button variant="default" onClick={connect}>
            Connect
          </Button>
        )}
      </div>
    </div>
  );
}

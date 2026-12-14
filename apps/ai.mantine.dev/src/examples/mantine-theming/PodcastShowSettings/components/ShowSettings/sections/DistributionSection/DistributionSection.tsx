'use client';

import { Fragment } from 'react';
import { IconRss } from '@tabler/icons-react';
import { Divider, Stack, TextInput } from '@mantine/core';
import { useAppState } from '../../../AppState/AppStateProvider';
import { CopyAction } from '../../CopyAction';
import { SettingsSection } from '../../SettingsSection';
import { PlatformRow } from './PlatformRow';

export function DistributionSection({ showId }: { showId: string }) {
  const { getSettings } = useAppState();
  const settings = getSettings(showId);

  return (
    <SettingsSection
      id="distribution"
      title="Distribution"
      description="Where listeners find the show. Platforms read new episodes from the RSS feed."
    >
      <Stack gap="lg">
        <TextInput
          label="RSS feed URL"
          description="Paste it into any podcast app or directory that is not listed below"
          value={settings.rssUrl}
          readOnly
          leftSection={<IconRss size={16} />}
          rightSection={<CopyAction value={settings.rssUrl} label="Copy RSS feed URL" />}
          rightSectionPointerEvents="all"
        />
        <div>
          {settings.distribution.map((item, index) => (
            <Fragment key={item.platform}>
              {index > 0 && <Divider />}
              <PlatformRow showId={showId} showTitle={settings.title} distribution={item} />
            </Fragment>
          ))}
        </div>
      </Stack>
    </SettingsSection>
  );
}

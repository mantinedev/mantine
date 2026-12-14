'use client';

import { IconWorld } from '@tabler/icons-react';
import { Stack, Text, TextInput } from '@mantine/core';
import { getDnsRecords } from '../../../../lib/mock-data';
import { useAppState } from '../../../AppState/AppStateProvider';
import { SettingsSection } from '../../SettingsSection';
import type { SettingsFormType } from '../../types';
import { DnsRecordCard } from './DnsRecordCard';
import { DomainStatus } from './DomainStatus';

export function WebsiteSection({ form, showId }: { form: SettingsFormType; showId: string }) {
  const { getSettings } = useAppState();
  const saved = getSettings(showId).domain;
  const domain = form.useWatchValue('website.domain').trim().toLowerCase();
  const domainChanged = domain !== (saved?.name ?? '');
  const records = domain ? getDnsRecords(domain, showId) : [];

  return (
    <SettingsSection
      id="website"
      title="Website"
      description="Every show gets a website with its episodes and a player. Serve it from a domain you own."
    >
      <Stack gap="lg">
        <TextInput
          label="Custom domain"
          description="A subdomain works best, like listen.yourshow.com"
          placeholder="listen.yourshow.com"
          leftSection={<IconWorld size={16} />}
          {...form.getInputProps('website.domain')}
        />

        {records.length > 0 && (
          <div>
            <Text size="sm" fw={600}>
              DNS records
            </Text>
            <Text size="xs" mb="sm">
              Add both records at your domain registrar or DNS provider. Changes can take up to an
              hour to spread.
            </Text>
            <Stack gap="sm">
              {records.map((record) => (
                <DnsRecordCard key={record.type} record={record} />
              ))}
            </Stack>
          </div>
        )}

        {saved && !domainChanged && <DomainStatus showId={showId} domain={saved} />}
        {domain && domainChanged && (
          <Text size="sm">
            Save your changes, then add the records above. We check the domain right after saving.
          </Text>
        )}
      </Stack>
    </SettingsSection>
  );
}

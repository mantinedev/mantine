import { useEffect, useRef, useState } from 'react';
import { Container, Stack, Text, Title } from '@mantine/core';
import { BillingSection } from './BillingSection';
import { DangerSection } from './DangerSection';
import { loadSettings } from './data';
import { NotificationSection } from './NotificationSection';
import { OrganizationSection } from './OrganizationSection';
import { ProfileSection } from './ProfileSection';
import { SectionLoading } from './Section';
import type { Address, Settings } from './types';

export function AccountSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [organizationName, setOrganizationName] = useState('');
  const dirty = useRef<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    loadSettings().then((value) => {
      if (mounted) {
        setSettings(value);
        setAddress(value.organization.address);
        setOrganizationName(value.organization.name);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    function beforeUnload(event: BeforeUnloadEvent) {
      if (Object.values(dirty.current).some(Boolean)) {
        event.preventDefault();
      }
    }
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, []);

  const onDirtyChange = (key: string) => (value: boolean) => {
    dirty.current[key] = value;
  };

  return (
    <Container size="md" py={{ base: 'lg', sm: 'xl' }}>
      <Stack gap="xl">
        <div>
          <Title order={1}>Account settings</Title>
          <Text size="sm">Manage your profile, workspace and billing preferences.</Text>
        </div>
        {settings && address ? (
          <>
            <ProfileSection initial={settings.profile} onDirtyChange={onDirtyChange('profile')} />
            <OrganizationSection
              initial={settings.organization}
              onAddressChange={setAddress}
              onNameSaved={setOrganizationName}
              onDirtyChange={onDirtyChange('organization')}
            />
            <BillingSection
              initial={settings.billing}
              organizationAddress={address}
              onDirtyChange={onDirtyChange('billing')}
            />
            <NotificationSection
              initial={settings.notifications}
              onDirtyChange={onDirtyChange('notifications')}
            />
            <DangerSection organizationName={organizationName} />
          </>
        ) : (
          <>
            {['Profile', 'Organization', 'Billing', 'Notifications', 'Danger zone'].map((title) => (
              <SectionLoading
                key={title}
                title={title}
                description={`Loading ${title.toLowerCase()} settings…`}
              />
            ))}
          </>
        )}
      </Stack>
    </Container>
  );
}

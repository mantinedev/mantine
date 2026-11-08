import { Surface, Text, Title } from '@mantine/core';
import { sectionId, type SectionKey } from './types';

interface SettingsSectionProps {
  id: SectionKey;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function SettingsSection({ id, title, description, children }: SettingsSectionProps) {
  return (
    <section aria-labelledby={sectionId(id)}>
      <Title order={2} fz="h3" id={sectionId(id)} data-settings-heading>
        {title}
      </Title>
      <Text size="sm" mt={4}>
        {description}
      </Text>
      <Surface withBorder p={{ base: 'md', sm: 'lg' }} mt="md">
        {children}
      </Surface>
    </section>
  );
}

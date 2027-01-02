import type { ReactNode } from 'react';
import { Button, Group, Paper, Skeleton, Stack, Text, Title } from '@mantine/core';

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Paper component="section" aria-label={title} withBorder p="lg" radius="md">
      <Stack gap="lg">
        <div>
          <Title order={2} size="h3">
            {title}
          </Title>
          <Text size="sm">{description}</Text>
        </div>
        {children}
      </Stack>
    </Paper>
  );
}

export function SectionLoading({ title, description }: { title: string; description: string }) {
  return (
    <Section title={title} description={description}>
      <Stack gap="sm" aria-label={`Loading ${title.toLowerCase()}`}>
        <Skeleton height={14} width="25%" />
        <Skeleton height={36} />
        <Skeleton height={14} width="25%" />
        <Skeleton height={36} />
      </Stack>
    </Section>
  );
}

export function SaveBar({ saving, onCancel }: { saving: boolean; onCancel: () => void }) {
  return (
    <Group justify="space-between" align="center" mt="xs">
      <Text size="sm">Unsaved changes</Text>
      <Group gap="xs">
        <Button variant="default" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          Save changes
        </Button>
      </Group>
    </Group>
  );
}

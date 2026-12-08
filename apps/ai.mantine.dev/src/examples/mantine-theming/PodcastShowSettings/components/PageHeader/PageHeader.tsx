import { Stack, Text, Title } from '@mantine/core';

export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <Stack gap={4} mb="lg">
      <Title order={1} fz="h2">
        {title}
      </Title>
      <Text size="sm">{description}</Text>
    </Stack>
  );
}

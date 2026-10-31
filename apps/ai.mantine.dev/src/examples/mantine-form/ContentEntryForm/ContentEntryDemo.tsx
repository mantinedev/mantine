import { useState } from 'react';
import { Select, Stack, Title } from '@mantine/core';
import { ContentEntryForm } from './ContentEntryForm';
import { MODELS } from './models';

export function ContentEntryDemo() {
  const [modelKey, setModelKey] = useState(MODELS[0].key);
  const model = MODELS.find((item) => item.key === modelKey)!;

  return (
    <Stack gap="lg">
      <Title order={2}>Create content entry</Title>
      <Select
        label="Content model"
        placeholder="Choose a model"
        data={MODELS.map((item) => ({ label: item.name, value: item.key }))}
        value={modelKey}
        onChange={(value) => value && setModelKey(String(value))}
      />
      <ContentEntryForm model={model} />
    </Stack>
  );
}

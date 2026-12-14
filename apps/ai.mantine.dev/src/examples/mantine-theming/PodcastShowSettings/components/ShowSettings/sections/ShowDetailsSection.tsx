'use client';

import { Checkbox, Select, SimpleGrid, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { DESCRIPTION_LIMIT, LANGUAGES } from '../../../lib/constants';
import { SettingsSection } from '../SettingsSection';
import type { SettingsFormType } from '../types';

export function ShowDetailsSection({ form }: { form: SettingsFormType }) {
  const description = form.useWatchValue('details.description');

  return (
    <SettingsSection
      id="details"
      title="Show details"
      description="How the show is listed in podcast apps and in the RSS feed."
    >
      <Stack>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput
            label="Title"
            placeholder="Title"
            withAsterisk
            {...form.getInputProps('details.title')}
          />
          <TextInput
            label="Author"
            placeholder="Author"
            withAsterisk
            {...form.getInputProps('details.author')}
          />
          <Select
            label="Language"
            placeholder="Search languages"
            data={LANGUAGES}
            searchable
            nothingFoundMessage="No matching languages"
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps('details.language')}
          />
          <TextInput
            label="Owner email"
            placeholder="you@example.com"
            type="email"
            withAsterisk
            {...form.getInputProps('details.ownerEmail')}
          />
        </SimpleGrid>
        <TextInput
          label="Copyright"
          placeholder="© 2026 Your name"
          {...form.getInputProps('details.copyright')}
        />
        <Checkbox
          label="Contains explicit content"
          description="Podcast apps mark the show as explicit and hide it from listeners who filter explicit shows"
          {...form.getInputProps('details.explicit', { type: 'checkbox' })}
        />
        <Textarea
          label="Description"
          placeholder="What the show is about, who hosts it and how often new episodes come out"
          withAsterisk
          autosize
          minRows={4}
          maxRows={12}
          maxLength={DESCRIPTION_LIMIT}
          bottomSection={
            <Text
              size="xs"
              ta="right"
              c={description.length >= DESCRIPTION_LIMIT ? 'red' : undefined}
            >
              {description.length.toLocaleString('en-US')}/
              {DESCRIPTION_LIMIT.toLocaleString('en-US')}
            </Text>
          }
          {...form.getInputProps('details.description')}
        />
      </Stack>
    </SettingsSection>
  );
}

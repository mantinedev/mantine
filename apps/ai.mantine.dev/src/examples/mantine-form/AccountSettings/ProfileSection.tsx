import { SimpleGrid, Select, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { LANGUAGES, saveSettings, TIMEZONES } from './data';
import { SaveBar, Section } from './Section';
import type { ProfileValues } from './types';
import { profileRules } from './validation';

export function ProfileSection({
  initial,
  onDirtyChange,
}: {
  initial: ProfileValues;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const form = useForm<ProfileValues>({
    name: 'profile',
    initialValues: initial,
    validate: profileRules,
  });
  const dirty = form.useDirty();
  const bio = form.useWatchValue('bio');
  onDirtyChange(dirty);

  async function submit(values: ProfileValues) {
    await saveSettings(values);
    if (values.email.toLowerCase() === 'taken@example.com') {
      form.setFieldError('email', 'This email is already in use');
      form.focusInput('email');
      return;
    }
    form.setInitialValues(values);
    form.resetDirty(values);
    notifications.show({ title: 'Profile saved', message: 'Your profile is up to date.' });
  }

  return (
    <Section title="Profile" description="Your identity and preferences across the workspace.">
      <form
        noValidate
        onSubmit={form.onSubmit(submit, (errors) => form.focusInput(Object.keys(errors)[0]))}
      >
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Full name"
              placeholder="Full name"
              withAsterisk
              {...form.getInputProps('fullName')}
            />
            <TextInput
              label="Display name"
              placeholder="Display name"
              {...form.getInputProps('displayName')}
            />
            <TextInput
              label="Email"
              type="email"
              placeholder="you@example.com"
              withAsterisk
              {...form.getInputProps('email')}
            />
            <TextInput
              label="Job title"
              placeholder="Job title"
              {...form.getInputProps('jobTitle')}
            />
            <Select
              label="Language"
              placeholder="Language"
              data={LANGUAGES}
              {...form.getInputProps('language')}
            />
            <Select
              label="Timezone"
              placeholder="Timezone"
              data={TIMEZONES}
              {...form.getInputProps('timezone')}
            />
          </SimpleGrid>
          <Textarea
            label="Bio"
            placeholder="A little about yourself"
            autosize
            minRows={3}
            maxRows={6}
            bottomSection={<Text size="xs">{bio.length}/200</Text>}
            {...form.getInputProps('bio')}
          />
          {dirty && <SaveBar saving={form.submitting} onCancel={form.reset} />}
        </Stack>
      </form>
    </Section>
  );
}

import { SimpleGrid, Stack, TextInput, PhoneInput } from '@mantine/core';
import type { ApplicationForm } from './types';

export function PersonalStep({ form }: { form: ApplicationForm }) {
  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <TextInput
          label="First name"
          placeholder="First name"
          autoComplete="given-name"
          withAsterisk
          {...form.getInputProps('firstName')}
        />
        <TextInput
          label="Last name"
          placeholder="Last name"
          autoComplete="family-name"
          withAsterisk
          {...form.getInputProps('lastName')}
        />
      </SimpleGrid>
      <TextInput
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        withAsterisk
        {...form.getInputProps('email')}
      />
      <PhoneInput
        label="Phone number"
        placeholder="Phone number"
        defaultCountry="US"
        autoComplete="tel"
        {...form.getInputProps('phone')}
      />
      <TextInput
        label="LinkedIn URL"
        type="url"
        placeholder="https://linkedin.com/in/you"
        autoComplete="url"
        {...form.getInputProps('linkedin')}
      />
    </Stack>
  );
}

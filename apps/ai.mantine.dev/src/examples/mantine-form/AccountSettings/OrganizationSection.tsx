import { SimpleGrid, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { AddressFields } from './AddressFields';
import { saveSettings } from './data';
import { SaveBar, Section } from './Section';
import type { Address, OrganizationValues } from './types';
import { organizationRules } from './validation';

export function OrganizationSection({
  initial,
  onAddressChange,
  onDirtyChange,
  onNameSaved,
}: {
  initial: OrganizationValues;
  onAddressChange: (value: Address) => void;
  onDirtyChange: (dirty: boolean) => void;
  onNameSaved: (name: string) => void;
}) {
  const form = useForm<OrganizationValues>({
    name: 'organization',
    initialValues: initial,
    validate: organizationRules,
    onValuesChange: (values) => onAddressChange(values.address),
  });
  const dirty = form.useDirty();
  onDirtyChange(dirty);

  async function submit(values: OrganizationValues) {
    const saved = await saveSettings(values);
    form.setInitialValues(saved);
    form.resetDirty(saved);
    onNameSaved(saved.name);
    notifications.show({ title: 'Organization saved', message: 'Your changes are up to date.' });
  }

  return (
    <Section title="Organization" description="Company details used throughout your workspace.">
      <form
        noValidate
        onSubmit={form.onSubmit(submit, (errors) => form.focusInput(Object.keys(errors)[0]))}
      >
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Organization name"
              placeholder="Organization name"
              withAsterisk
              {...form.getInputProps('name')}
            />
            <TextInput
              label="Legal name"
              placeholder="Legal name"
              {...form.getInputProps('legalName')}
            />
            <TextInput
              label="Website"
              type="url"
              placeholder="https://example.com"
              {...form.getInputProps('website')}
            />
            <TextInput label="Tax ID" placeholder="Tax ID" {...form.getInputProps('taxId')} />
          </SimpleGrid>
          <AddressFields form={form} />
          {dirty && <SaveBar saving={form.submitting} onCancel={form.reset} />}
        </Stack>
      </form>
    </Section>
  );
}

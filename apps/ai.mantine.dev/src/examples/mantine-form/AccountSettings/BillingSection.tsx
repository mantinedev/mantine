import { useEffect } from 'react';
import { Checkbox, Stack, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { AddressFields } from './AddressFields';
import { copyAddress, saveSettings } from './data';
import { SaveBar, Section } from './Section';
import type { Address, BillingValues } from './types';
import { billingRules } from './validation';

export function BillingSection({
  initial,
  organizationAddress,
  onDirtyChange,
}: {
  initial: BillingValues;
  organizationAddress: Address;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const form = useForm<BillingValues>({
    name: 'billing',
    initialValues: initial,
    validate: billingRules,
  });
  const sameAddress = form.useWatchValue('sameAddress');
  const dirty = form.useDirty();
  onDirtyChange(dirty);

  form.watch('sameAddress', ({ value }) => {
    if (value) {
      ['street', 'city', 'postalCode', 'country'].forEach((field) =>
        form.clearFieldError(`address.${field}`)
      );
    }
  });

  useEffect(() => {
    if (
      sameAddress &&
      JSON.stringify(form.getValues().address) !== JSON.stringify(organizationAddress)
    ) {
      form.setFieldValue('address', copyAddress(organizationAddress));
    }
  }, [sameAddress, organizationAddress]);

  async function submit(values: BillingValues) {
    const saved = await saveSettings(values);
    form.setInitialValues(saved);
    form.resetDirty(saved);
    notifications.show({ title: 'Billing saved', message: 'Billing details are up to date.' });
  }

  function cancel() {
    if (form.getInitialValues().sameAddress) {
      form.setInitialValues({
        ...form.getInitialValues(),
        address: copyAddress(organizationAddress),
      });
    }
    form.reset();
  }

  return (
    <Section title="Billing" description="Where invoices and billing updates are sent.">
      <form
        noValidate
        onSubmit={form.onSubmit(submit, (errors) => form.focusInput(Object.keys(errors)[0]))}
      >
        <Stack gap="md">
          <TextInput
            label="Billing email"
            type="email"
            placeholder="billing@example.com"
            withAsterisk
            {...form.getInputProps('email')}
          />
          <Checkbox
            label="Same as organization address"
            {...form.getInputProps('sameAddress', { type: 'checkbox' })}
          />
          <AddressFields form={form} disabled={sameAddress} />
          <Textarea
            label="Invoice notes"
            placeholder="Details to include on invoices"
            autosize
            minRows={3}
            maxRows={6}
            {...form.getInputProps('notes')}
          />
          {dirty && <SaveBar saving={form.submitting} onCancel={cancel} />}
        </Stack>
      </form>
    </Section>
  );
}

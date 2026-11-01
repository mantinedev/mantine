import { Select, SimpleGrid, Stack, TextInput } from '@mantine/core';
import type { UseFormReturnType } from '@mantine/form';
import { COUNTRIES } from './data';
import type { Address } from './types';

export function AddressFields<Values extends { address: Address }>({
  form,
  disabled = false,
}: {
  form: UseFormReturnType<Values>;
  disabled?: boolean;
}) {
  return (
    <Stack gap="sm">
      <TextInput
        label="Street"
        placeholder="Street address"
        withAsterisk={!disabled}
        disabled={disabled}
        {...form.getInputProps('address.street')}
      />
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <TextInput
          label="City"
          placeholder="City"
          withAsterisk={!disabled}
          disabled={disabled}
          {...form.getInputProps('address.city')}
        />
        <TextInput
          label="Postal code"
          placeholder="Postal code"
          withAsterisk={!disabled}
          disabled={disabled}
          {...form.getInputProps('address.postalCode')}
        />
        <Select
          label="Country"
          placeholder="Country"
          data={COUNTRIES}
          withAsterisk={!disabled}
          clearable
          disabled={disabled}
          {...form.getInputProps('address.country')}
        />
        <TextInput
          label="State or region"
          placeholder="State or region"
          disabled={disabled}
          {...form.getInputProps('address.region')}
        />
      </SimpleGrid>
    </Stack>
  );
}

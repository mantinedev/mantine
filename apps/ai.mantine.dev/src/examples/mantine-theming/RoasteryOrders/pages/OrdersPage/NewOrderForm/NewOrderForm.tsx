import { IconCalendar } from '@tabler/icons-react';
import {
  Button,
  FocusTrap,
  Group,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  useModalCloseGuard,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm, type FormErrors } from '@mantine/form';
import { CAFES } from '../../../data/catalog';
import { today } from '../../../lib/dates';
import type { NewOrderInput } from '../../../state/RoasteryContext';
import { ItemRows } from './ItemRows/ItemRows';
import { OrderSummary } from './OrderSummary/OrderSummary';
import type { NewOrderValues } from './types';
import { INITIAL_VALUES, isShipDateExcluded, NEW_ORDER_RULES } from './validation';

const CAFE_OPTIONS = [...CAFES]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((cafe) => ({ value: cafe.id, label: cafe.name }));
const CAFE_CITY = new Map(CAFES.map((cafe) => [cafe.id, `${cafe.city} · ${cafe.contact}`]));

const toInput = (values: NewOrderValues): NewOrderInput => ({
  cafeId: values.cafeId!,
  shipDate: values.shipDate!,
  notes: values.notes.trim(),
  items: values.items.map((item) => ({
    coffeeId: item.coffeeId!,
    bagSize: item.bagSize!,
    quantity: Number(item.quantity),
  })),
});

export function NewOrderForm({ onSave }: { onSave: (input: NewOrderInput) => void }) {
  const form = useForm<NewOrderValues>({
    name: 'new-order',
    initialValues: INITIAL_VALUES,
    validate: NEW_ORDER_RULES,
  });
  const closeModal = useModalCloseGuard(
    () =>
      !form.isDirty() ||
      // eslint-disable-next-line no-alert -- the generated example confirms discarding unsaved changes with the native dialog
      window.confirm('Discard this order? The café, date and items you entered will be lost.')
  );

  const handleErrors = (errors: FormErrors) => {
    const first = Object.keys(errors)[0];
    if (first) {
      form.focusInput(first);
    }
  };

  return (
    <form onSubmit={form.onSubmit((values) => onSave(toInput(values)), handleErrors)} noValidate>
      <FocusTrap.InitialFocus />
      <Stack gap="lg">
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" verticalSpacing="md">
          <Select
            label="Café"
            placeholder="Search cafés"
            data={CAFE_OPTIONS}
            searchable
            nothingFoundMessage="No matching cafés"
            renderOption={({ option }) => (
              <div>
                <Text size="sm">{option.label}</Text>
                <Text size="xs">{CAFE_CITY.get(option.value)}</Text>
              </div>
            )}
            withAsterisk
            {...form.getInputProps('cafeId')}
          />
          <DatePickerInput
            label="Ship date"
            placeholder="Pick a date"
            leftSection={<IconCalendar size={16} />}
            valueFormat="dddd D MMMM YYYY"
            minDate={today().toDate()}
            excludeDate={isShipDateExcluded}
            withAsterisk
            {...form.getInputProps('shipDate')}
          />
        </SimpleGrid>

        <ItemRows form={form} />
        <OrderSummary form={form} />

        <Textarea
          label="Notes"
          placeholder="Delivery instructions, grind requests…"
          autosize
          minRows={2}
          maxRows={6}
          {...form.getInputProps('notes')}
        />

        <Group justify="flex-end" gap="xs">
          <Button variant="default" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Create order</Button>
        </Group>
      </Stack>
    </form>
  );
}

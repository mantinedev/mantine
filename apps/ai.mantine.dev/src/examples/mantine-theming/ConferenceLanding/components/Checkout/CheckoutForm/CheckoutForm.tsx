import { IconCircleCheck, IconLock } from '@tabler/icons-react';
import {
  Button,
  Checkbox,
  Divider,
  NumberInput,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
  useModalCloseGuard,
} from '@mantine/core';
import { type FormErrors, useForm } from '@mantine/form';
import { randomId } from '@mantine/hooks';
import { formatNok } from '../../../data/event';
import type { Ticket } from '../../../data/tickets';
import { AttendeeRows } from '../AttendeeRows/AttendeeRows';
import { OrderSummary } from '../OrderSummary/OrderSummary';
import { calculateTotals, getPromoRate, toQuantity } from '../pricing';
import type { CheckoutValues, Order } from '../types';
import { createCheckoutRules } from '../validation';
import classes from './CheckoutForm.module.css';

const createAttendee = () => ({ id: randomId(), name: '', email: '' });

function createOrderNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random = Array.from(
    { length: 6 },
    () => alphabet[Math.floor(Math.random() * alphabet.length)]
  );
  return `NB-${random.join('')}`;
}

interface CheckoutFormProps {
  ticket: Ticket;
  onPaid: (order: Order) => void;
}

export function CheckoutForm({ ticket, onPaid }: CheckoutFormProps) {
  const maxQuantity = Math.min(ticket.maxPerOrder, ticket.left);
  const form = useForm<CheckoutValues>({
    name: 'checkout',
    initialValues: {
      quantity: 1,
      attendees: Array.from({ length: ticket.people }, createAttendee),
      company: '',
      vatNumber: '',
      promoCode: '',
      terms: false,
    },
    validate: createCheckoutRules(maxQuantity),
  });

  const closeModal = useModalCloseGuard(
    () =>
      !form.submitting &&
      (!form.isDirty() ||
        // eslint-disable-next-line no-alert -- the generated example confirms discarding unsaved changes with the native dialog
        window.confirm('Leave checkout? Your details will be lost.'))
  );

  form.watch('quantity', ({ value }) => {
    if (value === '') {
      return;
    }
    const wanted = toQuantity(value, maxQuantity) * ticket.people;
    const current = form.getValues().attendees.length;
    for (let index = current; index < wanted; index += 1) {
      form.insertListItem('attendees', createAttendee());
    }
    for (let index = current - 1; index >= wanted; index -= 1) {
      form.removeListItem('attendees', index);
    }
  });

  const promoCode = form.useWatchValue('promoCode');
  const promoValid = getPromoRate(promoCode) > 0;

  const handleSubmit = async (values: CheckoutValues) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    const quantity = toQuantity(values.quantity, maxQuantity);
    onPaid({
      number: createOrderNumber(),
      ticket,
      quantity,
      attendees: values.attendees,
      total: calculateTotals(ticket.price, quantity, values.promoCode).total,
    });
  };

  const handleErrors = (errors: FormErrors) => {
    const first = Object.keys(errors)[0];
    if (first) {
      form.focusInput(first);
    }
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit, handleErrors)} noValidate>
      <Stack gap="xl">
        <Stack gap="md">
          <div className={classes.ticketLine}>
            <Text className={classes.ticketName}>{ticket.name} ticket</Text>
            <Text className={classes.price}>
              {formatNok(ticket.price)} each, excl. VAT
              {ticket.people > 1 ? ` · admits ${ticket.people} people` : ''}
            </Text>
          </div>
          <SimpleGrid cols={{ base: 1, xs: 2 }}>
            <NumberInput
              label={ticket.people > 1 ? `Teams, ${ticket.people} people each` : 'Tickets'}
              placeholder="1"
              withAsterisk
              controlsPosition="sides"
              min={1}
              max={maxQuantity}
              allowDecimal={false}
              allowNegative={false}
              clampBehavior="strict"
              data-autofocus
              {...form.getInputProps('quantity')}
            />
            <TextInput
              label="Promo code"
              placeholder="Promo code"
              autoComplete="off"
              rightSection={
                promoValid ? (
                  <IconCircleCheck
                    size={18}
                    stroke={1.8}
                    color="var(--mantine-color-green-text)"
                    aria-label="Code applied"
                  />
                ) : null
              }
              {...form.getInputProps('promoCode')}
            />
          </SimpleGrid>
          {(ticket.note || maxQuantity === 1) && (
            <Text size="sm">
              {maxQuantity === 1 ? 'One ticket per order. ' : ''}
              {ticket.note}
            </Text>
          )}
        </Stack>

        <Stack gap="sm">
          <Title order={4} className={classes.sectionTitle}>
            Attendees
          </Title>
          <AttendeeRows form={form} peoplePerTicket={ticket.people} />
        </Stack>

        <Stack gap="sm">
          <div>
            <Title order={4} className={classes.sectionTitle}>
              Invoice
            </Title>
            <Text size="sm" mt={4}>
              Add your company to get an invoice with its VAT number.
            </Text>
          </div>
          <SimpleGrid cols={{ base: 1, xs: 2 }}>
            <TextInput
              label="Company"
              placeholder="Company name"
              autoComplete="organization"
              {...form.getInputProps('company')}
            />
            <TextInput
              label="VAT number"
              placeholder="NO 123 456 789 MVA"
              autoComplete="off"
              {...form.getInputProps('vatNumber')}
            />
          </SimpleGrid>
        </Stack>

        <Checkbox
          label="I accept the terms of sale and the code of conduct"
          {...form.getInputProps('terms', { type: 'checkbox' })}
        />

        <Divider />

        <div className={classes.footer}>
          <OrderSummary form={form} ticket={ticket} maxQuantity={maxQuantity} />
          <div className={classes.actions}>
            <Button variant="default" onClick={closeModal} disabled={form.submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={form.submitting}
              leftSection={<IconLock size={18} stroke={1.8} />}
            >
              Pay now
            </Button>
          </div>
        </div>
      </Stack>
    </form>
  );
}

import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import {
  Alert,
  Anchor,
  Button,
  Checkbox,
  Container,
  Fieldset,
  Group,
  Input,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { MaskedDateInput } from '@mantine/dates';
import { useForm, type FormErrors } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { CLIENTS, makeInitialValues } from './data';
import { LineItems } from './LineItems/LineItems';
import { currencySymbol, formatMoney, toPayload } from './money';
import { Totals } from './Totals';
import type { InvoicePayload, InvoiceValues } from './types';
import { validateDraft, validateInvoice } from './validation';

function termDays(term: InvoiceValues['paymentTerms'], custom: InvoiceValues['customTermDays']) {
  return term === 'receipt'
    ? 0
    : term === 'net15'
      ? 15
      : term === 'net30'
        ? 30
        : term === 'net60'
          ? 60
          : Number(custom || 0);
}

export function InvoiceForm({ onSubmit }: { onSubmit?: (invoice: InvoicePayload) => void }) {
  const [submitted, setSubmitted] = useState<InvoicePayload | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const dueEdited = useRef(false);
  const form = useForm<InvoiceValues>({
    name: 'invoice',
    initialValues: makeInitialValues(),
    validate: validateInvoice,
  });
  const lastCompleteIssue = useRef(form.getValues().issueDate);
  const values = {
    ...form.getValues(),
    clientId: form.useWatchValue('clientId'),
    items: form.useWatchValue('items'),
    currency: form.useWatchValue('currency'),
    discountType: form.useWatchValue('discountType'),
    discountValue: form.useWatchValue('discountValue'),
    shipping: form.useWatchValue('shipping'),
    paymentTerms: form.useWatchValue('paymentTerms'),
    notes: form.useWatchValue('notes'),
  };
  const client = CLIENTS.find((option) => option.value === values.clientId);
  const errors = Object.entries(form.errors).filter(([, message]) => Boolean(message));

  function focusErrors(errorMap: FormErrors) {
    setShowErrors(true);
    const first = Object.keys(errorMap)[0];
    if (first) {
      requestAnimationFrame(() => form.focusInput(first));
    }
  }

  function save(current: InvoiceValues, status: InvoicePayload['status']) {
    const payload = toPayload(current, status);
    setSubmitted(payload);
    setShowErrors(false);
    notifications.show({
      title: status === 'draft' ? 'Draft saved' : 'Invoice issued',
      message: `${current.invoiceNumber} · ${formatMoney(payload.totals.total, current.currency)}`,
    });
    onSubmit?.(payload);
  }

  function saveDraft() {
    const current = form.getValues();
    const draftErrors = validateDraft(current);
    form.setErrors(draftErrors);
    if (Object.keys(draftErrors).length) {
      focusErrors(draftErrors);
      return;
    }
    save(current, 'draft');
  }

  const issueProps = form.getInputProps('issueDate');
  const dueProps = form.getInputProps('dueDate');
  const currencyProps = form.getInputProps('currency');
  const termsProps = form.getInputProps('paymentTerms');
  return (
    <Container size={1120} py="xl">
      <Stack gap="xl">
        <Title order={1}>New invoice</Title>
        <form onSubmit={form.onSubmit((current) => save(current, 'issued'), focusErrors)}>
          <Stack gap="xl">
            {showErrors && errors.length > 0 && (
              <Alert color="red" variant="default" title="There is a problem" tabIndex={-1}>
                <Stack gap={4}>
                  {errors.map(([path, message]) => (
                    <Anchor
                      component="button"
                      type="button"
                      key={path}
                      size="sm"
                      c="red"
                      onClick={() => form.focusInput(path)}
                    >
                      {String(message)}
                    </Anchor>
                  ))}
                </Stack>
              </Alert>
            )}
            <Stack gap="md">
              <Select
                label="Client"
                withAsterisk
                placeholder="Choose client"
                data={CLIENTS}
                {...form.getInputProps('clientId')}
              />
              {client && (
                <Text size="sm" style={{ whiteSpace: 'pre-line' }}>
                  {client.address}
                </Text>
              )}
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextInput
                  label="Invoice number"
                  withAsterisk
                  placeholder="INV-0042"
                  {...form.getInputProps('invoiceNumber')}
                />
                <Select
                  label="Currency"
                  placeholder="Choose currency"
                  data={['USD', 'EUR', 'GBP', 'JPY']}
                  allowDeselect={false}
                  {...currencyProps}
                  onChange={(currency) => {
                    currencyProps.onChange(currency);
                    if (currency === 'JPY') {
                      const current = form.getValues();
                      current.items.forEach((item, index) => {
                        if (item.unitPrice !== '') {
                          form.setFieldValue(
                            `items.${index}.unitPrice`,
                            Math.round(Number(item.unitPrice))
                          );
                        }
                      });
                      if (current.shipping !== '') {
                        form.setFieldValue('shipping', Math.round(Number(current.shipping)));
                      }
                      if (current.discountType === 'fixed' && current.discountValue !== '') {
                        form.setFieldValue(
                          'discountValue',
                          Math.round(Number(current.discountValue))
                        );
                      }
                    }
                  }}
                />
                <MaskedDateInput
                  label="Issue date"
                  withAsterisk
                  dayInputLabel="Issue date day"
                  monthInputLabel="Issue date month"
                  yearInputLabel="Issue date year"
                  {...issueProps}
                  onChange={(next) => {
                    issueProps.onChange(next);
                    if (!next) {
                      return;
                    }
                    if (
                      !dueEdited.current &&
                      lastCompleteIssue.current &&
                      form.getValues().dueDate
                    ) {
                      form.setFieldValue(
                        'dueDate',
                        dayjs(form.getValues().dueDate)
                          .add(dayjs(next).diff(dayjs(lastCompleteIssue.current), 'day'), 'day')
                          .format('YYYY-MM-DD')
                      );
                    }
                    lastCompleteIssue.current = next;
                  }}
                />
                <MaskedDateInput
                  label="Due date"
                  withAsterisk
                  dayInputLabel="Due date day"
                  monthInputLabel="Due date month"
                  yearInputLabel="Due date year"
                  {...dueProps}
                  onChange={(next) => {
                    dueEdited.current = true;
                    dueProps.onChange(next);
                  }}
                />
                <TextInput
                  label="Purchase order number"
                  placeholder="PO-1234"
                  {...form.getInputProps('purchaseOrderNumber')}
                />
              </SimpleGrid>
            </Stack>

            <Fieldset legend="Line items">
              <LineItems form={form} currency={values.currency} />
            </Fieldset>

            <Fieldset legend="Adjustments">
              <Stack gap="md">
                <Select
                  label="Discount"
                  placeholder="Choose discount"
                  data={[
                    { value: 'none', label: 'None' },
                    { value: 'percentage', label: 'Percentage' },
                    { value: 'fixed', label: 'Fixed amount' },
                  ]}
                  allowDeselect={false}
                  {...form.getInputProps('discountType')}
                />
                {values.discountType !== 'none' && (
                  <NumberInput
                    label="Discount value"
                    placeholder="Enter discount"
                    hideControls
                    min={0}
                    max={values.discountType === 'percentage' ? 100 : undefined}
                    suffix={values.discountType === 'percentage' ? '%' : undefined}
                    prefix={
                      values.discountType === 'fixed' ? currencySymbol(values.currency) : undefined
                    }
                    decimalScale={
                      values.discountType === 'fixed' && values.currency === 'JPY' ? 0 : 2
                    }
                    {...form.getInputProps('discountValue')}
                  />
                )}
                <NumberInput
                  label="Shipping"
                  placeholder="Shipping amount"
                  prefix={currencySymbol(values.currency)}
                  decimalScale={values.currency === 'JPY' ? 0 : 2}
                  min={0}
                  hideControls
                  {...form.getInputProps('shipping')}
                />
              </Stack>
            </Fieldset>

            <Fieldset legend="Payment">
              <Stack gap="md">
                <Select
                  label="Payment terms"
                  placeholder="Choose terms"
                  data={[
                    { value: 'receipt', label: 'Due on receipt' },
                    { value: 'net15', label: 'Net 15' },
                    { value: 'net30', label: 'Net 30' },
                    { value: 'net60', label: 'Net 60' },
                    { value: 'custom', label: 'Custom' },
                  ]}
                  allowDeselect={false}
                  {...termsProps}
                  onChange={(term) => {
                    termsProps.onChange(term);
                    const issue = form.getValues().issueDate;
                    const days = term === 'custom' ? form.getValues().customTermDays : '';
                    if (issue && term && (term !== 'custom' || days !== '')) {
                      form.setFieldValue(
                        'dueDate',
                        dayjs(issue)
                          .add(termDays(term as InvoiceValues['paymentTerms'], days), 'day')
                          .format('YYYY-MM-DD')
                      );
                      dueEdited.current = false;
                    }
                  }}
                />
                {values.paymentTerms === 'custom' && (
                  <NumberInput
                    label="Custom payment days"
                    placeholder="Days after issue"
                    min={1}
                    max={180}
                    hideControls
                    {...form.getInputProps('customTermDays')}
                    onChange={(days) => {
                      form.setFieldValue('customTermDays', days);
                      const issue = form.getValues().issueDate;
                      if (issue && days !== '') {
                        form.setFieldValue(
                          'dueDate',
                          dayjs(issue).add(Number(days), 'day').format('YYYY-MM-DD')
                        );
                        dueEdited.current = false;
                      }
                    }}
                  />
                )}
                <Checkbox.Group
                  label="Accepted payment methods"
                  withAsterisk
                  {...form.getInputProps('paymentMethods')}
                >
                  <Stack gap="xs" mt="xs">
                    <Checkbox value="bank_transfer" label="Bank transfer" />
                    <Checkbox value="card" label="Card" />
                    <Checkbox value="paypal" label="PayPal" />
                  </Stack>
                </Checkbox.Group>
                <Textarea
                  label="Notes to client"
                  placeholder="Payment instructions or a thank-you note"
                  autosize
                  minRows={3}
                  maxRows={8}
                  maxLength={500}
                  bottomSection={
                    <Text size="xs" ta="right">
                      {values.notes.length}/500
                    </Text>
                  }
                  {...form.getInputProps('notes')}
                />
                <Textarea
                  label="Internal memo"
                  placeholder="Only your team sees this"
                  autosize
                  minRows={2}
                  maxRows={6}
                  {...form.getInputProps('internalMemo')}
                />
              </Stack>
            </Fieldset>

            <Fieldset legend="Totals">
              <Totals values={values} />
            </Fieldset>
            <Group justify="flex-end">
              <Button type="button" variant="default" onClick={saveDraft}>
                Save as draft
              </Button>
              <Button type="submit">Issue invoice</Button>
            </Group>
          </Stack>
        </form>
        {submitted && (
          <Stack gap="xs">
            <Title order={2}>Invoice JSON</Title>
            <Input.Wrapper withBlockChildren label="Saved invoice">
              <pre style={{ overflowX: 'auto', fontSize: 12 }}>
                {JSON.stringify(submitted, null, 2)}
              </pre>
            </Input.Wrapper>
          </Stack>
        )}
      </Stack>
    </Container>
  );
}

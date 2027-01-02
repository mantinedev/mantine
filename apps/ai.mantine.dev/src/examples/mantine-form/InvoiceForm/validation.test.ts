import { makeInitialValues, makeItem } from './data';
import { validateDraft, validateInvoice } from './validation';

it('requires only client and number for a draft', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.invoiceNumber = '';
  expect(validateDraft(values)).toEqual({
    clientId: 'Choose a client',
    invoiceNumber: 'Enter an invoice number',
  });
  values.clientId = 'acme';
  values.invoiceNumber = 'INV-1234';
  values.items[0].description = '';
  expect(validateDraft(values)).toEqual({});
});

it('validates issue/due ordering and all line item constraints', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.clientId = 'acme';
  values.paymentMethods = ['card'];
  values.dueDate = '2026-10-31';
  values.items[0].quantity = 0;
  values.items[0].unitPrice = -1;
  values.items[0].taxRate = 'custom';
  values.items[0].customTaxRate = 100.1;
  const errors = validateInvoice(values);
  expect(errors.dueDate).toBe('Due date cannot precede issue date');
  expect(errors['items.0.description']).toBe('Enter a description');
  expect(errors['items.0.quantity']).toBeTruthy();
  expect(errors['items.0.unitPrice']).toBeTruthy();
  expect(errors['items.0.customTaxRate']).toBeTruthy();
});

it('validates payment days, discount bounds and every line', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.items.push(makeItem());
  values.discountType = 'percentage';
  values.discountValue = 101;
  values.paymentTerms = 'custom';
  values.customTermDays = 181;
  const errors = validateInvoice(values);
  expect(errors['items.1.description']).toBeTruthy();
  expect(errors.discountValue).toBeTruthy();
  expect(errors.customTermDays).toBeTruthy();
  expect(errors.paymentMethods).toBeTruthy();
});

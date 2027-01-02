import type { FormErrors } from '@mantine/form';
import type { InvoiceValues } from './types';

export function validateDraft(values: InvoiceValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.clientId) {
    errors.clientId = 'Choose a client';
  }
  if (!values.invoiceNumber.trim()) {
    errors.invoiceNumber = 'Enter an invoice number';
  }
  return errors;
}

export function validateInvoice(values: InvoiceValues): FormErrors {
  const errors = validateDraft(values);
  if (!values.issueDate) {
    errors.issueDate = 'Choose an issue date';
  }
  if (!values.dueDate) {
    errors.dueDate = 'Choose a due date';
  }
  if (values.issueDate && values.dueDate && values.dueDate < values.issueDate) {
    errors.dueDate = 'Due date cannot precede issue date';
  }
  values.items.forEach((item, index) => {
    const path = `items.${index}`;
    if (!item.description.trim()) {
      errors[`${path}.description`] = 'Enter a description';
    }
    if (
      item.quantity === '' ||
      Number(item.quantity) <= 0 ||
      !Number.isFinite(Number(item.quantity)) ||
      !/^\d+(\.\d{1,3})?$/.test(String(item.quantity))
    ) {
      errors[`${path}.quantity`] = 'Enter a positive quantity with up to 3 decimals';
    }
    if (
      item.unitPrice === '' ||
      Number(item.unitPrice) < 0 ||
      !Number.isFinite(Number(item.unitPrice))
    ) {
      errors[`${path}.unitPrice`] = 'Enter a nonnegative price';
    }
    if (
      item.taxRate === 'custom' &&
      (item.customTaxRate === '' ||
        Number(item.customTaxRate) < 0 ||
        Number(item.customTaxRate) > 100 ||
        !/^\d+(\.\d)?$/.test(String(item.customTaxRate)))
    ) {
      errors[`${path}.customTaxRate`] = 'Enter a rate from 0 to 100 with one decimal';
    }
  });
  if (
    values.discountType !== 'none' &&
    (values.discountValue === '' ||
      Number(values.discountValue) < 0 ||
      (values.discountType === 'percentage' && Number(values.discountValue) > 100))
  ) {
    errors.discountValue =
      values.discountType === 'percentage' ? 'Enter 0 to 100%' : 'Enter a nonnegative discount';
  }
  if (values.shipping !== '' && Number(values.shipping) < 0) {
    errors.shipping = 'Enter nonnegative shipping';
  }
  if (
    values.paymentTerms === 'custom' &&
    (values.customTermDays === '' ||
      !Number.isInteger(Number(values.customTermDays)) ||
      Number(values.customTermDays) < 1 ||
      Number(values.customTermDays) > 180)
  ) {
    errors.customTermDays = 'Enter 1 to 180 days';
  }
  if (!values.paymentMethods.length) {
    errors.paymentMethods = 'Choose a payment method';
  }
  if (values.notes.length > 500) {
    errors.notes = 'Use 500 characters or fewer';
  }
  return errors;
}

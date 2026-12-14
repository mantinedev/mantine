import type { InvoiceValues, LineItem } from './types';

export const CLIENTS = [
  { value: 'acme', label: 'Acme Studio', address: '14 Bridge Street\nLondon EC2R 8AH' },
  { value: 'north', label: 'Northstar Labs', address: '208 Spring Avenue\nNew York, NY 10012' },
  { value: 'sora', label: 'Sora Works', address: '3-2-1 Shibuya\nTokyo 150-0002' },
];

let nextId = 0;
export function makeItem(): LineItem {
  return {
    id: `line-${++nextId}`,
    description: '',
    quantity: 1,
    unit: 'pieces',
    unitPrice: '',
    taxRate: '0',
    customTaxRate: '',
  };
}

export function makeInitialValues(today = new Date()): InvoiceValues {
  const issueDate = today.toLocaleDateString('en-CA');
  const dueDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 30
  ).toLocaleDateString('en-CA');
  return {
    clientId: null,
    invoiceNumber: 'INV-0042',
    issueDate,
    dueDate,
    currency: 'USD',
    purchaseOrderNumber: '',
    items: [makeItem()],
    discountType: 'none',
    discountValue: '',
    shipping: '',
    paymentTerms: 'net30',
    customTermDays: '',
    paymentMethods: [],
    notes: '',
    internalMemo: '',
  };
}

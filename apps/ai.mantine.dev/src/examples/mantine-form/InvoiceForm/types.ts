import type { UseFormReturnType } from '@mantine/form';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY';
export type PaymentTerms = 'receipt' | 'net15' | 'net30' | 'net60' | 'custom';
export type MoneyInput = number | '';

export interface LineItem {
  id: string;
  description: string;
  quantity: MoneyInput;
  unit: 'hours' | 'days' | 'pieces' | 'flat';
  unitPrice: MoneyInput;
  taxRate: '0' | '7' | '19' | 'custom';
  customTaxRate: MoneyInput;
}

export interface InvoiceValues {
  clientId: string | null;
  invoiceNumber: string;
  issueDate: string | null;
  dueDate: string | null;
  currency: Currency;
  purchaseOrderNumber: string;
  items: LineItem[];
  discountType: 'none' | 'percentage' | 'fixed';
  discountValue: MoneyInput;
  shipping: MoneyInput;
  paymentTerms: PaymentTerms;
  customTermDays: MoneyInput;
  paymentMethods: string[];
  notes: string;
  internalMemo: string;
}

export type InvoiceFormType = UseFormReturnType<InvoiceValues>;

export interface InvoicePayload extends Omit<
  InvoiceValues,
  'items' | 'discountValue' | 'shipping'
> {
  status: 'issued' | 'draft';
  items: (Omit<LineItem, 'unitPrice'> & { unitPrice: number; amount: number })[];
  discountValue: number;
  shipping: number;
  totals: {
    subtotal: number;
    discount: number;
    tax: { rate: number; amount: number }[];
    shipping: number;
    total: number;
  };
}

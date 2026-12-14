import type { Currency, InvoicePayload, InvoiceValues, LineItem } from './types';

export function minorFactor(currency: Currency) {
  return currency === 'JPY' ? 1 : 100;
}

export function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(
    amount / minorFactor(currency)
  );
}

export function currencySymbol(currency: Currency) {
  return (
    new Intl.NumberFormat('en-US', { style: 'currency', currency })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value ?? currency
  );
}

export function rateOf(item: LineItem) {
  return Number(item.taxRate === 'custom' ? item.customTaxRate : item.taxRate) || 0;
}

export function calculate(values: InvoiceValues) {
  const factor = minorFactor(values.currency);
  const amounts = values.items.map((item) =>
    Math.round(Number(item.quantity || 0) * Number(item.unitPrice || 0) * factor)
  );
  const subtotal = amounts.reduce((total, amount) => total + amount, 0);
  const discount =
    values.discountType === 'percentage'
      ? Math.round((subtotal * Number(values.discountValue || 0)) / 100)
      : values.discountType === 'fixed'
        ? Math.round(Number(values.discountValue || 0) * factor)
        : 0;
  const shipping = Math.round(Number(values.shipping || 0) * factor);
  const taxes = new Map<number, number>();
  let cumulativeAmount = 0;
  let cumulativeDiscount = 0;
  amounts.forEach((amount, index) => {
    const rate = rateOf(values.items[index]);
    cumulativeAmount += amount;
    const nextDiscount = subtotal ? Math.round((discount * cumulativeAmount) / subtotal) : 0;
    const allocatedDiscount = nextDiscount - cumulativeDiscount;
    cumulativeDiscount = nextDiscount;
    taxes.set(
      rate,
      (taxes.get(rate) ?? 0) + Math.round((Math.max(0, amount - allocatedDiscount) * rate) / 100)
    );
  });
  if (shipping && values.items.length) {
    const rate = rateOf(values.items[0]);
    taxes.set(rate, (taxes.get(rate) ?? 0) + Math.round((shipping * rate) / 100));
  }
  const tax = [...taxes]
    .map(([rate, amount]) => ({ rate, amount }))
    .sort((a, b) => b.rate - a.rate);
  const total = subtotal - discount + shipping + tax.reduce((sum, entry) => sum + entry.amount, 0);
  return { subtotal, discount, tax, shipping, total, amounts };
}

export function toPayload(values: InvoiceValues, status: InvoicePayload['status']): InvoicePayload {
  const { amounts, ...totals } = calculate(values);
  const factor = minorFactor(values.currency);
  return {
    ...values,
    status,
    items: values.items.map((item, index) => ({
      ...item,
      unitPrice: Math.round(Number(item.unitPrice || 0) * factor),
      amount: amounts[index],
    })),
    discountValue:
      values.discountType === 'fixed'
        ? Math.round(Number(values.discountValue || 0) * factor)
        : Number(values.discountValue || 0),
    shipping: totals.shipping,
    totals,
  };
}

import { VAT_RATE } from '../../data/tickets';

export const PROMO_CODES: Record<string, number> = { NORTH10: 0.1 };

export function getPromoRate(code: string) {
  return PROMO_CODES[code.trim().toUpperCase()] ?? 0;
}

export function toQuantity(value: number | string, max: number) {
  const quantity = typeof value === 'number' ? value : Number.parseInt(value, 10);
  return Number.isFinite(quantity) ? Math.min(Math.max(Math.round(quantity), 1), max) : 1;
}

export function calculateTotals(price: number, quantity: number, promoCode: string) {
  const subtotal = price * quantity;
  const discount = Math.round(subtotal * getPromoRate(promoCode));
  const vat = Math.round((subtotal - discount) * VAT_RATE);
  return { subtotal, discount, vat, total: subtotal - discount + vat };
}

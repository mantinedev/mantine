import { isEmail, isNotEmpty } from '@mantine/form';
import { getPromoRate } from './pricing';
import type { CheckoutValues } from './types';

const VAT_PATTERN = /^(NO\s?)?\d{3}\s?\d{3}\s?\d{3}(\s?MVA)?$|^[A-Z]{2}[A-Z0-9]{2,12}$/i;

export function createCheckoutRules(maxQuantity: number) {
  return {
    quantity: (value: CheckoutValues['quantity']) => {
      const quantity = Number(value);
      if (value === '' || !Number.isInteger(quantity)) {
        return 'Choose how many tickets you need';
      }
      return quantity < 1 || quantity > maxQuantity ? `Choose between 1 and ${maxQuantity}` : null;
    },
    attendees: {
      name: isNotEmpty('Enter the attendee’s name'),
      email: isEmail('Enter a valid email'),
    },
    company: (value: string, values: CheckoutValues) =>
      values.vatNumber.trim() && !value.trim() ? 'Add the company name for the invoice' : null,
    vatNumber: (value: string) =>
      value.trim() && !VAT_PATTERN.test(value.trim().replace(/\s+/g, ' '))
        ? 'Enter a VAT number like NO 123 456 789 MVA'
        : null,
    promoCode: (value: string) =>
      value.trim() && getPromoRate(value) === 0 ? 'This promo code is not valid' : null,
    terms: (value: boolean) => (value ? null : 'Accept the terms to continue'),
  };
}

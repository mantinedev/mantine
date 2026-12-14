import type { BillingValues } from './types';

export function required(value: string | null, label: string) {
  return value?.trim() ? null : `${label} is required`;
}

export function email(value: string) {
  if (!value.trim()) {
    return 'Email is required';
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Enter a valid email';
}

export function website(value: string) {
  if (!value.trim()) {
    return null;
  }
  try {
    return /^https?:$/.test(new URL(value).protocol) ? null : 'Enter a valid URL';
  } catch {
    return 'Enter a valid URL';
  }
}

export const profileRules = {
  fullName: (value: string) => required(value, 'Full name'),
  email,
  bio: (value: string) => (value.length <= 200 ? null : 'Bio must be 200 characters or fewer'),
};

export const organizationRules = {
  name: (value: string) => required(value, 'Organization name'),
  website,
  address: {
    street: (value: string) => required(value, 'Street'),
    city: (value: string) => required(value, 'City'),
    postalCode: (value: string) => required(value, 'Postal code'),
    country: (value: string | null) => required(value, 'Country'),
  },
};

const billingAddressRule = (label: string) => (value: string | null, values: BillingValues) =>
  values.sameAddress ? null : required(value, label);

export const billingRules = {
  email,
  address: {
    street: billingAddressRule('Street'),
    city: billingAddressRule('City'),
    postalCode: billingAddressRule('Postal code'),
    country: billingAddressRule('Country'),
  },
};

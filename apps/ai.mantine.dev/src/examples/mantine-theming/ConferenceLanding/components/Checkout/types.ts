import type { UseFormReturnType } from '@mantine/form';
import type { Ticket } from '../../data/tickets';

export interface Attendee {
  id: string;
  name: string;
  email: string;
}

export interface CheckoutValues {
  quantity: number | string;
  attendees: Attendee[];
  company: string;
  vatNumber: string;
  promoCode: string;
  terms: boolean;
}

export type CheckoutFormType = UseFormReturnType<CheckoutValues>;

export interface Order {
  number: string;
  ticket: Ticket;
  quantity: number;
  attendees: Attendee[];
  total: number;
}

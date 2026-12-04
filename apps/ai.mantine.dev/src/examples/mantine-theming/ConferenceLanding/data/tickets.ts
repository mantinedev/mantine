export type TicketId = 'early-bird' | 'regular' | 'team' | 'student';
export type Perk = 'talks' | 'food' | 'party' | 'recordings';

export const VAT_RATE = 0.25;

export const PERKS: { value: Perk; label: string }[] = [
  { value: 'talks', label: 'All talks in both rooms' },
  { value: 'food', label: 'Lunch and coffee' },
  { value: 'party', label: 'The after-party' },
  { value: 'recordings', label: 'Recordings of every talk' },
];

export interface Ticket {
  id: TicketId;
  name: string;
  description: string;
  /** Price without VAT, NOK */
  price: number;
  /** People one ticket admits */
  people: number;
  left: number;
  /** Tickets one order can hold */
  maxPerOrder: number;
  perks: Perk[];
  note?: string;
}

export const TICKETS: Ticket[] = [
  {
    id: 'early-bird',
    name: 'Early bird',
    description: 'For the people who booked before the speakers were announced. Thank you.',
    price: 3900,
    people: 1,
    left: 0,
    maxPerOrder: 10,
    perks: ['talks', 'food', 'party', 'recordings'],
  },
  {
    id: 'regular',
    name: 'Regular',
    description: 'One person, the whole day, the evening and the recordings afterwards.',
    price: 4900,
    people: 1,
    left: 38,
    maxPerOrder: 10,
    perks: ['talks', 'food', 'party', 'recordings'],
  },
  {
    id: 'team',
    name: 'Team of 5',
    description: 'Five people from one company on one invoice, at 4\u00a0200\u00a0NOK each.',
    price: 21000,
    people: 5,
    left: 14,
    maxPerOrder: 4,
    perks: ['talks', 'food', 'party', 'recordings'],
  },
  {
    id: 'student',
    name: 'Student',
    description: 'The full day and the party at cost price, for full-time students.',
    price: 1900,
    people: 1,
    left: 22,
    maxPerOrder: 1,
    perks: ['talks', 'food', 'party'],
    note: 'Bring a valid student ID to the door.',
  },
];

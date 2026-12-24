import type { Address, Settings } from './types';

export const TIMEZONES = [
  ['UTC', 'UTC'],
  ['America/Los_Angeles', 'Los Angeles'],
  ['America/Denver', 'Denver'],
  ['America/Chicago', 'Chicago'],
  ['America/New_York', 'New York'],
  ['America/Sao_Paulo', 'São Paulo'],
  ['Europe/London', 'London'],
  ['Europe/Berlin', 'Berlin'],
  ['Europe/Paris', 'Paris'],
  ['Asia/Dubai', 'Dubai'],
  ['Asia/Kolkata', 'Mumbai'],
  ['Asia/Tokyo', 'Tokyo'],
].map(([value, label]) => ({ value, label }));

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'German' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
];

export const COUNTRIES = [
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'CA', label: 'Canada' },
];

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
].map((day) => ({ value: day, label: day }));

export const MEMBERS = [
  'Ada Lovelace',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Alan Turing',
];

export const EVENTS = [
  ['comments', 'Comments'],
  ['mentions', 'Mentions'],
  ['weeklyDigest', 'Weekly digest'],
  ['securityAlerts', 'Security alerts'],
  ['productUpdates', 'Product updates'],
] as const;

export const CHANNELS = ['email', 'push', 'sms'] as const;

export const INITIAL_SETTINGS: Settings = {
  profile: {
    fullName: 'Ada Lovelace',
    displayName: 'Ada',
    email: 'ada@example.com',
    jobTitle: 'Engineering lead',
    bio: '',
    language: 'en',
    timezone: 'Europe/London',
  },
  organization: {
    name: 'Analytical Engines',
    legalName: 'Analytical Engines Ltd.',
    website: 'https://example.com',
    taxId: '',
    address: {
      street: '12 Engine Road',
      city: 'London',
      postalCode: 'SW1A 1AA',
      country: 'GB',
      region: '',
    },
  },
  billing: {
    email: 'billing@example.com',
    sameAddress: true,
    address: {
      street: '12 Engine Road',
      city: 'London',
      postalCode: 'SW1A 1AA',
      country: 'GB',
      region: '',
    },
    notes: '',
  },
  notifications: {
    channels: {
      comments: { email: true, push: true, sms: false },
      mentions: { email: true, push: true, sms: false },
      weeklyDigest: { email: true, push: false, sms: false },
      securityAlerts: { email: true, push: true, sms: false },
      productUpdates: { email: false, push: false, sms: false },
    },
    digestDay: 'Monday',
  },
};

export function copyAddress(address: Address): Address {
  return { ...address };
}

export function loadSettings(): Promise<Settings> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(structuredClone(INITIAL_SETTINGS)), 300)
  );
}

export function saveSettings<T>(values: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(values)), 300));
}

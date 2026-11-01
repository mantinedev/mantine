import type { UseFormReturnType } from '@mantine/form';

export interface Address {
  street: string;
  city: string;
  postalCode: string;
  country: string | null;
  region: string;
}

export interface ProfileValues {
  fullName: string;
  displayName: string;
  email: string;
  jobTitle: string;
  bio: string;
  language: string | null;
  timezone: string | null;
}

export interface OrganizationValues {
  name: string;
  legalName: string;
  website: string;
  taxId: string;
  address: Address;
}

export interface BillingValues {
  email: string;
  sameAddress: boolean;
  address: Address;
  notes: string;
}

export type NotificationEvent =
  | 'comments'
  | 'mentions'
  | 'weeklyDigest'
  | 'securityAlerts'
  | 'productUpdates';
export type Channel = 'email' | 'push' | 'sms';

export interface NotificationValues {
  channels: Record<NotificationEvent, Record<Channel, boolean>>;
  digestDay: string | null;
}

export interface Settings {
  profile: ProfileValues;
  organization: OrganizationValues;
  billing: BillingValues;
  notifications: NotificationValues;
}

export type ProfileFormType = UseFormReturnType<ProfileValues>;
export type OrganizationFormType = UseFormReturnType<OrganizationValues>;
export type BillingFormType = UseFormReturnType<BillingValues>;
export type NotificationFormType = UseFormReturnType<NotificationValues>;

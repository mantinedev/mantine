import type { UseFormReturnType } from '@mantine/form';

export type Repeat = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type Ends = 'never' | 'after' | 'on';
export type MonthlyBy = 'date' | 'weekday';

export interface EventValues {
  title: string;
  description: string;
  start: string | null;
  end: string | null;
  allDay: boolean;
  timezone: string | null;
  location: string;
  repeat: Repeat;
  interval: number | string;
  weekdays: string[];
  monthlyBy: MonthlyBy;
  ends: Ends;
  count: number | string;
  until: string | null;
  exceptions: string[];
}

export type EventForm = UseFormReturnType<EventValues>;

export interface Occurrence {
  date: string;
  start: string;
  end: string;
}

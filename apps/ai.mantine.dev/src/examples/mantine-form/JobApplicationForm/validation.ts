import dayjs from 'dayjs';
import { formRootRule, isEmail, isNotEmpty } from '@mantine/form';
import type { Position } from './types';

export const emptyPosition = (id: string): Position => ({
  id,
  company: '',
  title: '',
  years: [null, null],
});

export const rules = {
  firstName: isNotEmpty('Enter your first name'),
  lastName: isNotEmpty('Enter your last name'),
  email: isEmail('Enter a valid email address'),
  linkedin: (value: string) => {
    if (!value.trim()) {
      return null;
    }
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol) ? null : 'Enter a valid URL';
    } catch {
      return 'Enter a valid URL';
    }
  },
  currentTitle: isNotEmpty('Enter your current title'),
  yearsOfExperience: (value: number | string) =>
    value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 50
      ? 'Enter a number from 0 to 50'
      : null,
  positions: {
    [formRootRule]: (positions: Position[]) =>
      positions.length === 0 ? 'Add at least one position' : null,
    company: isNotEmpty('Enter a company'),
    title: isNotEmpty('Enter a position title'),
    years: (years: Position['years']) => {
      if (!years[0] || !years[1]) {
        return 'Select start and end years';
      }
      return years[1] < years[0] ? 'End year must not be before start year' : null;
    },
  },
  startDate: (value: string | null) =>
    !value
      ? 'Choose an earliest start date'
      : dayjs(value).isBefore(dayjs(), 'day')
        ? 'Choose today or later'
        : null,
  workMode: isNotEmpty('Choose how you want to work'),
  notes: (value: string) => (value.length > 500 ? 'Keep notes under 500 characters' : null),
};

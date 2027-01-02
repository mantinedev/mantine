import { hasLength, isEmail, isNotEmpty, type FormValidateInput } from '@mantine/form';
import { DESCRIPTION_LIMIT } from '../../lib/constants';
import type { SettingsValues } from './types';

const DOMAIN_PATTERN = /^(?!-)([a-z0-9-]{1,63}\.)+[a-z]{2,}$/i;

export const SETTINGS_RULES: FormValidateInput<SettingsValues> = {
  details: {
    title: isNotEmpty('Enter the show title'),
    author: isNotEmpty('Enter the author'),
    language: isNotEmpty('Pick the language of the show'),
    ownerEmail: isEmail('Enter a valid email address'),
    description: (value) =>
      !value.trim()
        ? 'Describe the show'
        : hasLength(
            { max: DESCRIPTION_LIMIT },
            `Keep the description under ${DESCRIPTION_LIMIT} characters`
          )(value),
  },
  categories: {
    category: isNotEmpty('Pick a category'),
    subcategory: (value, values, path) => {
      const index = Number(path.split('.')[1]);
      const row = values.categories[index];
      const duplicate = values.categories.some(
        (other, otherIndex) =>
          otherIndex < index && other.category === row.category && other.subcategory === value
      );
      return row.category && duplicate ? 'This category is already in the list' : null;
    },
  },
  website: {
    domain: (value) =>
      value.trim() && !DOMAIN_PATTERN.test(value.trim())
        ? 'Enter a domain like listen.yourshow.com, without https://'
        : null,
  },
};

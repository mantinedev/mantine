import type { FormErrors } from '../../types';

export function hasError(error: React.ReactNode) {
  return error != null && error !== false;
}

export function filterErrors(errors: FormErrors): FormErrors {
  if (errors === null || typeof errors !== 'object') {
    return {};
  }

  return Object.keys(errors).reduce<FormErrors>((acc, key) => {
    const errorValue = errors[key];

    if (hasError(errorValue)) {
      acc[key] = errorValue;
    }

    return acc;
  }, {});
}

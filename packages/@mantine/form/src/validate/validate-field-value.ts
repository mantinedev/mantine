import { getPath, isSameOrChildPath } from '../paths';
import { FormFieldValidationResult, FormValidateInput } from '../types';
import { hasError } from './filter-errors/filter-errors';
import { getRuleForPath } from './get-rule-for-path';
import { defaultResolveValidationError, validateValues } from './validate-values';

function fieldResult(error: React.ReactNode): FormFieldValidationResult {
  return hasError(error) ? { hasError: true, error } : { hasError: false, error: null };
}

function fieldResultFromErrors(
  path: string,
  errors: Record<string, React.ReactNode>
): FormFieldValidationResult {
  const pathInError =
    path in errors
      ? path
      : Object.keys(errors).find((errorKey) => isSameOrChildPath(errorKey, path));
  return fieldResult(pathInError === undefined ? null : errors[pathInError]);
}

export function validateFieldValue<T>(
  path: unknown,
  rules: FormValidateInput<T> | undefined,
  values: T,
  resolveValidationError: (error: unknown) => React.ReactNode = defaultResolveValidationError,
  signal: AbortSignal = new AbortController().signal
): FormFieldValidationResult | Promise<FormFieldValidationResult> {
  if (typeof path !== 'string') {
    return { hasError: false, error: null };
  }

  const rule = typeof rules === 'function' ? null : getRuleForPath(path, rules);

  if (rule) {
    const value = getPath(path, values);
    try {
      const result = rule(value, values, path, signal);
      if (result instanceof Promise) {
        return result.then(fieldResult, (err) => fieldResult(resolveValidationError(err)));
      }
      return fieldResult(result);
    } catch (err) {
      return fieldResult(resolveValidationError(err));
    }
  }

  const results = validateValues(rules, values, resolveValidationError, signal, path);
  if (results instanceof Promise) {
    return results.then((r) => fieldResultFromErrors(path, r.errors));
  }
  return fieldResultFromErrors(path, results.errors);
}

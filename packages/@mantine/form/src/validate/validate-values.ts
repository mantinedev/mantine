import { getPath, isChildPath, isSameOrChildPath } from '../paths';
import {
  FormErrors,
  FormRule,
  FormRulesRecord,
  FormValidateInput,
  FormValidationResult,
} from '../types';
import { filterErrors } from './filter-errors/filter-errors';

export const formRootRule = Symbol('root-rule');

function getValidationResults(errors: FormErrors): FormValidationResult {
  const filteredErrors = filterErrors(errors);
  return { hasErrors: Object.keys(filteredErrors).length > 0, errors: filteredErrors };
}

function validateRulesRecord<T>(
  rules: FormRulesRecord<T> | undefined,
  values: T,
  resolveValidationError: (error: unknown) => React.ReactNode,
  signal: AbortSignal,
  fieldPath?: string
): FormErrors | Promise<FormErrors> {
  const errors: FormErrors = {};
  const tasks: Promise<void>[] = [];

  function setResult(path: string, result: React.ReactNode | Promise<React.ReactNode>) {
    if (result instanceof Promise) {
      errors[path] = null;
      tasks.push(
        result.then(
          (error) => {
            errors[path] = error;
          },
          (reason) => {
            errors[path] = resolveValidationError(reason);
          }
        )
      );
    } else {
      errors[path] = result;
    }
  }

  function visit(record: FormRulesRecord<any, T> | undefined, path: string) {
    if (!record || typeof record !== 'object') {
      return;
    }

    for (const [ruleKey, rule] of Object.entries(record) as [string, FormRule<any, T>][]) {
      const rulePath = path ? `${path}.${ruleKey}` : ruleKey;
      const inScope = fieldPath === undefined || isSameOrChildPath(rulePath, fieldPath);
      if (!inScope && !isChildPath(fieldPath, rulePath)) {
        continue;
      }

      const value = getPath(rulePath, values);

      if (inScope && typeof rule === 'function') {
        setResult(rulePath, rule(value, values, rulePath, signal));
      } else if (rule && typeof rule === 'object') {
        if (Array.isArray(value)) {
          if (inScope) {
            for (let index = 0; index < value.length; index++) {
              visit(rule, `${rulePath}.${index}`);
            }
          } else {
            const [index] = fieldPath.slice(rulePath.length + 1).split('.', 1);
            if (/^(0|[1-9]\d*)$/.test(index) && Number(index) < value.length) {
              visit(rule, `${rulePath}.${index}`);
            }
          }
        } else if (value !== null && typeof value === 'object') {
          visit(rule, rulePath);
        }

        if (inScope && typeof rule[formRootRule] === 'function') {
          setResult(rulePath, rule[formRootRule](value, values, rulePath, signal));
        }
      }
    }
  }

  visit(rules, '');
  return tasks.length ? Promise.all(tasks).then(() => errors) : errors;
}

export const defaultResolveValidationError = (err: unknown): React.ReactNode =>
  err instanceof Error ? err.message : String(err);

export function validateValues<T>(
  validate: FormValidateInput<T> | undefined,
  values: T,
  resolveValidationError: (error: unknown) => React.ReactNode = defaultResolveValidationError,
  signal: AbortSignal = new AbortController().signal,
  fieldPath?: string
): FormValidationResult | Promise<FormValidationResult> {
  if (typeof validate === 'function') {
    const result = validate(values);
    if (result instanceof Promise) {
      return result.then(getValidationResults);
    }
    return getValidationResults(result);
  }

  const errorsResult = validateRulesRecord(
    validate,
    values,
    resolveValidationError,
    signal,
    fieldPath
  );
  if (errorsResult instanceof Promise) {
    return errorsResult.then(getValidationResults);
  }
  return getValidationResults(errorsResult);
}

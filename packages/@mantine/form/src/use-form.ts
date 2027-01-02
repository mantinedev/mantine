import { useCallback, useRef, useState } from 'react';
import { useFormActions } from './actions';
import { getInputOnChange } from './get-input-on-change';
import { useFormErrors } from './hooks/use-form-errors/use-form-errors';
import { useFormList } from './hooks/use-form-list/use-form-list';
import { useFormStatus } from './hooks/use-form-status/use-form-status';
import {
  FORM_VALIDATION_PATH,
  useFormValidating,
} from './hooks/use-form-validating/use-form-validating';
import { useFormValues } from './hooks/use-form-values/use-form-values';
import { useFormWatch } from './hooks/use-form-watch/use-form-watch';
import { getDataPath, getPath } from './paths';
import { LooseKeys } from './paths.types';
import {
  FormErrors,
  FormRulesRecord,
  FormValidationResult,
  GetInputNode,
  GetInputProps,
  GetTransformedValues,
  Initialize,
  IsValidating,
  Key,
  OnReset,
  OnSubmit,
  Reset,
  SetFieldValue,
  SetValues,
  UseFormInput,
  UseFormReturnType,
} from './types';
import { shouldValidateOnChange, validateFieldValue, validateValues } from './validate';

const defaultResolveValidationError = (err: unknown) =>
  err instanceof Error ? err.message : String(err);

type ValidationResult = FormValidationResult | Promise<FormValidationResult>;

interface FormValidation {
  result?: ValidationResult;
  supersede?: (result: ValidationResult) => void;
}

export function useForm<
  Values extends Record<string, any>,
  TransformedValues = Values,
  R extends FormErrors | Promise<FormErrors> = FormErrors,
>(
  input: UseFormInput<Values, TransformedValues> & { validate: (values: Values) => R }
): UseFormReturnType<Values, TransformedValues, (values: Values) => R>;

export function useForm<
  Values extends Record<string, any>,
  TransformedValues = Values,
  Rules extends FormRulesRecord<Values> = FormRulesRecord<Values>,
>(
  input: UseFormInput<Values, TransformedValues> & { validate: Rules }
): UseFormReturnType<Values, TransformedValues, Rules>;

export function useForm<
  Values extends Record<string, any> = Record<string, any>,
  TransformedValues = Values,
>(
  input?: UseFormInput<Values, TransformedValues>
): UseFormReturnType<Values, TransformedValues, undefined>;

export function useForm<
  Values extends Record<PropertyKey, any> = Record<string, any>,
  TransformedValues = Values,
>({
  name,
  mode = 'controlled',
  initialValues,
  initialErrors = {},
  initialDirty = {},
  initialTouched = {},
  clearInputErrorOnChange = true,
  validateInputOnChange = false,
  validateInputOnBlur = false,
  onValuesChange,
  transformValues = ((values: Values) => values) as any,
  enhanceGetInputProps,
  validate: rules,
  onSubmitPreventDefault = 'always',
  touchTrigger = 'change',
  cascadeUpdates = false,
  validateDebounce = 0,
  resolveValidationError = defaultResolveValidationError,
}: UseFormInput<Values, TransformedValues> = {}): UseFormReturnType<Values, TransformedValues> {
  const $errors = useFormErrors<Values>(initialErrors);
  const $values = useFormValues<Values>({ initialValues, onValuesChange, mode });
  const $status = useFormStatus<Values>({ initialDirty, initialTouched, $values, mode });
  const $watch = useFormWatch<Values>({ $values, $status, cascadeUpdates });
  const $validating = useFormValidating();
  const $list = useFormList<Values>({ $values, $errors, $status, $watch, $validating });
  const [formKey, setFormKey] = useState(0);
  const [fieldKeys, setFieldKeys] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const submissions = useRef(new Set<symbol>());
  const activeValidation = useRef<FormValidation | null>(null);

  const reset: Reset = useCallback(() => {
    activeValidation.current = null;
    if (submissions.current.size) {
      submissions.current.clear();
      setSubmitting(false);
    }
    const previousValues = $values.refValues.current;
    $values.resetValues();
    $errors.clearErrors();
    $status.resetDirty();
    $status.resetTouched();
    $validating.clearValidating();
    mode === 'uncontrolled' && setFormKey((key) => key + 1);
    $watch.notifyWatchSubscribers(previousValues);
  }, []);

  const handleValuesChanges = useCallback(
    (previousValues: Values) => {
      clearInputErrorOnChange && $errors.clearErrors();
      mode === 'uncontrolled' && setFormKey((key) => key + 1);
      $watch.notifyWatchSubscribers(previousValues);
    },
    [clearInputErrorOnChange]
  );

  const initialize: Initialize<Values> = useCallback(
    (values) => {
      const previousValues = $values.refValues.current;
      $values.initialize(values, () => {
        // A result still pending belongs to a value that was just replaced
        $validating.cancelFieldValidations();
        $status.refreshDirty();
        mode === 'uncontrolled' && setFormKey((key) => key + 1);
      });
      handleValuesChanges(previousValues);
    },
    [handleValuesChanges]
  );

  const setInitialValues = useCallback((values: Values) => {
    $values.setValuesSnapshot(values);
    $status.refreshDirty();
  }, []);

  const validateField = useCallback(
    (path: string) => {
      const { field, signal } = $validating.startValidation(String(path));
      const result = validateFieldValue(
        path,
        rules,
        $values.refValues.current,
        resolveValidationError,
        signal
      );

      const applyResult = (results: { hasError: boolean; error: React.ReactNode }) => {
        if (signal.aborted) {
          return { hasError: false, error: null };
        }
        if (results.hasError) {
          $errors.setFieldError(field.path, results.error);
        } else {
          $errors.clearFieldError(field.path);
        }
        return results;
      };

      const cleanup = () => {
        if (!signal.aborted) {
          $validating.setFieldValidating(field.path, false);
        }
      };

      if (result instanceof Promise) {
        $validating.setFieldValidating(field.path, true);
        return result.then(applyResult).finally(cleanup);
      }

      if ($validating.isValidating(field.path)) {
        cleanup();
      }
      return applyResult(result);
    },
    [rules, resolveValidationError]
  );

  const debouncedValidateField = useCallback(
    (path: string) => $validating.scheduleValidation(path, validateDebounce, validateField),
    [validateDebounce, validateField]
  );

  const setFieldValue: SetFieldValue<Values> = useCallback(
    (path, value, options) => {
      const shouldValidate = shouldValidateOnChange(path, validateInputOnChange);
      touchTrigger === 'change' && $status.setFieldTouched(path, true);
      !shouldValidate && clearInputErrorOnChange && $errors.clearFieldError(path);

      $values.setFieldValue({
        path,
        value,
        onValuesResolved: (values) => $status.updateFieldDirty(path, values),
        updateState: mode === 'controlled',
        subscribers: [
          ...$watch.getFieldSubscribers(path),
          shouldValidate ? () => debouncedValidateField(String(path)) : null,
          options?.forceUpdate !== false && mode !== 'controlled'
            ? () =>
                setFieldKeys((keys) => ({
                  ...keys,
                  [path as string]: (keys[path as string] || 0) + 1,
                }))
            : null,
        ],
      });
    },
    [onValuesChange, rules, debouncedValidateField]
  );

  const setValues: SetValues<Values> = useCallback(
    (values) => {
      const previousValues = $values.refValues.current;
      const resolvedValues = typeof values === 'function' ? values(previousValues) : values;
      Object.keys(resolvedValues).forEach((key) => {
        $status.updateFieldDirty(key, resolvedValues);
      });
      $validating.cancelFieldValidations(Object.keys(resolvedValues));
      $values.setValues({ values: resolvedValues, updateState: mode === 'controlled' });
      handleValuesChanges(previousValues);
    },
    [onValuesChange, handleValuesChanges]
  );

  const validate = useCallback(() => {
    const previous = activeValidation.current;
    const validation: FormValidation = {};
    activeValidation.current = validation;
    const { signal } = $validating.startValidation(FORM_VALIDATION_PATH);

    const handleResult = (results: FormValidationResult) => {
      if (activeValidation.current !== validation) {
        return activeValidation.current?.result ?? results;
      }
      $errors.setErrors(results.errors);
      return results;
    };

    const cleanup = () => {
      if (activeValidation.current === validation) {
        $validating.setFormValidating(false);
      }
    };

    let result: ValidationResult;
    try {
      result = validateValues(rules, $values.refValues.current, resolveValidationError, signal);
    } catch (error) {
      cleanup();
      throw error;
    }

    if (result instanceof Promise) {
      if (activeValidation.current === validation) {
        $validating.setFormValidating(true);
      }
      const pending = new Promise<FormValidationResult>((resolve, reject) => {
        validation.supersede = resolve;
        result.then(resolve, reject);
      });
      validation.result = pending.then(handleResult).finally(cleanup);
      if (activeValidation.current !== validation && activeValidation.current?.result) {
        validation.supersede?.(activeValidation.current.result);
      }
    } else {
      validation.result = handleResult(result);
      cleanup();
    }

    previous?.supersede?.(validation.result);
    return validation.result;
  }, [rules, resolveValidationError]);

  const getInputProps: GetInputProps<Values> = (
    path,
    { type = 'input', withError = true, withFocus, ...otherOptions } = {}
  ) => {
    const _withFocus = withFocus ?? type !== 'radio';
    const onChange = getInputOnChange((value) =>
      setFieldValue(path, value as any, { forceUpdate: false })
    );

    const payload: any = { onChange, 'data-path': getDataPath(name, path) };

    if (withError) {
      payload.error = $errors.errorsState[path];
    }

    if (type === 'checkbox') {
      payload[mode === 'controlled' ? 'checked' : 'defaultChecked'] = getPath(
        path,
        $values.refValues.current
      );
    } else if (type === 'radio') {
      payload[mode === 'controlled' ? 'checked' : 'defaultChecked'] =
        getPath(path, $values.refValues.current) === otherOptions.value;
      payload.value = otherOptions.value;
    } else {
      payload[mode === 'controlled' ? 'value' : 'defaultValue'] = getPath(
        path,
        $values.refValues.current
      );
    }

    if (_withFocus) {
      payload.onFocus = () => $status.setFieldTouched(path, true);
      payload.onBlur = () => {
        if (shouldValidateOnChange(path, validateInputOnBlur)) {
          debouncedValidateField(String(path));
        }
      };
    }

    return Object.assign(
      payload,
      enhanceGetInputProps?.({
        inputProps: payload,
        field: path,
        options: { type, withError, withFocus: _withFocus, ...otherOptions },
        form: form as any,
      })
    );
  };

  const onSubmit: OnSubmit<Values, TransformedValues> =
    (handleSubmit, handleValidationFailure) => (event) => {
      if (onSubmitPreventDefault === 'always') {
        event?.preventDefault();
      }

      setSubmitting(true);
      const submission = Symbol();
      submissions.current.add(submission);
      const values = $values.refValues.current;

      const finish = () => {
        if (submissions.current.delete(submission) && submissions.current.size === 0) {
          setSubmitting(false);
        }
      };

      const handleValidation = (results: FormValidationResult) => {
        if (!submissions.current.has(submission) || values !== $values.refValues.current) {
          finish();
          return;
        }
        if (results.hasErrors) {
          if (onSubmitPreventDefault === 'validation-failed') {
            event?.preventDefault();
          }

          handleValidationFailure?.(results.errors, values, event);
          finish();
        } else {
          const submitResult = handleSubmit?.(transformValues(values) as any, event);

          if (submitResult instanceof Promise) {
            submitResult.finally(finish);
          } else {
            finish();
          }
        }
      };

      try {
        const result = validate();
        if (result instanceof Promise) {
          result.then(handleValidation).catch(finish);
        } else {
          handleValidation(result);
        }
      } catch (error) {
        finish();
        throw error;
      }
    };

  const getTransformedValues: GetTransformedValues<Values, TransformedValues> = (input) =>
    (transformValues as any)(input || $values.refValues.current);

  const onReset: OnReset = useCallback((event) => {
    event.preventDefault();
    reset();
  }, []);

  const isValid = useCallback(
    (path?: string) => {
      const signal = new AbortController().signal;
      if (path) {
        const result = validateFieldValue(
          path,
          rules,
          $values.refValues.current,
          resolveValidationError,
          signal
        );
        if (result instanceof Promise) {
          return result.then((r) => !r.hasError);
        }
        return !result.hasError;
      }
      const result = validateValues(
        rules,
        $values.refValues.current,
        resolveValidationError,
        signal
      );
      if (result instanceof Promise) {
        return result.then((r) => !r.hasErrors);
      }
      return !result.hasErrors;
    },
    [rules, resolveValidationError, $values.refValues.current]
  );

  const key: Key<Values> = (path) => `${formKey}-${String(path)}-${fieldKeys[String(path)] || 0}`;

  const getInputNode: GetInputNode<Values> = (path) =>
    document.querySelector(`[data-path="${getDataPath(name, path)}"]`);

  const resetField = useCallback(
    (path: PropertyKey) => {
      $values.resetField(path, (values) => $status.updateFieldDirty(path, values, true), [
        ...$watch.getFieldSubscribers(path as LooseKeys<Values>),
        mode !== 'controlled'
          ? () =>
              setFieldKeys((keys) => ({
                ...keys,
                [path as string]: (keys[path as string] || 0) + 1,
              }))
          : null,
      ]);
    },
    [$values.resetField, mode, setFieldKeys]
  );

  const form = {
    watch: $watch.watch,
    useWatchValue: $watch.useWatchValue,

    initialized: $values.initialized.current,
    values: mode === 'uncontrolled' ? $values.refValues.current : $values.stateValues,
    getValues: $values.getValues,
    getInitialValues: $values.getValuesSnapshot,
    setInitialValues,
    resetField,
    initialize,
    setValues,
    setFieldValue,

    submitting,
    setSubmitting,

    validating: $validating.validating,
    isValidating: $validating.isValidating as IsValidating<Values>,

    errors: $errors.errorsState,
    setErrors: $errors.setErrors,
    setFieldError: $errors.setFieldError,
    clearFieldError: $errors.clearFieldError,
    clearErrors: $errors.clearErrors,

    resetDirty: $status.resetDirty,
    setTouched: $status.setTouched,
    setDirty: $status.setDirty,
    isTouched: $status.isTouched,
    resetTouched: $status.resetTouched,
    isDirty: $status.isDirty,
    getTouched: $status.getTouched,
    getDirty: $status.getDirty,

    reorderListItem: $list.reorderListItem,
    insertListItem: $list.insertListItem,
    removeListItem: $list.removeListItem,
    replaceListItem: $list.replaceListItem,

    reset,
    validate,
    validateField,
    getInputProps,
    onSubmit,
    onReset,
    isValid,
    getTransformedValues,
    key,

    getInputNode,
  };

  useFormActions(name, form as any);

  return form as any;
}

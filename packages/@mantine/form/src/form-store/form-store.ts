import { getInputOnChange } from '../get-input-on-change';
import { getInputValueProps } from '../get-input-value-props';
import { getStatus } from '../get-status';
import { areFormValuesEqual } from '../get-status/are-form-values-equal';
import { getRebasedDirty } from '../get-status/get-rebased-dirty';
import { getUpdatedDirty } from '../get-status/get-updated-dirty';
import {
  getListPathMapper,
  remapListState,
  reorderListIndices,
  shiftListIndices,
  type MapListIndex,
} from '../lists';
import {
  getDataPath,
  getPath,
  hasPath,
  insertPath,
  isChildPath,
  isSameOrChildPath,
  removePath,
  reorderPath,
  replacePath,
  setPath,
} from '../paths';
import {
  FormErrors,
  FormFieldSubscriber,
  FormFieldValidationResult,
  FormStatus,
  FormValidationResult,
  GetInputPropsOptions,
  ReorderPayload,
  UseFormInput,
} from '../types';
import {
  defaultResolveValidationError,
  filterErrors,
  getRuleForPath,
  shouldValidateOnChange,
  validateFieldValue,
  validateValues,
} from '../validate';
import { createFormField, setFormField } from './form-field';

const identity = (values: unknown) => values;

function isRelatedPath(a: string, b: string) {
  return isSameOrChildPath(a, b) || isSameOrChildPath(b, a);
}

export function resolveOptions(input: UseFormInput<any, any>) {
  return {
    name: input.name,
    mode: input.mode ?? 'uncontrolled',
    clearInputErrorOnChange: input.clearInputErrorOnChange ?? true,
    validateInputOnChange: input.validateInputOnChange ?? false,
    validateInputOnBlur: input.validateInputOnBlur ?? false,
    onValuesChange: input.onValuesChange,
    transformValues: input.transformValues ?? identity,
    enhanceGetInputProps: input.enhanceGetInputProps,
    rules: input.validate,
    onSubmitPreventDefault: input.onSubmitPreventDefault ?? 'always',
    touchTrigger: input.touchTrigger ?? 'change',
    cascadeUpdates: input.cascadeUpdates ?? false,
    validateDebounce: input.validateDebounce ?? 0,
    resolveValidationError: input.resolveValidationError ?? defaultResolveValidationError,
  };
}

interface FieldBinding {
  onChange: (value: any) => void;
  rendered: boolean;
  hasValueListeners: () => boolean;
  notifyValue: () => void;
  notifyExternalWrite: () => void;
}

interface FieldEntry {
  input: FieldBinding;
  radios: Map<unknown, FieldBinding>;
  onFocus: () => void;
  onBlur: () => void;
}

type WriteSource = 'input' | 'form';

export function createFormStore(input: UseFormInput<any, any>) {
  let options = resolveOptions(input);
  let values: any = input.initialValues || {};
  let valuesSnapshot: any = values;
  let initialized = false;
  let errors: FormErrors = filterErrors(input.initialErrors || {});
  let touched: FormStatus = input.initialTouched || {};
  let dirty: FormStatus = input.initialDirty || {};
  let manualDirty = new Set(Object.keys(dirty));
  let validatingFields: Record<string, boolean> = {};
  let formValidating = false;
  let submitting = false;
  let abortControllers: Record<string, AbortController> = {};
  let validateGeneration = 0;
  let fieldMetadataVersion = 0;
  let submitGeneration = 0;
  let validatingSubmit = false;
  let version = 0;

  const timers: Record<string, ReturnType<typeof setTimeout>> = {};
  const listeners = new Set<() => void>();
  const statusListeners = new Set<() => void>();
  const watchers: Record<string, FormFieldSubscriber<any, any>[]> = {};
  const fields = new Map<string, FieldEntry>();

  const isControlled = () => options.mode === 'controlled';

  const render = () => {
    version += 1;
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const notifyStatus = () => statusListeners.forEach((listener) => listener());

  const subscribeStatus = (listener: () => void) => {
    statusListeners.add(listener);
    return () => {
      statusListeners.delete(listener);
    };
  };

  const setOptions = (nextOptions: typeof options) => {
    options = nextOptions;
  };

  const destroy = () => {
    for (const path of Object.keys(timers)) {
      clearTimeout(timers[path]);
      delete timers[path];
      setFieldValidating(path, false);
    }
  };

  const forEachRelatedBinding = (
    path: string | null,
    callback: (binding: FieldBinding) => void
  ) => {
    fields.forEach((entry, fieldPath) => {
      if (path === null || isRelatedPath(fieldPath, path)) {
        callback(entry.input);
        entry.radios.forEach(callback);
      }
    });
  };

  const notifyFields = (path: string | null, source: WriteSource) => {
    forEachRelatedBinding(path, (binding) => {
      binding.notifyValue();
      source === 'form' && binding.notifyExternalWrite();
    });
  };

  const hasUnsubscribedField = (path: string) => {
    let result = false;
    forEachRelatedBinding(path, (binding) => {
      result = result || (binding.rendered && !binding.hasValueListeners());
    });
    return result;
  };

  const setErrors = (payload: FormErrors | ((current: FormErrors) => FormErrors)) => {
    errors = filterErrors(typeof payload === 'function' ? payload(errors) : payload);
    render();
  };

  const clearErrors = () => setErrors({});

  const clearFieldError = (path: unknown) => {
    if (errors[path as string] === undefined) {
      return;
    }

    setErrors((current) => {
      const result = { ...current };
      delete result[path as string];
      return result;
    });
  };

  const clearFieldErrorTree = (path: unknown | unknown[]) => {
    const roots = (Array.isArray(path) ? path : [path]).map(String);
    const keys = Object.keys(errors).filter((item) =>
      roots.some((root) => isSameOrChildPath(item, root))
    );

    if (keys.length === 0) {
      return;
    }

    setErrors((current) => {
      const result = { ...current };
      keys.forEach((item) => delete result[item]);
      return result;
    });
  };

  const setFieldError = (path: unknown, error: React.ReactNode) => {
    if (error == null || error === false) {
      clearFieldError(path);
    } else if (errors[path as string] !== error) {
      setErrors((current) => ({ ...current, [path as string]: error }));
    }
  };

  const setTouched = (payload: FormStatus | ((current: FormStatus) => FormStatus)) => {
    const resolved = typeof payload === 'function' ? payload(touched) : payload;
    const changed = resolved !== touched;
    touched = resolved;
    changed && isControlled() && render();
    changed && notifyStatus();
  };

  const commitDirty = (resolved: FormStatus) => {
    const changed = resolved !== dirty;
    dirty = resolved;
    changed && isControlled() && render();
    changed && notifyStatus();
  };

  const setDirty = (payload: FormStatus | ((current: FormStatus) => FormStatus)) => {
    const resolved = typeof payload === 'function' ? payload(dirty) : payload;
    manualDirty = new Set(
      Object.keys(resolved).filter(
        (key) =>
          typeof payload !== 'function' || manualDirty.has(key) || dirty[key] !== resolved[key]
      )
    );
    commitDirty(resolved);
  };

  const rebaseDirty = (snapshot: any) => {
    valuesSnapshot = snapshot;
    commitDirty(getRebasedDirty(values, snapshot, dirty, manualDirty));
  };

  const resetTouched = () => setTouched({});

  const resetDirty = (payload?: any) => {
    manualDirty.clear();
    rebaseDirty(payload ? { ...values, ...payload } : values);
  };

  const setFieldTouched = (path: unknown, value: boolean) => {
    setTouched((current) =>
      getStatus(current, path) === value ? current : { ...current, [path as string]: value }
    );
  };

  const updateFieldDirty = (key: string, clear = false) => {
    for (const field of manualDirty) {
      if (isRelatedPath(key, field)) {
        manualDirty.delete(field);
      }
    }
    commitDirty(getUpdatedDirty(dirty, key, values, valuesSnapshot, clear));
  };

  const isTouched = (path?: unknown) => getStatus(touched, path);

  const isDirty = (path?: unknown) => {
    if (path) {
      const overriddenValue = dirty[path as string];
      if (typeof overriddenValue === 'boolean') {
        return overriddenValue;
      }

      return !areFormValuesEqual(getPath(path, values), getPath(path, valuesSnapshot));
    }

    if (Object.keys(dirty).length > 0) {
      return getStatus(dirty);
    }

    return !areFormValuesEqual(values, valuesSnapshot);
  };

  const setFieldValidating = (path: string, value: boolean) => {
    if (!!validatingFields[path] !== value) {
      validatingFields = { ...validatingFields, [path]: value };
      render();
    }
  };

  const setFormValidating = (value: boolean) => {
    if (formValidating !== value) {
      formValidating = value;
      render();
    }
  };

  const isValidating = (path?: unknown) => {
    if (path) {
      return !!validatingFields[path as string];
    }

    return formValidating || Object.values(validatingFields).some(Boolean);
  };

  const getAbortSignal = (path: string) => {
    abortControllers[path]?.abort();
    abortControllers[path] = new AbortController();
    return abortControllers[path].signal;
  };

  const clearValidating = () => {
    validateGeneration += 1;
    cancelSubmitValidation();
    destroy();
    validatingFields = {};
    formValidating = false;
    Object.values(abortControllers).forEach((controller) => controller.abort());
    abortControllers = {};
    render();
  };

  const subscribeWatch = (path: string, callback: FormFieldSubscriber<any, any>) => {
    watchers[path] = watchers[path] || [];
    watchers[path].push(callback);

    return () => {
      watchers[path] = watchers[path].filter((cb) => cb !== callback);
    };
  };

  const callWatchers = (path: string, previousValues: unknown) => {
    watchers[path]?.forEach((callback) =>
      callback({
        previousValue: getPath(path, previousValues) as any,
        value: getPath(path, values) as any,
        touched: isTouched(path),
        dirty: isDirty(path),
      })
    );
  };

  const notifyFieldWatchers = (path: string, previousValues: unknown) => {
    const watchedPaths = Object.keys(watchers).filter(
      (watchedPath) =>
        isSameOrChildPath(path, watchedPath) ||
        (options.cascadeUpdates && isChildPath(watchedPath, path))
    );

    callWatchers(path, previousValues);
    watchedPaths
      .filter((watchedPath) => watchedPath !== path)
      .forEach((watchedPath) => callWatchers(watchedPath, previousValues));
  };

  const notifyChangedWatchers = (previousValues: unknown) => {
    Object.keys(watchers).forEach((path) => {
      if (getPath(path, values) !== getPath(path, previousValues)) {
        callWatchers(path, previousValues);
      }
    });
  };

  const applyFieldValidationResult = (
    path: string,
    signal: AbortSignal,
    result: FormFieldValidationResult
  ) => {
    if (signal.aborted) {
      return { hasError: false, error: null };
    }

    if (result.hasError) {
      setFieldError(path, result.error);
    } else {
      clearFieldError(path);
    }

    return result;
  };

  const validateField = (path: unknown) => {
    const key = String(path);
    clearTimeout(timers[key]);
    delete timers[key];
    const signal = getAbortSignal(key);
    const result = validateFieldValue(
      path,
      options.rules,
      values,
      options.resolveValidationError,
      signal
    );

    if (result instanceof Promise) {
      setFieldValidating(key, true);
      return result
        .then((resolved) => applyFieldValidationResult(key, signal, resolved))
        .finally(() => {
          if (!signal.aborted) {
            setFieldValidating(key, false);
          }
        });
    }

    setFieldValidating(key, false);
    return applyFieldValidationResult(key, signal, result);
  };

  const runFieldCheck = (path: string) => {
    const result = validateField(path);

    if (result instanceof Promise) {
      clearFieldError(path);
    }
  };

  const debouncedValidateField = (path: string) => {
    if (options.validateDebounce > 0) {
      clearTimeout(timers[path]);
      abortControllers[path]?.abort();
      clearFieldError(path);
      setFieldValidating(path, true);
      timers[path] = setTimeout(() => runFieldCheck(path), options.validateDebounce);
    } else {
      runFieldCheck(path);
    }
  };

  const validateForm = (formValues: unknown) => {
    const generation = ++validateGeneration;
    const metadataVersion = fieldMetadataVersion;
    const signal = getAbortSignal('__form__');

    const handleResult = (results: FormValidationResult) => {
      if (generation === validateGeneration && metadataVersion === fieldMetadataVersion) {
        setErrors(results.errors);
      }
      return results;
    };

    try {
      const result = validateValues(
        options.rules,
        formValues,
        options.resolveValidationError,
        signal
      );
      if (result instanceof Promise) {
        setFormValidating(true);
        return result.then(handleResult).finally(() => {
          if (generation === validateGeneration) {
            setFormValidating(false);
          }
        });
      }

      setFormValidating(false);
      return handleResult(result);
    } catch (error) {
      setFormValidating(false);
      throw error;
    }
  };

  const validate = () => {
    cancelSubmitValidation();
    return validateForm(values);
  };

  const isValid = (path?: unknown, { rules, resolveValidationError } = options) => {
    const signal = new AbortController().signal;

    if (path) {
      const result = validateFieldValue(path, rules, values, resolveValidationError, signal);

      return result instanceof Promise
        ? result.then((resolved) => !resolved.hasError)
        : !result.hasError;
    }

    const result = validateValues(rules, values, resolveValidationError, signal);
    return result instanceof Promise
      ? result.then((resolved) => !resolved.hasErrors)
      : !result.hasErrors;
  };

  const writeFieldValue = (path: unknown, value: unknown, source: WriteSource) => {
    const key = String(path);
    const shouldValidate = shouldValidateOnChange(path, options.validateInputOnChange);
    const currentValue = getPath(path, values);
    const resolvedValue = value instanceof Function ? value(currentValue) : value;
    const changed = currentValue !== resolvedValue;
    const previousValues = values;

    if (changed) {
      values = setPath(path, resolvedValue, values);
    }

    updateFieldDirty(key);
    options.touchTrigger === 'change' && setFieldTouched(path, true);
    !shouldValidate && options.clearInputErrorOnChange && clearFieldErrorTree(path);

    if (changed) {
      if (isControlled() || source === 'form' || hasUnsubscribedField(key)) {
        render();
      }

      options.onValuesChange?.(values, previousValues);
      notifyFieldWatchers(key, previousValues);
      shouldValidate && debouncedValidateField(key);
      notifyFields(key, source);
    } else if (source === 'form') {
      forEachRelatedBinding(key, (binding) => binding.notifyExternalWrite());
    }
  };

  const setFieldValue = (path: unknown, value: unknown, payload?: { forceUpdate: boolean }) =>
    writeFieldValue(path, value, payload?.forceUpdate === false ? 'input' : 'form');

  const handleValuesChange = (previousValues: unknown) => {
    options.clearInputErrorOnChange && clearErrors();
    render();
    notifyChangedWatchers(previousValues);
  };

  const setValues = (payload: any) => {
    const previousValues = values;
    const resolvedValues = typeof payload === 'function' ? payload(previousValues) : payload;

    values = { ...previousValues, ...resolvedValues };

    Object.keys(resolvedValues).forEach((key) => {
      updateFieldDirty(key);
    });

    options.onValuesChange?.(values, previousValues);
    options.clearInputErrorOnChange && clearFieldErrorTree(Object.keys(resolvedValues));
    render();
    notifyChangedWatchers(previousValues);
    Object.keys(resolvedValues).forEach((key) => notifyFields(key, 'form'));
  };

  const initialize = (payload: any) => {
    const previousValues = values;
    const shouldInitialize = !initialized;

    if (shouldInitialize) {
      initialized = true;
      values = { ...previousValues, ...payload };
      rebaseDirty(payload);
      options.onValuesChange?.(values, previousValues);
    }

    handleValuesChange(previousValues);
    shouldInitialize && notifyFields(null, 'form');
    notifyStatus();
  };

  const reset = () => {
    const previousValues = values;
    values = valuesSnapshot;
    options.onValuesChange?.(values, previousValues);
    clearErrors();
    resetDirty();
    resetTouched();
    clearValidating();
    notifyChangedWatchers(previousValues);
    notifyFields(null, 'form');
  };

  const invalidateValidationResults = (matches: (field: string) => boolean) => {
    fieldMetadataVersion += 1;
    const pending = { ...validatingFields };
    let changed = false;
    for (const field of new Set([...Object.keys(timers), ...Object.keys(validatingFields)])) {
      if (matches(field)) {
        abortControllers[field]?.abort();
        delete abortControllers[field];
        clearTimeout(timers[field]);
        delete timers[field];
        changed ||= !!pending[field];
        delete pending[field];
      }
    }
    validatingFields = pending;
    return changed;
  };

  const resetField = (path: unknown) => {
    const key = String(path);
    const snapshotValue = getPath(path, valuesSnapshot);
    const previousValues = values;
    const exists = hasPath(path, valuesSnapshot);
    const changed = exists && (getPath(path, values) !== snapshotValue || !hasPath(path, values));
    const canceled = invalidateValidationResults((field) => isRelatedPath(field, key));
    if (changed) {
      values = setPath(path, snapshotValue, values);
    }

    updateFieldDirty(key, true);
    clearFieldErrorTree(key);

    if (changed || canceled) {
      render();
    }

    if (!exists) {
      return;
    }
    if (changed) {
      options.onValuesChange?.(values, previousValues);
      notifyFieldWatchers(key, previousValues);
    }

    notifyFields(key, 'form');
    notifyStatus();
  };

  const writeList = (path: unknown, nextValues: unknown, mapIndex: MapListIndex) => {
    if (values === nextValues) {
      return;
    }

    const key = String(path);
    const hasRootRule =
      typeof options.rules === 'object' && getRuleForPath(key, options.rules) !== null;
    const shouldValidate =
      hasRootRule && shouldValidateOnChange(path, options.validateInputOnChange);
    const previousValues = values;
    values = nextValues;
    const mapPath = getListPathMapper(key, mapIndex);
    errors = remapListState(errors, mapPath);
    touched = remapListState(touched, mapPath);
    invalidateValidationResults(
      (field) => isSameOrChildPath(key, field) || mapPath(field) !== field
    );
    updateFieldDirty(key);
    !shouldValidate && options.clearInputErrorOnChange && clearFieldError(key);
    render();
    options.onValuesChange?.(values, previousValues);
    notifyChangedWatchers(previousValues);
    shouldValidate && debouncedValidateField(key);
    notifyFields(key, 'form');
    notifyStatus();
  };

  const reorderListItem = (path: unknown, payload: ReorderPayload) => {
    writeList(path, reorderPath(path, payload, values), reorderListIndices(payload));
  };

  const removeListItem = (path: unknown, index: number) => {
    writeList(path, removePath(path, index, values), shiftListIndices(index, -1));
  };

  const insertListItem = (path: unknown, item: unknown, index?: number) => {
    const list = getPath(path, values);
    if (!Array.isArray(list)) {
      return;
    }
    const start = index === undefined ? list.length : Math.trunc(index) || 0;
    const position = start < 0 ? Math.max(0, list.length + start) : Math.min(start, list.length);
    writeList(path, insertPath(path, item, position, values), shiftListIndices(position, 1));
  };

  const replaceListItem = (path: unknown, index: number, item: unknown) => {
    writeList(path, replacePath(path, item, index, values), (current) =>
      current === index ? null : current
    );
  };

  const setSubmitting = (payload: boolean | ((current: boolean) => boolean)) => {
    const resolved = typeof payload === 'function' ? payload(submitting) : payload;

    if (resolved !== submitting) {
      submitting = resolved;
      render();
    }
  };

  const getTransformedValues = (payload?: unknown, transformValues = options.transformValues) =>
    (transformValues as any)(payload || values);

  const cancelSubmitValidation = () => {
    if (validatingSubmit) {
      submitGeneration += 1;
      validatingSubmit = false;
      setSubmitting(false);
    }
  };

  const onSubmit =
    (
      handleSubmit?: (transformedValues: any, event: any) => unknown,
      handleValidationFailure?: (validationErrors: FormErrors, formValues: any, event: any) => void
    ) =>
    (event?: React.SyntheticEvent<HTMLFormElement>) => {
      if (options.onSubmitPreventDefault === 'always') {
        event?.preventDefault();
      }

      const generation = ++submitGeneration;
      const submittedValues = values;
      const { transformValues } = options;
      validatingSubmit = true;
      setSubmitting(true);

      const finish = () => {
        if (generation === submitGeneration) {
          validatingSubmit = false;
          setSubmitting(false);
        }
      };

      const handleValidation = (results: FormValidationResult) => {
        if (generation !== submitGeneration) {
          return undefined;
        }

        validatingSubmit = false;
        if (results.hasErrors) {
          handleValidationFailure?.(results.errors, submittedValues, event);
          return undefined;
        }

        return handleSubmit?.(getTransformedValues(submittedValues, transformValues), event);
      };

      try {
        const result = validateForm(submittedValues);

        if (
          options.onSubmitPreventDefault === 'validation-failed' &&
          (result instanceof Promise || result.hasErrors)
        ) {
          event?.preventDefault();
        }

        const submission =
          result instanceof Promise ? result.then(handleValidation) : handleValidation(result);
        if (submission instanceof Promise) {
          submission.then(finish, finish);
        } else {
          finish();
        }
      } catch (error) {
        finish();
        throw error;
      }
    };

  const onReset = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    reset();
  };

  const createFieldBinding = (
    path: unknown,
    getSnapshot: () => unknown,
    radioValue?: unknown
  ): FieldBinding => {
    const { field, ...listeners } = createFormField(String(path), getSnapshot);

    return {
      ...listeners,
      rendered: false,
      onChange: setFormField(
        getInputOnChange((value) => writeFieldValue(path, value, 'input'), radioValue),
        field
      ),
    };
  };

  const getFieldEntry = (path: unknown) => {
    const key = String(path);

    if (!fields.has(key)) {
      fields.set(key, {
        input: createFieldBinding(path, () => getPath(key, values)),
        radios: new Map(),
        onFocus: () => setFieldTouched(path, true),
        onBlur: () => {
          if (shouldValidateOnChange(path, options.validateInputOnBlur)) {
            debouncedValidateField(key);
          }
        },
      });
    }

    return fields.get(key)!;
  };

  const getRadioBinding = (path: unknown, optionValue: unknown) => {
    const entry = getFieldEntry(path);

    if (!entry.radios.has(optionValue)) {
      entry.radios.set(
        optionValue,
        createFieldBinding(path, () => getPath(path, values) === optionValue, optionValue)
      );
    }

    return entry.radios.get(optionValue)!;
  };

  const getInputProps = (
    path: unknown,
    { type = 'input', withError = true, withFocus, ...otherOptions }: GetInputPropsOptions = {},
    form?: unknown,
    { name, enhanceGetInputProps } = options
  ) => {
    const resolvedWithFocus = withFocus ?? type !== 'radio';
    const entry = getFieldEntry(path);
    const binding = type === 'radio' ? getRadioBinding(path, otherOptions.value) : entry.input;
    const value = getPath(path, values);
    binding.rendered = true;

    const payload: any = {
      onChange: binding.onChange,
      'data-path': getDataPath(name, path as PropertyKey),
    };

    if (withError) {
      payload.error = errors[path as string];
    }

    Object.assign(payload, getInputValueProps(type, value, otherOptions.value));

    if (resolvedWithFocus) {
      payload.onFocus = entry.onFocus;
      payload.onBlur = entry.onBlur;
    }

    return Object.assign(
      payload,
      enhanceGetInputProps?.({
        inputProps: payload,
        field: path as any,
        options: { type, withError, withFocus: resolvedWithFocus, ...otherOptions },
        form: form as any,
      })
    );
  };

  const getInputSelector = (path: unknown) =>
    `[data-path="${getDataPath(options.name, path as PropertyKey)}"]`;

  const getInputNode = (path: unknown) => document.querySelector(getInputSelector(path));

  const focusInput = (path: unknown, options?: FocusOptions) => {
    const node = getInputNode(path);
    if (!(node instanceof HTMLElement)) {
      return;
    }

    const focusable =
      'input:not([type="hidden"]), textarea, select, button, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';
    const canFocus = (element: HTMLElement) => {
      if (
        !(element instanceof HTMLElement) ||
        !(element.matches(focusable) || element.hasAttribute('tabindex')) ||
        element.matches('input[type="hidden"], :disabled') ||
        element.closest('[hidden], [inert], [aria-hidden="true"]')
      ) {
        return false;
      }

      for (let parent: HTMLElement | null = element; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden') {
          return false;
        }
      }

      return true;
    };

    const targets = [
      node,
      ...node.querySelectorAll<HTMLElement>(`[data-form-focus], ${focusable}`),
    ];
    const target =
      targets.find((element) => element.hasAttribute('data-form-focus') && canFocus(element)) ??
      targets.find(canFocus);

    if (target) {
      target.focus(options);
    } else if (node instanceof HTMLInputElement && node.type === 'radio') {
      const radios = document.querySelectorAll<HTMLInputElement>(
        `input[type="radio"]${getInputSelector(path)}`
      );
      Array.from(radios)
        .find((radio) => radio.form === node.form && radio.name === node.name && canFocus(radio))
        ?.focus(options);
    }
  };

  return {
    subscribe,
    getVersion: () => version,
    subscribeStatus,
    setOptions,
    destroy,
    subscribeWatch,

    getValues: () => values,
    getInitialValues: () => valuesSnapshot,
    getErrors: () => errors,
    getTouched: () => touched,
    getDirty: () => dirty,
    getValidatingFields: () => validatingFields,
    isFormValidating: () => formValidating,
    isSubmitting: () => submitting,
    isInitialized: () => initialized,

    setInitialValues: rebaseDirty,
    initialize,
    setValues,
    setFieldValue,
    reset,
    resetField,

    setSubmitting,

    isValidating,
    validate,
    validateField,
    isValid,

    setErrors,
    setFieldError,
    clearFieldError,
    clearErrors,

    setTouched,
    setDirty,
    resetTouched,
    resetDirty,
    isTouched,
    isDirty,

    reorderListItem,
    removeListItem,
    insertListItem,
    replaceListItem,

    getInputProps,
    getInputNode,
    focusInput,
    getTransformedValues,
    onSubmit,
    onReset,
  };
}

export type FormStore = ReturnType<typeof createFormStore>;

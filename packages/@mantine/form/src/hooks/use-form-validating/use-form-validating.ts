import { useCallback, useEffect, useRef, useState } from 'react';

/** The path that `validate()` uses for the whole form's validation. */
export const FORM_VALIDATION_PATH = '__form__';

export type ReindexListState = <T extends Record<string, any>>(state: T) => T;

interface FieldValidation {
  path: string;
  controller?: AbortController;
  timer?: ReturnType<typeof setTimeout>;
}

function cancelValidation(field: FieldValidation) {
  clearTimeout(field.timer);
  field.controller?.abort();
}

export interface $FormValidating {
  validating: boolean;
  isValidating: (path?: string) => boolean;
  setFieldValidating: (path: string, validating: boolean) => void;
  setFormValidating: (validating: boolean) => void;
  startValidation: (path: string) => { field: FieldValidation; signal: AbortSignal };
  scheduleValidation: (path: string, delay: number, validate: (path: string) => void) => void;
  reindex: (update: ReindexListState) => void;
  cancelFieldValidations: (keys?: string[]) => void;
  clearValidating: () => void;
}

export function useFormValidating(): $FormValidating {
  const [validatingFields, setValidatingFields] = useState<Record<string, boolean>>({});
  const [formValidating, setFormValidatingState] = useState(false);
  const validatingRef = useRef<Record<string, boolean>>({});
  const formValidatingRef = useRef(false);
  const fields = useRef<Record<string, FieldValidation>>({});

  useEffect(() => {
    return () => {
      Object.values(fields.current).forEach((field) => clearTimeout(field.timer));
    };
  }, []);

  const setFieldValidating = useCallback((path: string, value: boolean) => {
    validatingRef.current = { ...validatingRef.current, [path]: value };
    setValidatingFields({ ...validatingRef.current });
  }, []);

  const setFormValidating = useCallback((value: boolean) => {
    formValidatingRef.current = value;
    setFormValidatingState(value);
  }, []);

  const isValidating = useCallback(
    (path?: string) => {
      if (path) {
        return !!validatingRef.current[path];
      }
      if (formValidatingRef.current) {
        return true;
      }
      return Object.values(validatingRef.current).some(Boolean);
    },
    [validatingRef.current, formValidatingRef.current]
  );

  const getField = useCallback((path: string) => {
    if (!Object.hasOwn(fields.current, path)) {
      fields.current[path] = { path };
    }
    return fields.current[path];
  }, []);

  const startValidation = useCallback((path: string) => {
    const field = getField(path);
    field.controller?.abort();
    field.controller = new AbortController();
    return { field, signal: field.controller.signal };
  }, []);

  const scheduleValidation: $FormValidating['scheduleValidation'] = useCallback(
    (path, delay, validate) => {
      const field = getField(path);
      clearTimeout(field.timer);
      if (delay > 0) {
        field.timer = setTimeout(() => {
          field.timer = undefined;
          validate(field.path);
        }, delay);
      } else {
        validate(path);
      }
    },
    []
  );

  const reindex: $FormValidating['reindex'] = useCallback((update) => {
    const previous = fields.current;
    if (Object.keys(previous).length === 0) {
      return;
    }

    fields.current = update(previous);
    Object.entries(fields.current).forEach(([path, field]) => {
      field.path = path;
    });
    validatingRef.current = update(validatingRef.current);
    setValidatingFields(validatingRef.current);
    Object.values(previous).forEach((field) => {
      if (fields.current[field.path] !== field) {
        cancelValidation(field);
      }
    });
  }, []);

  const cancelFieldValidations: $FormValidating['cancelFieldValidations'] = useCallback((keys) => {
    const affected = Object.keys(fields.current).filter(
      (path) =>
        path !== FORM_VALIDATION_PATH &&
        (!keys || keys.some((key) => path === key || path.startsWith(`${key}.`)))
    );
    if (affected.length === 0) {
      return;
    }

    affected.forEach((path) => {
      cancelValidation(fields.current[path]);
      delete fields.current[path];
    });

    const next = { ...validatingRef.current };
    affected.forEach((path) => delete next[path]);
    validatingRef.current = next;
    setValidatingFields(next);
  }, []);

  const clearValidating = useCallback(() => {
    validatingRef.current = {};
    setValidatingFields({});
    formValidatingRef.current = false;
    setFormValidatingState(false);
    Object.values(fields.current).forEach(cancelValidation);
    fields.current = {};
  }, []);

  const validating = formValidating || Object.values(validatingFields).some(Boolean);

  return {
    validating,
    isValidating,
    setFieldValidating,
    setFormValidating,
    startValidation,
    scheduleValidation,
    reindex,
    cancelFieldValidations,
    clearValidating,
  };
}

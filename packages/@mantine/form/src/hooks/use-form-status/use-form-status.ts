import { useCallback, useRef, useState } from 'react';
import isEqual from 'fast-deep-equal';
import { getStatus } from '../../get-status';
import { areFormValuesEqual } from '../../get-status/are-form-values-equal';
import { getUpdatedDirty } from '../../get-status/get-updated-dirty';
import { getPath } from '../../paths';
import {
  FormMode,
  FormStatus,
  GetFieldStatus,
  ResetDirty,
  ResetStatus,
  SetFieldDirty,
  SetFieldTouched,
} from '../../types';
import type { $FormValues } from '../use-form-values/use-form-values';

export interface $FormStatus<out Values extends Record<string, any>> {
  touchedState: FormStatus;
  dirtyState: FormStatus;
  touchedRef: React.RefObject<FormStatus>;
  dirtyRef: React.RefObject<FormStatus>;
  setTouched: React.Dispatch<React.SetStateAction<FormStatus>>;
  setDirty: React.Dispatch<React.SetStateAction<FormStatus>>;
  resetDirty: ResetStatus;
  resetTouched: ResetStatus;
  isTouched: GetFieldStatus<Values>;
  setFieldTouched: SetFieldTouched<Values>;
  setFieldDirty: SetFieldDirty<Values>;
  setTouchedState: React.Dispatch<React.SetStateAction<FormStatus>>;
  setDirtyState: React.Dispatch<React.SetStateAction<FormStatus>>;
  isDirty: GetFieldStatus<Values>;
  getDirty: () => FormStatus;
  getTouched: () => FormStatus;
  updateFieldDirty: (path: PropertyKey, values: unknown, clear?: boolean) => void;
  refreshDirty: () => void;
}

interface UseFormStatusInput<out Values extends Record<string, any>> {
  initialDirty: FormStatus;
  initialTouched: FormStatus;
  mode: FormMode;
  $values: $FormValues<Values>;
}

export function useFormStatus<Values extends Record<string, any>>({
  initialDirty,
  initialTouched,
  mode,
  $values,
}: UseFormStatusInput<Values>): $FormStatus<Values> {
  const [touchedState, setTouchedState] = useState(initialTouched);
  const [dirtyState, setDirtyState] = useState(initialDirty);

  const touchedRef = useRef(initialTouched);
  const dirtyRef = useRef(initialDirty);
  const overrides = useRef(new Set(Object.keys(initialDirty)));

  const setTouched = useCallback((values: FormStatus | ((current: FormStatus) => FormStatus)) => {
    const resolvedValues = typeof values === 'function' ? values(touchedRef.current) : values;
    touchedRef.current = resolvedValues;

    if (mode === 'controlled') {
      setTouchedState(resolvedValues);
    }
  }, []);

  const updateDirty = useCallback((values: FormStatus, forceUpdate = false) => {
    dirtyRef.current = values;

    if (mode === 'controlled' || forceUpdate) {
      setDirtyState(values);
    }
  }, []);

  const setDirty = useCallback(
    (values: FormStatus | ((current: FormStatus) => FormStatus), forceUpdate = false) => {
      const next = typeof values === 'function' ? values(dirtyRef.current) : values;
      overrides.current = new Set(
        Object.keys(next).filter(
          (key) =>
            typeof values !== 'function' ||
            overrides.current.has(key) ||
            next[key] !== dirtyRef.current[key]
        )
      );
      updateDirty(next, forceUpdate);
    },
    []
  );

  const refreshDirty = useCallback(() => {
    const next = { ...dirtyRef.current };
    const values = $values.refValues.current;
    const snapshot = $values.valuesSnapshot.current;
    for (const key of Object.keys(next)) {
      if (!overrides.current.has(key)) {
        next[key] = !areFormValuesEqual(getPath(key, values), getPath(key, snapshot));
      }
    }
    for (const key of new Set([...Object.keys(values), ...Object.keys(snapshot)])) {
      if (
        !(key in next) &&
        !areFormValuesEqual(values[key], snapshot[key]) &&
        !Array.from(overrides.current).some((field) => field.startsWith(`${key}.`))
      ) {
        next[key] = true;
      }
    }
    if (!isEqual(next, dirtyRef.current)) {
      updateDirty(next, true);
    }
  }, []);

  const resetTouched: ResetStatus = useCallback(() => setTouched({}), []);

  const resetDirty: ResetDirty<Values> = useCallback((values) => {
    const newSnapshot = values
      ? { ...$values.refValues.current, ...values }
      : $values.refValues.current;
    $values.setValuesSnapshot(newSnapshot);
    setDirty({});
  }, []);

  const setFieldTouched: SetFieldTouched<Values> = useCallback((path, touched) => {
    setTouched((currentTouched) => {
      if (getStatus(currentTouched, path) === touched) {
        return currentTouched;
      }

      return { ...currentTouched, [path]: touched };
    });
  }, []);

  const setFieldDirty: SetFieldDirty<Values> = useCallback((path, dirty, forceUpdate) => {
    setDirty((currentDirty) => {
      if (getStatus(currentDirty, path) === dirty) {
        return currentDirty;
      }

      return { ...currentDirty, [path]: dirty };
    }, forceUpdate);
  }, []);

  const updateFieldDirty = useCallback((path: PropertyKey, values: unknown, clear = false) => {
    const current = dirtyRef.current;
    const next = getUpdatedDirty(current, path, values, $values.getValuesSnapshot(), clear);
    const key = String(path);
    for (const field of overrides.current) {
      if (key === field || key.startsWith(`${field}.`) || field.startsWith(`${key}.`)) {
        overrides.current.delete(field);
      }
    }
    updateDirty(next, getStatus(current, path) !== getStatus(next, path));
  }, []);

  const isTouched: GetFieldStatus<Values> = useCallback(
    (path) => getStatus(touchedRef.current, path),
    [touchedRef.current]
  );

  const isDirty: GetFieldStatus<Values> = useCallback(
    (path) => {
      if (path) {
        const overriddenValue = dirtyRef.current[String(path)];
        if (typeof overriddenValue === 'boolean') {
          return overriddenValue;
        }

        const sliceOfValues = getPath(path, $values.refValues.current);
        const sliceOfInitialValues = getPath(path, $values.valuesSnapshot.current);
        return !areFormValuesEqual(sliceOfValues, sliceOfInitialValues);
      }

      if (Object.keys(dirtyRef.current).length > 0) {
        return getStatus(dirtyRef.current);
      }

      return !areFormValuesEqual($values.refValues.current, $values.valuesSnapshot.current);
    },
    [dirtyRef.current, $values.refValues.current, $values.valuesSnapshot.current]
  );

  const getDirty = useCallback(() => dirtyRef.current, [dirtyRef.current]);
  const getTouched = useCallback(() => touchedRef.current, [touchedRef.current]);

  return {
    touchedState,
    dirtyState,
    touchedRef,
    dirtyRef,
    setTouched,
    setDirty,
    resetDirty,
    resetTouched,
    isTouched,
    setFieldTouched,
    setFieldDirty,
    setTouchedState,
    setDirtyState,
    isDirty,
    getDirty,
    getTouched,
    updateFieldDirty,
    refreshDirty,
  };
}

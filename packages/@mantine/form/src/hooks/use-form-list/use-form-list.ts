import { useCallback } from 'react';
import { changeErrorIndices, reorderErrors } from '../../lists';
import { insertPath, removePath, reorderPath, replacePath } from '../../paths';
import { InsertListItem, RemoveListItem, ReorderListItem, ReplaceListItem } from '../../types';
import type { $FormErrors } from '../use-form-errors/use-form-errors';
import type { $FormStatus } from '../use-form-status/use-form-status';
import type { $FormValues } from '../use-form-values/use-form-values';
import type { $FormWatch } from '../use-form-watch/use-form-watch';

export type ValidationTimers = Record<
  string,
  { path: string; timeout: ReturnType<typeof setTimeout> }
>;

interface UseFormListInput<Values extends Record<string, any>> {
  $values: $FormValues<Values>;
  $errors: $FormErrors<Values>;
  $status: $FormStatus<Values>;
  $watch: $FormWatch<Values>;
  validationTimers: React.RefObject<ValidationTimers>;
}

export function useFormList<Values extends Record<string, any>>({
  $values,
  $errors,
  $status,
  $watch,
  validationTimers,
}: UseFormListInput<Values>) {
  const setListValues = (path: PropertyKey, values: Values) => {
    const previousValues = $values.refValues.current;
    $status.updateFieldDirty(path, values);
    $values.setValues({ values, updateState: true });
    $watch.notifyWatchSubscribers(previousValues);
  };

  const moveValidationTimers = (
    move: (paths: Record<string, string>) => Record<string, string>
  ) => {
    const timers = validationTimers.current;
    const moved = move(Object.fromEntries(Object.keys(timers).map((path) => [path, path])));
    const keptPaths = new Set(Object.values(moved));
    const movedTimers: ValidationTimers = {};

    Object.keys(timers).forEach((path) => {
      if (!keptPaths.has(path)) {
        clearTimeout(timers[path].timeout);
      }
    });

    Object.entries(moved).forEach(([newPath, path]) => {
      timers[path].path = newPath;
      movedTimers[newPath] = timers[path];
    });

    validationTimers.current = movedTimers;
  };

  const reorderListItem: ReorderListItem<Values> = useCallback((path, payload) => {
    $errors.setErrors((errs) => reorderErrors(path, payload, errs));
    setListValues(path, reorderPath(path, payload, $values.refValues.current));
    moveValidationTimers((paths) => reorderErrors(path, payload, paths));
  }, []);

  const removeListItem: RemoveListItem<Values> = useCallback((path, index) => {
    $errors.setErrors((errs) => changeErrorIndices(path, index, errs, -1));
    setListValues(path, removePath(path, index, $values.refValues.current));
    moveValidationTimers((paths) => changeErrorIndices(path, index, paths, -1));
  }, []);

  const insertListItem: InsertListItem<Values> = useCallback((path, item, index) => {
    $errors.setErrors((errs) => changeErrorIndices(path, index, errs, 1));
    setListValues(path, insertPath(path, item, index, $values.refValues.current));
    moveValidationTimers((paths) => changeErrorIndices(path, index, paths, 1));
  }, []);

  const replaceListItem: ReplaceListItem<Values> = useCallback((path, index, item) => {
    setListValues(path, replacePath(path, item, index, $values.refValues.current));
  }, []);

  return { reorderListItem, removeListItem, insertListItem, replaceListItem };
}

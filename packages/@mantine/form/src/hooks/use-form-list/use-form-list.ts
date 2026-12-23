import { useCallback } from 'react';
import { changeErrorIndices, reorderErrors } from '../../lists';
import { getPath, insertPath, removePath, reorderPath, replacePath } from '../../paths';
import { InsertListItem, RemoveListItem, ReorderListItem, ReplaceListItem } from '../../types';
import type { $FormErrors } from '../use-form-errors/use-form-errors';
import type { $FormStatus } from '../use-form-status/use-form-status';
import type { $FormValidating, ReindexListState } from '../use-form-validating/use-form-validating';
import type { $FormValues } from '../use-form-values/use-form-values';
import type { $FormWatch } from '../use-form-watch/use-form-watch';

interface UseFormListInput<Values extends Record<string, any>> {
  $values: $FormValues<Values>;
  $errors: $FormErrors<Values>;
  $status: $FormStatus<Values>;
  $watch: $FormWatch<Values>;
  $validating: $FormValidating;
}

export function useFormList<Values extends Record<string, any>>({
  $values,
  $errors,
  $status,
  $watch,
  $validating,
}: UseFormListInput<Values>) {
  const reindex = (update: ReindexListState) => {
    $errors.setErrors(update);
    $validating.reindex(update);
  };

  const setListValues = (path: PropertyKey, values: Values) => {
    const previousValues = $values.refValues.current;
    $status.updateFieldDirty(path, values);
    $values.setValues({ values, updateState: true });
    $watch.notifyWatchSubscribers(previousValues);
  };

  const reorderListItem: ReorderListItem<Values> = useCallback((path, payload) => {
    reindex((state) => reorderErrors(path, payload, state));
    setListValues(path, reorderPath(path, payload, $values.refValues.current));
  }, []);

  const removeListItem: RemoveListItem<Values> = useCallback((path, index) => {
    const list = getPath(path, $values.refValues.current);
    if (!Array.isArray(list) || !Number.isInteger(index) || index < 0 || index >= list.length) {
      return;
    }

    reindex((state) => changeErrorIndices(path, index, state, -1));
    setListValues(path, removePath(path, index, $values.refValues.current));
  }, []);

  const insertListItem: InsertListItem<Values> = useCallback((path, item, index) => {
    reindex((state) => changeErrorIndices(path, index, state, 1));
    setListValues(path, insertPath(path, item, index, $values.refValues.current));
  }, []);

  const replaceListItem: ReplaceListItem<Values> = useCallback((path, index, item) => {
    setListValues(path, replacePath(path, item, index, $values.refValues.current));
  }, []);

  return { reorderListItem, removeListItem, insertListItem, replaceListItem };
}

import { useCallback, useSyncExternalStore } from 'react';
import type { FormStore } from './form-store/form-store';
import { getPath } from './paths';
import type { FormPathValue, LooseKeys } from './paths.types';

export const formStoreKey = Symbol.for('mantine-form-store');

export interface FormSubscriptionSource<Values> {
  [formStoreKey]: Pick<
    FormStore,
    'subscribeWatch' | 'subscribeStatus' | 'isDirty' | 'isTouched'
  > & {
    getValues: () => Values;
  };
}

export function useWatchValue<Values, Field extends LooseKeys<Values>>(
  form: FormSubscriptionSource<Values>,
  path: Field
): FormPathValue<Values, Field> {
  const store = form[formStoreKey];
  const subscribe = useCallback(
    (listener: () => void) => store.subscribeWatch(path, listener),
    [store, path]
  );
  const getSnapshot = useCallback(() => getPath(path, store.getValues()), [store, path]);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot) as FormPathValue<Values, Field>;
}

export function useDirty<Values>(form: FormSubscriptionSource<Values>, path?: LooseKeys<Values>) {
  const store = form[formStoreKey];
  const getSnapshot = useCallback(() => store.isDirty(path), [store, path]);
  return useSyncExternalStore(store.subscribeStatus, getSnapshot, getSnapshot);
}

export function useTouched<Values>(form: FormSubscriptionSource<Values>, path?: LooseKeys<Values>) {
  const store = form[formStoreKey];
  const getSnapshot = useCallback(() => store.isTouched(path), [store, path]);
  return useSyncExternalStore(store.subscribeStatus, getSnapshot, getSnapshot);
}

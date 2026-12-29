import {
  FORM_WATCH_STORE,
  FormWatchStore,
  useWatchStoreValue,
} from './hooks/use-form-watch/use-form-watch';
import type { FormPathValue, LooseKeys } from './paths.types';
import type { UseFormReturnType } from './types';

function getFormWatchStore(form: unknown): FormWatchStore {
  const store =
    form !== null && typeof form === 'object'
      ? (form as Record<symbol, FormWatchStore | undefined>)[FORM_WATCH_STORE]
      : undefined;

  if (!store) {
    throw new Error(
      '[@mantine/form] useWatchValue must be called with a form instance returned by useForm or useFormContext'
    );
  }

  return store;
}

/** Subscribes to a single form field and returns its current value, rerendering the calling component only when that field changes. */
export function useWatchValue<Values, Field extends LooseKeys<Values>>(
  form: Pick<
    UseFormReturnType<Values, any, any>,
    'values' | 'getValues' | 'watch' | 'useWatchValue'
  >,
  path: Field
): FormPathValue<Values, Field> {
  const store = getFormWatchStore(form);
  return useWatchStoreValue(store, path) as FormPathValue<Values, Field>;
}

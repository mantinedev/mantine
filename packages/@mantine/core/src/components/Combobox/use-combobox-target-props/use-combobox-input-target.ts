import { useProps } from '../../../core';
import type { ComboboxTargetProps } from '../ComboboxTarget/ComboboxTarget';
import type { ComboboxStore } from '../use-combobox/use-combobox';

interface UseComboboxInputTargetOptions {
  target: 'ComboboxTarget' | 'ComboboxEventsTarget';
  store: ComboboxStore;
  autoComplete?: string;
  readOnly?: boolean;
}

export function useComboboxInputTarget({
  target,
  store,
  autoComplete,
  readOnly,
}: UseComboboxInputTargetOptions) {
  const props: Pick<ComboboxTargetProps, 'autoComplete' | 'withAriaAttributes'> = { autoComplete };
  const defaults = useProps(
    readOnly ? target : [],
    { autoComplete: 'off', withAriaAttributes: true },
    props
  );

  return {
    targetProps: { autoComplete, withAriaAttributes: readOnly ? false : undefined },
    fieldProps:
      readOnly && defaults.withAriaAttributes
        ? {
            autoComplete: defaults.autoComplete,
            'data-expanded': store.dropdownOpened || undefined,
            'data-mantine-stop-propagation': store.dropdownOpened || undefined,
          }
        : undefined,
  };
}

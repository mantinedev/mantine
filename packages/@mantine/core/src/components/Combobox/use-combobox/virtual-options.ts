import type { Primitive } from '../../../core';
import { findElementsBySelector, getRootElement } from '../../../core/utils';
import type { ComboboxItem } from '../Combobox.types';
import type { ComboboxStore } from './use-combobox';

export interface VirtualOption extends ComboboxItem<Primitive> {
  active?: boolean;
  optionKey?: string;
}

export interface VirtualOptions {
  items: VirtualOption[];
  getId: (index: number) => string;
  getIndex: (id: string | null) => number;
  submit: (index: number) => void;
}

export const virtualOptions = new WeakMap<ComboboxStore['targetRef'], VirtualOptions>();

export function getNavigationItems(targetRef: ComboboxStore['targetRef'], listId: string | null) {
  const virtual = virtualOptions.get(targetRef);
  if (virtual) {
    return {
      totalOptionsCount: virtual.items.length,
      isOptionDisabled: (index: number) => !!virtual.items[index]?.disabled,
      getLabel: (index: number) => virtual.items[index].label,
    };
  }

  const elements = findElementsBySelector<HTMLDivElement>(
    `#${listId} [data-combobox-option]`,
    getRootElement(targetRef.current)
  );
  return {
    totalOptionsCount: elements.length,
    isOptionDisabled: (index: number) => elements[index].hasAttribute('data-combobox-disabled'),
    getLabel: (index: number) => elements[index].textContent || '',
  };
}

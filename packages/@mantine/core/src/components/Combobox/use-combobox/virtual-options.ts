import type { Primitive } from '../../../core';
import { findElementBySelector, findElementsBySelector, getRootElement } from '../../../core/utils';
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

export function getOptionElements(targetRef: ComboboxStore['targetRef'], listId: string | null) {
  const list = listId && findElementBySelector(`#${listId}`, getRootElement(targetRef.current));
  return list ? findElementsBySelector<HTMLDivElement>('[data-combobox-option]', list) : [];
}

export function getNavigationItems(targetRef: ComboboxStore['targetRef'], listId: string | null) {
  const virtual = virtualOptions.get(targetRef);
  if (virtual) {
    return {
      totalOptionsCount: virtual.items.length,
      isOptionDisabled: (index: number) => !!virtual.items[index]?.disabled,
      getLabel: (index: number) => virtual.items[index].label,
      getIndex: virtual.getIndex,
      submit: (index: number) => {
        if (virtual.items[index] && !virtual.items[index].disabled) {
          virtual.submit(index);
        }
      },
    };
  }

  const elements = getOptionElements(targetRef, listId);
  return {
    totalOptionsCount: elements.length,
    isOptionDisabled: (index: number) => elements[index].hasAttribute('data-combobox-disabled'),
    getLabel: (index: number) => elements[index].textContent || '',
    getIndex: (id: string) => elements.findIndex((element) => element.id === id),
    submit: (index: number) => elements[index]?.click(),
  };
}

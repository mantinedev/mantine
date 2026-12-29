import { Primitive } from '../../../core';
import { ComboboxItem, ComboboxParsedItem } from '../Combobox.types';
import { isOptionsGroup } from './is-options-group';

export interface FilterOptionsInput<Value extends Primitive = Primitive> {
  options: ComboboxParsedItem<Value>[];
  search: string;
  limit: number;
}

function normalizeSearchValue(value: string) {
  return value.toLowerCase().replace(/i\u0307/g, 'i');
}

export function defaultOptionsFilter({
  options,
  search,
  limit,
}: FilterOptionsInput): ComboboxParsedItem<Primitive>[] {
  const parsedSearch = normalizeSearchValue(search.trim());
  const result: ComboboxParsedItem<Primitive>[] = [];

  for (let i = 0; i < options.length; i += 1) {
    const item = options[i];

    if (result.length === limit) {
      return result;
    }

    if (isOptionsGroup(item)) {
      const filteredItems = defaultOptionsFilter({
        options: item.items,
        search,
        limit: limit - result.length,
      }) as ComboboxItem[];

      if (filteredItems.length > 0) {
        result.push({ group: item.group, items: filteredItems });
      }
    }

    if (!isOptionsGroup(item)) {
      if (normalizeSearchValue(item.label).includes(parsedSearch)) {
        result.push(item);
      }
    }
  }

  return result;
}

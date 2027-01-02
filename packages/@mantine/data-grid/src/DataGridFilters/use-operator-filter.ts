import { useState } from 'react';
import type { FilterOperator, OperatorFilterValue } from '../filters/filter-operators';
import { isEmptyFilterValue } from '../filters/is-empty-filter-value';
import { useDataGridColumnFilter } from './use-data-grid-column-filter';

export function useOperatorFilter(
  columnId: string,
  operators: FilterOperator[],
  defaultOperator: string | undefined
) {
  const filter = useDataGridColumnFilter<OperatorFilterValue>(columnId);
  const [fallbackOperator, setFallbackOperator] = useState(defaultOperator ?? operators[0]?.value);
  const operatorId = filter.value?.operator ?? fallbackOperator;
  const operator = operators.find((item) => item.value === operatorId) ?? operators[0];
  const value = filter.value?.value;

  const apply = (nextOperator: FilterOperator, nextValue: unknown) => {
    if (nextOperator.valueless) {
      filter.setValue({ operator: nextOperator.value, value: undefined });
    } else if (isEmptyFilterValue(nextValue)) {
      filter.setValue(undefined);
    } else {
      filter.setValue({ operator: nextOperator.value, value: nextValue });
    }
  };

  return {
    filter,
    operator,
    value,
    active: filter.active && (!!operator?.valueless || !isEmptyFilterValue(value)),
    setValue: (nextValue: unknown) => apply(operator, nextValue),
    setOperator: (nextOperatorId: string) => {
      const nextOperator = operators.find((item) => item.value === nextOperatorId);
      if (nextOperator) {
        setFallbackOperator(nextOperatorId);
        apply(nextOperator, value);
      }
    },
  };
}

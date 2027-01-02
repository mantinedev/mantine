import { useId } from 'react';
import { Checkbox, Radio } from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import classes from '../DataGrid.module.css';

export interface FilterOption {
  value: string;
  label: React.ReactNode;
  count?: number;
}

interface FilterOptionsProps {
  type: 'checkbox' | 'radio';
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
  'aria-label': string;
}

export function FilterOptions({
  type,
  options,
  selected,
  onToggle,
  'aria-label': ariaLabel,
}: FilterOptionsProps) {
  const ctx = useDataGridContext();
  const name = useId();
  const Control = type === 'checkbox' ? Checkbox : Radio;

  return (
    <div
      className={classes.filterOptions}
      role={type === 'radio' ? 'radiogroup' : 'group'}
      aria-label={ariaLabel}
    >
      {options.map((option) => (
        <label key={option.value} className={classes.filterOption}>
          <Control
            size={ctx.store.controlSize}
            name={type === 'radio' ? name : undefined}
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
          <span className={classes.filterOptionLabel}>{option.label}</span>
          {option.count !== undefined && (
            <span className={classes.filterOptionCount}>{option.count}</span>
          )}
        </label>
      ))}
    </div>
  );
}

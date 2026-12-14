import { VisuallyHidden } from '@mantine/core';
import type { FilterOperator } from '../filters/filter-operators';
import classes from '../DataGrid.module.css';

export function renderOperatorLabel(operator: FilterOperator): React.ReactNode {
  if (!operator.icon) {
    return operator.label;
  }

  return (
    <>
      <span className={classes.filterOperatorIcon}>{operator.icon}</span>
      <VisuallyHidden>{operator.label}</VisuallyHidden>
    </>
  );
}

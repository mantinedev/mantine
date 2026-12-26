export type HeatmapColumn =
  | { type: 'spacer' }
  | { type: 'column'; month: number; weekIndex: number };

/**
 * Builds a list of visual columns for the heatmap. When `splitMonths` is false,
 * there is exactly one column per week. When `splitMonths` is true, weeks that
 * span two months are split into two columns and a spacer column is inserted
 * between different months.
 */
export function getColumns(
  datesRange: (string | null)[][],
  splitMonths?: boolean
): HeatmapColumn[] {
  if (!splitMonths) {
    return datesRange.map((week, weekIndex) => {
      // Determine month for labeling purposes: pick first non-null day
      const firstDay = week.find((d) => d !== null)! as string;
      const month = new Date(firstDay).getUTCMonth();
      return { type: 'column', month, weekIndex } as HeatmapColumn;
    });
  }

  const tmp: HeatmapColumn[] = [];
  datesRange.forEach((week, weekIndex) => {
    const months = week.map((d) => (d ? new Date(d).getUTCMonth() : null));
    let firstMonth: number | null = null;
    let boundaryIndex: number | null = null;
    for (let i = 0; i < months.length; i += 1) {
      if (months[i] === null) {
        continue;
      }
      if (firstMonth === null) {
        firstMonth = months[i]!;
      } else if (months[i] !== firstMonth) {
        boundaryIndex = i;
        break;
      }
    }

    if (firstMonth === null) {
      return; // should not happen
    }

    if (boundaryIndex === null) {
      tmp.push({ type: 'column', month: firstMonth, weekIndex });
    } else {
      // Find nextMonth as first non-null month from boundaryIndex
      let nextMonth: number | null = null;
      for (let i = boundaryIndex; i < months.length; i += 1) {
        if (months[i] !== null) {
          nextMonth = months[i]!;
          break;
        }
      }
      if (nextMonth === null) {
        tmp.push({ type: 'column', month: firstMonth, weekIndex });
      } else {
        tmp.push({ type: 'column', month: firstMonth, weekIndex });
        tmp.push({ type: 'column', month: nextMonth, weekIndex });
      }
    }
  });

  // Insert spacer between adjacent columns when month changes
  const columns: HeatmapColumn[] = [];
  for (let i = 0; i < tmp.length; i += 1) {
    if (i > 0 && (tmp[i] as any).month !== (tmp[i - 1] as any).month) {
      columns.push({ type: 'spacer' });
    }
    columns.push(tmp[i]);
  }

  return columns;
}

/**
 * Returns index of the first column of the given month. `position` is the index of the first week
 * that starts in this month, it is used to tell apart the same month of different years.
 */
export function getFirstMonthColumnIndex(
  columns: HeatmapColumn[],
  month: number,
  position = 0
): number {
  for (let i = 0; i < columns.length; i += 1) {
    const c = columns[i];
    // The month may begin in the middle of the previous week
    if (c.type === 'column' && c.month === month && c.weekIndex >= position - 1) {
      return i;
    }
  }

  return -1;
}

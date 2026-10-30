import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Code, Stack } from '@mantine/core';
import { AnalyticsPeriodFilter } from './AnalyticsPeriodFilter';
import { getDataBounds, getDefaultFilterValue, getPeriodSelection } from './periods';

interface AnalyticsPeriodFilterDemoProps {
  /** Today as `YYYY-MM-DD`, defaults to the current date */
  today?: string;
}

export function AnalyticsPeriodFilterDemo({ today }: AnalyticsPeriodFilterDemoProps) {
  const bounds = useMemo(() => getDataBounds(today ?? dayjs().format('YYYY-MM-DD')), [today]);
  const [value, setValue] = useState(() => getDefaultFilterValue(bounds));
  const selection = getPeriodSelection(value, bounds);

  const json = selection && {
    period: { label: selection.label, start: selection.period.start, end: selection.period.end },
    days: selection.period.days,
    complete: selection.complete,
    compareTo: selection.compareTo,
    comparison: selection.comparison,
  };

  return (
    <Stack gap="md">
      <AnalyticsPeriodFilter value={value} onChange={setValue} bounds={bounds} />
      <Code block>{JSON.stringify(json, null, 2)}</Code>
    </Stack>
  );
}

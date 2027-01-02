import dayjs from 'dayjs';
import { useState } from 'react';
import {
  Box,
  Group,
  Input,
  SegmentedControl,
  Select,
  Stack,
  Text,
  useMatches,
} from '@mantine/core';
import { DatePickerInput, MonthPickerInput, type DatesRangeValue } from '@mantine/dates';
import {
  bounds,
  comparisonPeriod,
  display,
  fiscalYear,
  initialPeriod,
  length,
  monthPeriod,
  presetPeriods,
  quarterPeriod,
  valid,
  type Comparison,
  type Mode,
  type Period,
} from './periods';
import classes from './AnalyticsPeriodFilter.module.css';

const dateKey = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

export function AnalyticsPeriodFilter({ today = dateKey(dayjs()) }: { today?: string }) {
  const [mode, setMode] = useState<Mode>('custom');
  const [period, setPeriod] = useState<Period>(() => initialPeriod(today));
  const [draft, setDraft] = useState<DatesRangeValue<string>>([period.start, period.end]);
  const [comparison, setComparison] = useState<Comparison>('none');
  const columns = useMatches({ base: 1, sm: 2 });
  const { first, last } = bounds(today);
  const presets = presetPeriods(today).map(({ label, period: value }) => ({
    label,
    value: [value.start, value.end] as [string, string],
  }));
  const quarterGroups = Array.from(
    { length: fiscalYear(last) - fiscalYear(first) + 1 },
    (_, index) => fiscalYear(last) - index
  ).map((year) => ({
    group: `FY${year}`,
    items: [1, 2, 3, 4].map((quarter) => {
      const candidate = quarterPeriod(year, quarter);
      const status =
        candidate.start > last
          ? 'Not started'
          : candidate.end < first
            ? 'No data'
            : candidate.end > last
              ? 'In progress'
              : null;

      return {
        value: candidate.start,
        end: candidate.end,
        label: `FY${year} Q${quarter}`,
        months: `${dayjs(candidate.start).format('MMM')} – ${dayjs(candidate.end).format('MMM YYYY')}`,
        status,
        disabled: status === 'Not started' || status === 'No data',
      };
    }),
  }));
  const quartersByValue = new Map(
    quarterGroups.flatMap(({ items }) => items.map((item) => [item.value, item] as const))
  );
  const [start, end] = draft;
  const pending = mode === 'custom' && end === null;
  const selectedComparison = pending ? null : comparisonPeriod(period, comparison, first);
  const inProgress =
    mode === 'month'
      ? dateKey(dayjs(period.start).endOf('month')) > last
      : mode === 'quarter' && quartersByValue.get(period.start)!.end > last;

  const chooseMode = (next: string) => {
    const value = next as Mode;
    setMode(value);
    if (value === 'month') {
      setPeriod(monthPeriod(dateKey(dayjs(last).startOf('month')), last));
    } else if (value === 'quarter') {
      const year = fiscalYear(last);
      const quarter = Math.floor(((dayjs(last).month() + 9) % 12) / 3) + 1;
      const candidate = quarterPeriod(year, quarter);
      setPeriod({ start: candidate.start, end: last });
    } else {
      const candidate = initialPeriod(today);
      setPeriod(candidate);
      setDraft([candidate.start, candidate.end]);
    }
  };

  const chooseRange = (value: DatesRangeValue<string>) => {
    setDraft(value);
    if (value[0] && value[1] && valid({ start: value[0], end: value[1] }, first, last)) {
      setPeriod({ start: value[0], end: value[1] });
    }
  };

  const chooseQuarter = (value: string) => {
    const selected = quartersByValue.get(value)!;
    setPeriod({ start: value, end: selected.end > last ? last : selected.end });
  };

  return (
    <Stack gap="md" className={classes.root}>
      <div>
        <div className={classes.controls}>
          <Input.Wrapper label="Period type" labelElement="div" withBlockChildren>
            <SegmentedControl
              aria-label="Period type"
              fullWidth
              value={mode}
              onChange={chooseMode}
              data={[
                { label: 'Custom', value: 'custom' },
                { label: 'Month', value: 'month' },
                { label: 'Quarter', value: 'quarter' },
              ]}
            />
          </Input.Wrapper>
          {mode === 'custom' && (
            <DatePickerInput
              type="range"
              label="Period"
              ariaLabels={{
                previousMonth: 'Previous month',
                nextMonth: 'Next month',
                previousYear: 'Previous year',
                nextYear: 'Next year',
                previousDecade: 'Previous decade',
                nextDecade: 'Next decade',
              }}
              placeholder="Start date – end date"
              valueFormat="MMM D, YYYY"
              numberOfColumns={columns}
              columnsToScroll={1}
              applyOnSubmit={false}
              drawerProps={{
                title: 'Pick reporting dates',
                withCloseButton: true,
                closeButtonProps: { 'aria-label': 'Close date picker' },
              }}
              minDate={first}
              maxDate={last}
              value={draft}
              onChange={chooseRange}
              presets={presets}
              excludeDate={(date) =>
                start !== null && end === null && Math.abs(dayjs(date).diff(start, 'day')) >= 366
              }
              popoverProps={{ withinPortal: true }}
            />
          )}
          {mode === 'month' && (
            <MonthPickerInput
              label="Period"
              placeholder="Pick a month"
              valueFormat="MMMM YYYY"
              applyOnSubmit={false}
              drawerProps={{
                title: 'Pick a month',
                withCloseButton: true,
                closeButtonProps: { 'aria-label': 'Close month picker' },
              }}
              value={period.start}
              onChange={(value) => value && setPeriod(monthPeriod(value, last))}
              minDate={first}
              maxDate={last}
            />
          )}
          {mode === 'quarter' && (
            <Select
              label="Period"
              placeholder="Pick a fiscal quarter"
              data={quarterGroups.map(({ group, items }) => ({
                group,
                items: items.map(({ value, label, disabled }) => ({ value, label, disabled })),
              }))}
              allowDeselect={false}
              maxDropdownHeight={320}
              value={period.start}
              onChange={(value) => value && chooseQuarter(value)}
              renderOption={({ option }) => {
                const quarter = quartersByValue.get(option.value)!;
                return (
                  <Group justify="space-between" wrap="nowrap" w="100%" gap="sm">
                    <Text size="sm" className={classes.quarterLabel}>
                      {quarter.label}
                    </Text>
                    <Text size="xs" className={classes.quarterDetail}>
                      {quarter.months}
                      {quarter.status && ` · ${quarter.status}`}
                    </Text>
                  </Group>
                );
              }}
            />
          )}
          <Select
            label="Compare to"
            placeholder="Choose comparison"
            value={comparison}
            allowDeselect={false}
            onChange={(value) => value && setComparison(value as Comparison)}
            data={[
              { label: 'Previous period', value: 'previous' },
              { label: 'Same period last year', value: 'year' },
              { label: 'No comparison', value: 'none' },
            ]}
          />
        </div>
        <div className={classes.summary}>
          <Text size="sm">
            {pending
              ? start
                ? `Choose an end date within 366 days of ${dayjs(start).format('MMM D, YYYY')}.`
                : 'Choose a period to see the report.'
              : `${display(period)} · ${length(period)} ${length(period) === 1 ? 'day' : 'days'}`}
            {inProgress && ` · in progress, data up to ${dayjs(last).format('MMM D')}`}
          </Text>
          {comparison !== 'none' && (
            <Text size="sm">
              {pending
                ? 'Choose an end date to see the comparison.'
                : selectedComparison
                  ? `Compared to ${display(selectedComparison)}`
                  : `Comparison unavailable before ${dayjs(first).format('MMM D, YYYY')}.`}
            </Text>
          )}
        </div>
      </div>
      <Box className={classes.output}>
        <Text size="sm" fw={600} mb={6}>
          Selected period
        </Text>
        <pre aria-label="Selected period JSON">
          {JSON.stringify(
            {
              mode,
              start: pending ? start : period.start,
              end: pending ? null : period.end,
              days: pending ? null : length(period),
              comparison: selectedComparison,
            },
            null,
            2
          )}
        </pre>
      </Box>
    </Stack>
  );
}

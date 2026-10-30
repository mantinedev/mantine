import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  ComboboxItem,
  ComboboxItemGroup,
  Input,
  SegmentedControl,
  Select,
  SelectProps,
  Text,
  useMatches,
} from '@mantine/core';
import { DatePickerInput, MonthPickerInput } from '@mantine/dates';
import {
  CompareTo,
  DataBounds,
  DateRange,
  FiscalQuarter,
  formatRange,
  getFiscalQuarters,
  getPeriodSelection,
  getRangePresets,
  MAX_RANGE_DAYS,
  PeriodFilterValue,
  PeriodMode,
  switchMode,
} from './periods';
import classes from './AnalyticsPeriodFilter.module.css';

const MODES: { value: PeriodMode; label: string }[] = [
  { value: 'range', label: 'Custom' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

const COMPARE_OPTIONS: { value: CompareTo; label: string }[] = [
  { value: 'previous-period', label: 'Previous period' },
  { value: 'previous-year', label: 'Same period last year' },
  { value: 'none', label: 'No comparison' },
];

const QUARTER_STATUS_TEXT: Record<FiscalQuarter['status'], string | null> = {
  available: null,
  incomplete: 'In progress',
  'not-started': 'Not started',
  'no-data': 'No data',
};

const pluralizeDays = (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`;

interface AnalyticsPeriodFilterProps {
  value: PeriodFilterValue;
  onChange: (value: PeriodFilterValue) => void;
  bounds: DataBounds;
}

export function AnalyticsPeriodFilter({ value, onChange, bounds }: AnalyticsPeriodFilterProps) {
  const [draftRange, setDraftRange] = useState<DateRange | null>(null);
  const columns = useMatches({ base: 1, sm: 2 });

  const presets = useMemo(() => getRangePresets(bounds), [bounds]);
  const quarters = useMemo(() => getFiscalQuarters(bounds), [bounds]);
  const quartersByValue = useMemo(
    () => new Map(quarters.map((quarter) => [quarter.value, quarter])),
    [quarters]
  );
  // Latest fiscal year first, its quarters in order
  const quarterData = useMemo(() => {
    const years = [...new Set(quarters.map((quarter) => quarter.fiscalYear))].reverse();
    return years.map<ComboboxItemGroup<ComboboxItem>>((fiscalYear) => ({
      group: `FY${fiscalYear}`,
      items: quarters
        .filter((quarter) => quarter.fiscalYear === fiscalYear)
        .map((quarter) => ({
          value: quarter.value,
          label: quarter.label,
          disabled: quarter.status === 'not-started' || quarter.status === 'no-data',
        })),
    }));
  }, [quarters]);

  const selection = getPeriodSelection(value, bounds);
  const [rangeStart, rangeEnd] = draftRange ?? value.range;
  const pickingRangeEnd = draftRange !== null && rangeStart !== null && rangeEnd === null;

  const handleRangeChange = (range: DateRange) => {
    if (range[0] !== null && range[1] !== null) {
      setDraftRange(null);
      onChange({ ...value, range });
    } else {
      setDraftRange(range);
    }
  };

  const renderQuarterOption: SelectProps['renderOption'] = ({ option }) => {
    const quarter = quartersByValue.get(option.value)!;
    const status = QUARTER_STATUS_TEXT[quarter.status];
    return (
      <div className={classes.quarterOption}>
        <Text size="sm">{quarter.label}</Text>
        <Text size="xs">{status ? `${quarter.months} · ${status}` : quarter.months}</Text>
      </div>
    );
  };

  return (
    <div className={classes.root}>
      <div className={classes.controls}>
        <Input.Wrapper label="Period type" withBlockChildren>
          <SegmentedControl
            aria-label="Period type"
            fullWidth
            data={MODES}
            value={value.mode}
            onChange={(mode) => onChange(switchMode(value, mode as PeriodMode, bounds))}
          />
        </Input.Wrapper>

        {value.mode === 'range' && (
          <DatePickerInput
            type="range"
            label="Period"
            placeholder="Start date – end date"
            numberOfColumns={columns}
            presets={presets}
            allowSingleDateInRange
            applyOnSubmit={false}
            previousLabel="Previous"
            nextLabel="Next"
            minDate={bounds.first}
            maxDate={bounds.last}
            excludeDate={(date) =>
              pickingRangeEnd && Math.abs(dayjs(date).diff(rangeStart, 'day')) >= MAX_RANGE_DAYS
            }
            valueFormat="MMM D, YYYY"
            value={[rangeStart, rangeEnd]}
            onChange={handleRangeChange}
            onDropdownClose={() => setDraftRange(null)}
          />
        )}

        {value.mode === 'month' && (
          <MonthPickerInput
            label="Period"
            placeholder="Pick a month"
            applyOnSubmit={false}
            previousLabel="Previous"
            nextLabel="Next"
            minDate={bounds.first}
            maxDate={bounds.last}
            valueFormat="MMMM YYYY"
            getMonthControlProps={(date) => ({ 'aria-label': dayjs(date).format('MMMM YYYY') })}
            value={value.month}
            onChange={(month) => onChange({ ...value, month })}
          />
        )}

        {value.mode === 'quarter' && (
          <Select
            label="Period"
            placeholder="Pick a fiscal quarter"
            data={quarterData}
            allowDeselect={false}
            maxDropdownHeight={320}
            renderOption={renderQuarterOption}
            value={value.quarter}
            onChange={(quarter) => quarter && onChange({ ...value, quarter })}
          />
        )}

        <Select
          label="Compare to"
          placeholder="Compare to"
          data={COMPARE_OPTIONS}
          allowDeselect={false}
          value={value.compareTo}
          onChange={(compareTo) =>
            compareTo && onChange({ ...value, compareTo: compareTo as CompareTo })
          }
        />
      </div>

      {selection && (
        <div className={classes.summary}>
          <Text size="sm">
            {`${formatRange(selection.period.start, selection.period.end)} · ${pluralizeDays(selection.period.days)}`}
            {!selection.complete &&
              ` · in progress, data up to ${dayjs(bounds.last).format('MMM D')}`}
          </Text>
          {selection.comparison && (
            <Text size="sm">
              {`Compared to ${formatRange(selection.comparison.start, selection.comparison.end)} · ${pluralizeDays(selection.comparison.days)}`}
              {selection.comparison.start < bounds.first &&
                ` · no data before ${dayjs(bounds.first).format('MMM D, YYYY')}`}
            </Text>
          )}
        </div>
      )}
    </div>
  );
}

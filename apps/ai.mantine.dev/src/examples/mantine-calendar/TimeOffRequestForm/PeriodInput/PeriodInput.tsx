import dayjs from 'dayjs';
import { useId, useMemo, useState } from 'react';
import { Input, Popover, Stack, Text } from '@mantine/core';
import { DatePicker, type DatesRangeValue } from '@mantine/dates';
import { formatPeriod, isQuarterClose, isWorkingDay } from '../calendar';
import type { TeammateAbsence, TimeOffRequest } from '../types';
import { createDayIndex, describeDay } from './describe-day';
import { PeriodLegend } from './PeriodLegend';
import classes from './PeriodInput.module.css';

const MAX_MARKS = 3;

interface PeriodInputProps {
  value: DatesRangeValue<string>;
  onChange: (value: DatesRangeValue<string>) => void;
  today: string;
  absences: TeammateAbsence[];
  requests: TimeOffRequest[];
  minDate?: string;
  error?: React.ReactNode;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function PeriodInput({
  value,
  onChange,
  today,
  absences,
  requests,
  minDate,
  error,
  ...others
}: PeriodInputProps) {
  const id = useId();
  const [opened, setOpened] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const index = useMemo(() => createDayIndex(absences, requests), [absences, requests]);
  const [start, end] = value;

  const handleChange = (range: DatesRangeValue<string>) => {
    onChange(range);
    if (range[0] && range[1]) {
      setOpened(false);
    }
  };

  const handleOpenedChange = (nextOpened: boolean) => {
    setOpened(nextOpened);
    setHovered(null);
  };

  return (
    <Input.Wrapper id={id} label="Period" withAsterisk error={error}>
      <Popover
        opened={opened}
        onChange={handleOpenedChange}
        position="bottom-start"
        trapFocus
        returnFocus
      >
        <Popover.Target>
          <Input
            {...others}
            id={id}
            component="button"
            type="button"
            pointer
            error={error}
            aria-haspopup="dialog"
            aria-expanded={opened}
            onClick={() => handleOpenedChange(!opened)}
          >
            {start ? (
              end ? (
                formatPeriod(start, end)
              ) : (
                `${dayjs(start).format('D MMMM YYYY')} – …`
              )
            ) : (
              <Input.Placeholder>Pick the first and the last day</Input.Placeholder>
            )}
          </Input>
        </Popover.Target>

        <Popover.Dropdown aria-label="Pick the period">
          <Stack gap="sm">
            <DatePicker
              type="range"
              allowSingleDateInRange
              numberOfColumns={2}
              columnsToScroll={1}
              value={value}
              onChange={handleChange}
              defaultDate={start ?? today}
              minDate={minDate}
              weekendDays={[]}
              highlightToday
              nextLabel="Next month"
              previousLabel="Previous month"
              classNames={{ day: classes.day }}
              onMouseLeave={() => setHovered(null)}
              getDayAriaLabel={(date) => describeDay(date, index)}
              getDayProps={(date) => ({
                'data-non-working': !isWorkingDay(date) || undefined,
                'data-quarter-close': isQuarterClose(date) || undefined,
                'data-request': index.requests.get(date)?.status,
                onMouseEnter: () => setHovered(date),
                onFocus: () => setHovered(date),
              })}
              renderDay={(date) => {
                const marks = Math.min(index.absences.get(date)?.length ?? 0, MAX_MARKS);
                return (
                  <>
                    {dayjs(date).date()}
                    {marks > 0 && (
                      <span className={classes.marks}>
                        {Array.from({ length: marks }, (_, mark) => (
                          <span key={mark} className={classes.mark} />
                        ))}
                      </span>
                    )}
                  </>
                );
              }}
            />
            <Text size="sm" className={classes.hint}>
              {hovered ? describeDay(hovered, index) : 'Hover or focus a day to see who is away'}
            </Text>
            <PeriodLegend />
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Input.Wrapper>
  );
}
